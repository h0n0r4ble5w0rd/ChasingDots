// Supabase stood in for, in front of the real SQL: sign-in and the network are pretended, every read and write runs
// against the test database under the real policies
const {execFileSync}=require('child_process'),{randomUUID}=require('crypto');
const {device}=require('./lib.cjs');
const users=new Map(); // email -> {id,password}
function psql(sql,vars={}){
 return execFileSync('psql',['-X','-q','-t','-A','-v','ON_ERROR_STOP=1',...Object.entries(vars).flatMap(([k,v])=>['-v',`${k}=${v}`])],{input:sql,encoding:'utf8',stdio:['pipe','pipe','pipe']}).trim()}
const claims=who=>JSON.stringify(who?{sub:who.id,is_anonymous:!!who.anon}:{}),asRole=who=>`set role ${who?'authenticated':'anon'};\nselect set_config('request.jwt.claims', :'claims', false) as c \\gset\n`;
function rpc(who,fn,args){
 const names=Object.keys(args||{}),vars={claims:claims(who)};
 for(const n of names)if(args[n]!=null)vars[n]=typeof args[n]==='object'?JSON.stringify(args[n]):args[n];
 try{const out=psql(`${asRole(who)}select to_jsonb(public.${fn}(${names.map(n=>`${n} := ${args[n]==null?'null':`:'${n}'`}`).join(', ')}));\n`,vars);
  return {data:out?JSON.parse(out):null,error:null}}
 catch(e){return {data:null,error:{message:/ERROR:\s+(.*)/.exec(e.stderr)?.[1]||String(e.stderr)}}}}
// the leaderboard's tables, through the real policies
function table(who,q){
 const vars={claims:claims(who)},where=q.filters.map(([col,v],i)=>{const L=[].concat(v).map((x,j)=>{vars[`f${i}_${j}`]=x;return `:'f${i}_${j}'`});return `${col}::text in (${L.join(',')||'null'})`}).join(' and ');
 const cols=Object.keys(q.row||{});for(const c of cols)vars['r_'+c]=typeof q.row[c]==='object'?JSON.stringify(q.row[c]):q.row[c];
 const vals=cols.map(c=>`:'r_${c}'`).join(','),w=where?` where ${where}`:'';
 const sql=q.op==='select'?`select coalesce(jsonb_agg(t),'[]') from (select * from public.${q.table}${w}) t;`
  :q.op==='delete'?`delete from public.${q.table}${w};`
  :q.op==='update'?`update public.${q.table} set ${cols.map(c=>`${c} = :'r_${c}'`).join(', ')}${w};`:`insert into public.${q.table} (${cols}) values (${vals})${q.op==='upsert'?' on conflict (id) do update set card = excluded.card':''};`;
 try{const out=psql(asRole(who)+sql+'\n',vars);return {data:out?JSON.parse(out):null,error:null}}
 catch(e){return {data:null,error:{message:/ERROR:\s+(.*)/.exec(e.stderr)?.[1]||String(e.stderr)}}}}
const FAKE=`window.supabase={createClient:(u,k,o)=>{const K=o?.auth?.storageKey||'sb-board',get=()=>JSON.parse(localStorage.getItem(K)||'null');
 const sign=async(how,w={})=>{const r=await __auth(how,w.email,w.password,w.options?.data);if(r.data?.session)localStorage.setItem(K,JSON.stringify(r.data.session));return r};
 const who=()=>{const u=get()?.user;return u?{id:u.id,anon:!!u.is_anonymous}:null};
 const from=t=>{const q={table:t,op:'select',filters:[],row:null},b={select:()=>b,order:()=>b,limit:()=>b,eq:(c,v)=>(q.filters.push([c,v]),b),in:(c,v)=>(q.filters.push([c,v]),b),
  upsert:row=>(q.op='upsert',q.row=row,b),insert:row=>(q.op='insert',q.row=row,b),update:row=>(q.op='update',q.row=row,b),delete:()=>(q.op='delete',b),then:(ok,no)=>__db(who(),q).then(ok,no)};return b};
 return {auth:{getSession:async()=>({data:{session:get()}}),getUser:async()=>__user(get()?.user?.id||null),updateUser:async x=>__update(get()?.user?.id||null,x.data,x.password),
   signUp:w=>sign('up',w),signInWithPassword:w=>sign('in',w),signInAnonymously:async()=>{const r=await sign('anon');return {data:{user:r.data.session.user},error:null}},signOut:async o=>{if(o?.scope!=='others')localStorage.removeItem(K);return {error:null}}},
  from,channel:()=>{const c={on:()=>c,subscribe:f=>{setTimeout(()=>f('SUBSCRIBED'));return c},track:async()=>{},untrack:async()=>{},presenceState:()=>({})};return c},removeChannel:async()=>{},
  rpc:(fn,args)=>__rpc(who(),fn,args||{})}}}`;
const byId=id=>[...users.values()].find(u=>u.id===id);
function auth(how,email,password,meta){
 if(how==='anon'){const id=randomUUID();psql(`insert into auth.users values (:'id', null);\n`,{id});return {data:{session:{user:{id,is_anonymous:true}}},error:null}}
 const had=users.get(email);
 if(how==='up'){if(had)return {data:{},error:{code:'user_already_exists',message:'User already registered'}};
  const id=randomUUID();users.set(email,{id,password,meta:{...meta}});psql(`insert into auth.users values (:'id', :'email');\n`,{id,email});}
 else if(!had||had.password!==password)return {data:{},error:{code:'invalid_credentials',message:'Invalid login credentials'}};
 return {data:{session:{user:{id:users.get(email).id,email}}},error:null}}
async function player(browser,opts={}){
 const net={down:false,unset:false,confirm:false};
 const d=await device(browser,{...opts,setup:async page=>{
  await page.exposeFunction('__auth',auth);
  const offline={error:{message:'TypeError: Failed to fetch'}};
  await page.exposeFunction('__rpc',(who,fn,args)=>net.down?offline:net.unset?{error:{code:'PGRST202',message:'Could not find the function'}}:rpc(who,fn,args));
  await page.exposeFunction('__db',(who,q)=>net.down?offline:table(who,q));
  await page.exposeFunction('__user',id=>net.down?{data:{},...offline}:{data:{user:byId(id)?{id,user_metadata:byId(id).meta||{}}:null},error:null});
  await page.exposeFunction('__update',(id,data,password)=>{if(net.down||!byId(id))return offline;const u=byId(id);
   if(password){if(password===u.password)return {data:{},error:{code:'same_password',message:'New password should be different from the old password.'}};u.password=password}
   u.meta={...u.meta,...data};for(const k in u.meta)if(u.meta[k]===null)delete u.meta[k];return {data:{},error:null}});
  await page.route('**/@supabase/supabase-js@2',r=>r.fulfill({contentType:'text/javascript',body:FAKE}));
  await page.route('**/auth/v1/settings',r=>r.fulfill({headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},contentType:'application/json',body:JSON.stringify({external:{email:true},disable_signup:false,mailer_autoconfirm:!net.confirm})}))}});
 const p=d.page;
 return {...d,net,
  run:(f,a)=>p.evaluate(f,a),
  wait:(ms=600)=>p.waitForTimeout(ms),
  text:()=>p.evaluate(()=>$('veil').hidden?'':$('dlg').textContent),
  async sign(user,pass,create){await p.evaluate(()=>{shut();title()});await p.click('#tband [data-a=acct]');if(create)await p.click('#cswap');
   await p.fill('#cuser',user);await p.fill('#cpass',pass);if(create)await p.fill('#cpass2',pass);await p.click('#cgo');await p.waitForTimeout(900)},
  home:()=>p.evaluate(async()=>{shut();title();await cloudPush()}),
  change:n=>p.evaluate(async n=>{C.money=n;saveC();await cloudPush()},n),
  money:()=>p.evaluate(()=>C.money),
  check:()=>p.evaluate(async()=>{shut();title();await cloudCheck()})}}
const PASS='test-password-1';
module.exports={users,psql,player,PASS,randomUUID};
