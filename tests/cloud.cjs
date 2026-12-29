// Two devices, one account, against the real cloud-saves.sql. Only Supabase's sign-in and network are stood in for.
// Run through tests/run.sh, which provides the Postgres.
const {execFileSync}=require('child_process'),{randomUUID}=require('crypto');
const {chromium,fixtures,device,check,finish}=require('./lib.cjs');
const users=new Map(); // email -> {id,password}
function psql(sql,vars={}){
 return execFileSync('psql',['-X','-q','-t','-A','-v','ON_ERROR_STOP=1',...Object.entries(vars).flatMap(([k,v])=>['-v',`${k}=${v}`])],{input:sql,encoding:'utf8',stdio:['pipe','pipe','pipe']}).trim()}
const claims=who=>JSON.stringify(who?{sub:who.id,is_anonymous:!!who.anon}:{}),asRole=who=>`set role ${who?'authenticated':'anon'};\nselect set_config('request.jwt.claims', :'claims', false) as c \\gset\n`;
function rpc(who,fn,args){
 const names=Object.keys(args||{}),vars={claims:claims(who)};
 for(const n of names)if(args[n]!=null)vars[n]=args[n];
 try{const out=psql(`${asRole(who)}select to_jsonb(public.${fn}(${names.map(n=>`${n} := ${args[n]==null?'null':`:'${n}'`}`).join(', ')}));\n`,vars);
  return {data:out?JSON.parse(out):null,error:null}}
 catch(e){return {data:null,error:{message:/ERROR:\s+(.*)/.exec(e.stderr)?.[1]||String(e.stderr)}}}}
// the leaderboard's tables, through the real policies
function table(who,q){
 const vars={claims:claims(who)},where=q.filters.map(([col,v],i)=>{const L=[].concat(v).map((x,j)=>{vars[`f${i}_${j}`]=x;return `:'f${i}_${j}'`});return `${col}::text in (${L.join(',')||'null'})`}).join(' and ');
 const cols=Object.keys(q.row||{});for(const c of cols)vars['r_'+c]=typeof q.row[c]==='object'?JSON.stringify(q.row[c]):q.row[c];
 const vals=cols.map(c=>`:'r_${c}'`).join(','),w=where?` where ${where}`:'';
 const sql=q.op==='select'?`select coalesce(jsonb_agg(t),'[]') from (select * from public.${q.table}${w}) t;`
  :q.op==='delete'?`delete from public.${q.table}${w};`:`insert into public.${q.table} (${cols}) values (${vals})${q.op==='upsert'?' on conflict (id) do update set card = excluded.card':''};`;
 try{const out=psql(asRole(who)+sql+'\n',vars);return {data:out?JSON.parse(out):null,error:null}}
 catch(e){return {data:null,error:{message:/ERROR:\s+(.*)/.exec(e.stderr)?.[1]||String(e.stderr)}}}}
const FAKE=`window.supabase={createClient:(u,k,o)=>{const K=o?.auth?.storageKey||'sb-board',get=()=>JSON.parse(localStorage.getItem(K)||'null');
 const sign=async(how,w={})=>{const r=await __auth(how,w.email,w.password);if(r.data?.session)localStorage.setItem(K,JSON.stringify(r.data.session));return r};
 const who=()=>{const u=get()?.user;return u?{id:u.id,anon:!!u.is_anonymous}:null};
 const from=t=>{const q={table:t,op:'select',filters:[],row:null},b={select:()=>b,order:()=>b,limit:()=>b,eq:(c,v)=>(q.filters.push([c,v]),b),in:(c,v)=>(q.filters.push([c,v]),b),
  upsert:row=>(q.op='upsert',q.row=row,b),insert:row=>(q.op='insert',q.row=row,b),delete:()=>(q.op='delete',b),then:(ok,no)=>__db(who(),q).then(ok,no)};return b};
 return {auth:{getSession:async()=>({data:{session:get()}}),getUser:async()=>__user(get()?.user?.id||null),updateUser:async x=>__update(get()?.user?.id||null,x.data),
   signUp:w=>sign('up',w),signInWithPassword:w=>sign('in',w),signInAnonymously:async()=>{const r=await sign('anon');return {data:{user:r.data.session.user},error:null}},signOut:async()=>{localStorage.removeItem(K);return {error:null}}},
  from,channel:()=>{const c={on:()=>c,subscribe:f=>{setTimeout(()=>f('SUBSCRIBED'));return c},track:async()=>{},untrack:async()=>{},presenceState:()=>({})};return c},removeChannel:async()=>{},
  rpc:(fn,args)=>__rpc(who(),fn,args||{})}}}`;
const byId=id=>[...users.values()].find(u=>u.id===id);
function auth(how,email,password){
 if(how==='anon'){const id=randomUUID();psql(`insert into auth.users values (:'id', null);\n`,{id});return {data:{session:{user:{id,is_anonymous:true}}},error:null}}
 const had=users.get(email);
 if(how==='up'){if(had)return {data:{},error:{code:'user_already_exists',message:'User already registered'}};
  const id=randomUUID();users.set(email,{id,password});psql(`insert into auth.users values (:'id', :'email');\n`,{id,email});}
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
  await page.exposeFunction('__update',(id,data)=>{if(net.down||!byId(id))return offline;const u=byId(id);u.meta={...u.meta,...data};return {data:{},error:null}});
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
const count=(who='robin_1')=>+psql(`select count(*) from public.save_versions v join auth.users u on u.id = v.user_id where u.email like 'player.${who}@%';\n`);
const latest=(cid,who='robin_1')=>JSON.parse(psql(`select data from public.save_versions v join auth.users u on u.id = v.user_id where u.email like 'player.${who}@%' and v.career = :'cid' order by v.rev desc limit 1;\n`,{cid})||'null');
const PASS='test-password-1';

(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']}),saves=Object.fromEntries(fixtures());
 const a=await player(browser,{save:saves['profiles-720b1f4']}),b=await player(browser,{width:390,height:760});

 // making an account takes this device's career with it
 await a.page.click('#tband [data-a=acct]');await a.page.click('#cswap');
 await a.page.fill('#cuser','Robin_1');await a.page.fill('#cpass','short');await a.page.fill('#cpass2','short');await a.page.click('#cgo');
 check(/8 characters/.test(await a.text()),'a short password is turned down');
 await a.page.fill('#cpass',PASS);await a.page.fill('#cpass2',PASS+'x');await a.page.click('#cgo');
 check(/don’t match/.test(await a.text()),'two different passwords are turned down');
 a.net.confirm=true;await a.page.click('#cgo');await a.wait();
 await a.page.fill('#cpass2',PASS);await a.page.click('#cgo');await a.wait();
 check(/aren’t switched on/.test(await a.text())&&!users.size,'no account is made while email confirmation is still on',await a.text());
 a.net.confirm=false;
 await a.sign('Robin_1',PASS,true);
 check(/Signed in as robin_1/.test(await a.text()),'account made',await a.text());
 check(count()===1,'the career went up',count());
 const cid=await a.run(()=>C.cid);

 // a second device
 await b.sign('robin_1','wrong-password');check(/Wrong username or password/.test(await b.text()),'a wrong password is turned down');
 await b.sign('robin_1',PASS,true);check(/taken/.test(await b.text()),'a username can only be made once');
 await b.sign('robin_1',PASS);check(/Play on this device/.test(await b.text()),'the career is listed',await b.text());
 await b.page.click('[data-take]');await b.wait();
 const same=x=>x.run(()=>JSON.stringify({...C,secs:0,news:''}));
 check(await same(a)===await same(b),'the second device has the same career');

 // two devices left alone don't keep writing
 for(const d of [a,b]){await d.run(async()=>{hub();await cloudPush()});await d.check()}
 await a.check();await b.check();const settled=count();
 for(let i=0;i<3;i++){await a.check();await a.run(()=>hub());await b.check();await b.run(()=>hub())}
 check(count()===settled,'idle devices add no versions',`${settled} -> ${count()}`);
 check(!(await a.run(()=>CLOUD.ask))&&!(await b.run(()=>CLOUD.ask)),'and nobody is asked to choose');

 // opening screens fills in rivals and news at random. After a reload that still isn't something to ask about
 await a.page.reload();await a.wait(1200);await a.check();
 check(await a.run(()=>!dirty()&&!CLOUD.ask),'a reload doesn’t look like new progress');

 // progress follows to a device with nothing unsaved
 await a.check();await b.check();
 await b.change(111);await a.check();await a.wait();
 check(await a.money()===111,'newer progress is picked up',await a.money());
 check(await a.run(()=>readAside().length>0),'and the replaced copy is set aside');

 // both changed: nothing is overwritten until the player picks
 await a.check();await b.check();
 await a.run(()=>{C.money=201;saveC()});await b.change(202);await a.check();await a.wait();
 check(/Which one do you want/.test(await a.text()),'a clash asks',await a.text());
 check(latest(cid).money===202&&await a.money()===201,'both sides are untouched while asking');
 await a.page.click('#cmine');await a.wait(900);
 check(latest(cid).money===201,'keeping this device’s sends it up');
 check((await a.run(cid=>cloudCall('save_history',{p_career:cid}),cid)).length>=3,'the other version is still in the history');
 await b.run(()=>{C.money=303;saveC()});await b.check();await b.wait();
 b.net.down=true;await b.page.click('#cthem');await b.wait(900);
 check(await b.money()===303&&latest(cid).money===201&&!!(await b.run(()=>CLOUD.ask)),'with no connection, choosing changes nothing');
 b.net.down=false;await b.run(()=>{CLOUD.state='';CLOUD.note='';shut();title();cloudPrompt()});await b.page.click('#cthem');await b.wait(1500);
 check(await b.money()===201&&latest(cid).money===201,'taking the online one replaces this device',`${await b.money()} ${latest(cid).money}`);
 check(+psql(`select count(*) from public.save_versions where career='${cid}' and (data::jsonb->>'money')='303';\n`)>0,'and this device’s is kept in the history');

 // an older copy of the game can't write over a newer one, or load what it may not understand
 await a.check(); // up to date before the newer game saves
 const top=`(select max(rev) from public.save_versions where career='${cid}')`;
 psql(`update public.save_versions set build = build + 1000 where career='${cid}' and rev = ${top};\n`);
 const n=count();await a.check();await a.change(404);await a.wait();
 check(count()===n&&await a.money()===404&&/newer version/.test(await a.run(()=>CLOUD.note)),'a stale page writes nothing',await a.run(()=>CLOUD.note));
 check(await a.run(async cid=>!(await cloudTake(cid)),cid)&&await a.money()===404,'and does not load it');
 psql(`update public.save_versions set build = build - 1000 where career='${cid}' and rev = ${top};\n`);
 await a.run(async()=>{CLOUD.state='';await cloudPush(true)});check(latest(cid).money===404,'once current again it uploads');

 // a damaged cloud copy never replaces a good career
 await b.check();const good=await b.money();
 psql(`insert into public.save_versions (user_id, career, rev, data) select user_id, career, rev + 1, 'damaged' from public.save_versions where career='${cid}' and rev = ${top};\n`);
 check(await b.run(async cid=>!(await cloudTake(cid)),cid)&&await b.money()===good,'a damaged copy is refused');
 check(/Career/.test(JSON.stringify(await b.run(async()=>{await cloudCheck();shut();title();cloudDlg();return $('dlg').textContent}))),'and still listed, so earlier versions can be reached');
 psql(`delete from public.save_versions where data = 'damaged';\n`);

 // going back to an earlier version makes it the newest
 await a.check();await a.change(505);await a.run(()=>{shut();title()});
 const before=await a.run(cid=>cloudCall('save_history',{p_career:cid}),cid);
 await a.run(cid=>historyDlg(cid),cid);await a.wait();await a.page.click(`[data-rev="${before[1].rev}"]`);await a.wait(1200);
 check(await a.money()===404&&latest(cid).money===404,'went back',`${await a.money()} ${latest(cid).money}`);
 check((await a.run(cid=>cloudCall('save_history',{p_career:cid}),cid)).length>before.length,'and kept what it went back from');

 // no connection: the game carries on and catches up
 a.net.down=true;await a.change(606);
 check(await a.money()===606&&latest(cid).money===404&&/can’t be reached/.test(await a.run(()=>CLOUD.note)),'offline is harmless');
 a.net.down=false;await a.run(()=>cloudPush());check(latest(cid).money===606,'and it uploads later');
 a.net.unset=true;await a.run(()=>cloudCheck());check(/aren’t set up/.test(await a.run(()=>CLOUD.note)),'says when the database isn’t set up');
 a.net.unset=false;await a.run(()=>{CLOUD.state='';CLOUD.note=''});

 // still signed in after a reload
 await a.page.reload();await a.wait(1200);
 check(await a.run(()=>CLOUD.on&&cloudKeep.user==='robin_1'),'stays signed in');
 check(/robin_1/.test(await a.run(()=>$('acctline').textContent)),'and says so on the title screen');

 // a different career is stored beside the first, never over it
 const robin=latest(cid).money;
 const second=await a.run(async s=>{setAside();C=tidy({...JSON.parse(s),name:'Sam'});saveC();await cloudPush();return C.cid},saves['very-old']);
 check(second!==cid&&latest(second)?.name==='Sam'&&latest(cid).money===robin,'a second career gets its own place');

 // signing out, and someone else signing in on the same device
 await a.run(async()=>{await cloudSignOut();shut();title()});
 const held=count();await a.change(707);check(count()===held&&await a.money()===707,'signed out: saved here only');
 await a.sign('other_2',PASS,true);
 check(/belongs to the account robin_1/.test(await a.text())&&count('other_2')===0,'another account doesn’t take the career by itself',await a.text());
 await a.page.click('#cadd');await a.wait(900);check(count('other_2')===1,'unless asked to');

 // the database accepts what every old version's save turns into
 const c=await player(browser);await c.sign('check_3',PASS,true);
 for(const [name,s] of fixtures()){
  const r=await c.run(async s=>{const o=tidy(JSON.parse(s));try{return await cloudCall('save_put',{p_career:o.cid+'-'+Math.random().toString(36).slice(2,6),p_base:0,p_data:JSON.stringify(o),p_build:BUILD,p_device:'test'})}catch(e){return {err:e.message}}},s);
  check(r.ok,`${name} can be saved online`,JSON.stringify(r))}

 /* the leaderboard */
 const rows=(where='true')=>JSON.parse(psql(`select coalesce(jsonb_agg(jsonb_build_object('id',b.id,'name',b.card->>'name','season',b.card->'season','email',u.email)),'[]') from public.board b join auth.users u on u.id=b.id where ${where};\n`));
 const mine=who=>rows(`u.email like 'player.${who}@%'`),settle=d=>d.wait(2800);
 psql('delete from public.board;\n');
 const d1=await player(browser,{save:saves['profiles-720b1f4']}),d2=await player(browser,{width:390,height:760});
 await d1.sign('board_1',PASS,true);await settle(d1);
 check(mine('board_1').length===1&&mine('board_1')[0].name===await d1.run(()=>C.name),'a new account is on the board by itself',JSON.stringify(mine('board_1')));
 await d2.sign('board_1',PASS);await d2.page.click('[data-take]');await settle(d2);
 check(rows().length===1,'a second device adds no second entry',JSON.stringify(rows()));
 await d1.run(()=>{shut();bdDlg()});await d1.wait();
 check(/You’re on it as board_1/.test(await d1.text()),'the leaderboard says so',await d1.text());
 check(!(await d1.page.locator('#lvleave,#lvjoin').count()),'there is no leaving or joining');
 // an account that left under the old rules is back on
 await d1.run(async()=>{await CLOUD.client.auth.updateUser({data:{board:false}})});psql('delete from public.board;\n');await d1.page.reload();await settle(d1);
 check(mine('board_1').length===1,'every account is on the board',JSON.stringify(rows()));
 await d1.run(async()=>{await cloudSignOut();shut();title()});await settle(d1);
 check(await d1.run(()=>!LIVE.on&&!LIVE.uid)&&rows().length===1,'signing out stops posting and adds no visitor entry',JSON.stringify(rows()));
 await d1.run(()=>{shut();bdDlg()});await d1.wait(900);
 check(/Create an account or sign in/.test(await d1.text())&&!/without an account/i.test(await d1.text()),'signed out, the board asks for an account',await d1.text());

 // someone who joined as a visitor, founded a club, and then made an account
 const v=await player(browser,{save:saves['late-game']});
 // their entry is made the way the game used to make it
 await v.run(async()=>{const c=visitor(await liveLib()),r=await c.auth.signInAnonymously(),who=r.data.user.id;await c.from('board').upsert({id:who,card:myRow()})});
 const guest=rows('u.email is null');check(guest.length===1,'an old visitor entry to move',JSON.stringify(rows()));
 psql(`insert into public.clubs (owner, name) values (:'id', 'Kept Club');\n`,{id:guest[0].id});
 await v.sign('mover_1',PASS,true);await settle(v);
 check(!rows('u.email is null').length&&mine('mover_1').length===1,'their entry becomes the account’s',JSON.stringify(rows()));
 check(psql(`select u.email like 'player.mover_1@%' from public.clubs c join auth.users u on u.id = c.owner where c.name = 'Kept Club';\n`)==='t','and they still run their club');
 await v.page.reload();await settle(v);check(mine('mover_1').length===1&&!rows('u.email is null').length,'nothing doubles after a reload',JSON.stringify(rows()));

 for(const [i,d] of [a,b,c,d1,d2,v].entries())check(!d.errors.length,`device ${i+1} has no errors`,d.errors.slice(0,3).join(' | '));
 /* 2.0: a career from before it retires to Legacy, wherever its account is used */
 {psql('delete from public.board; delete from public.board_legacy;\n');
  // two other Legends in the kept standings, one ahead and one behind
  for(const [name,ovr] of [['Ahead',990],['Behind',1]]){const id=randomUUID();psql(`insert into auth.users values (:'id', null);\ninsert into public.board_legacy (id, card) values (:'id', :'card');\n`,{id,card:JSON.stringify({name,lg:1,ovr,g:0,s:0,b:0,worlds:0})})}
  const old=await player(browser,{save:saves['late-game'],asIs:true}),who=await old.run(()=>legacyAll()[0]&&peek(legacyAll()[0].raw).name);
  check(who&&await old.run(()=>C===null&&!localStorage.getItem('innerten.career')),'a device’s old career is filed and its slot freed');
  check(/retires a Legend/.test(await old.text()),'and the player is told',await old.text());
  await old.page.click('#no');await old.wait(300);
  await old.sign('legend_1',PASS,true);await old.wait(900);
  check(count('legend_1')===1,'making an account takes the retired career with it',count('legend_1'));
  const other=await player(browser,{width:390,height:760});await other.sign('legend_1',PASS);await other.wait(900);
  check(await other.run(()=>C===null&&legacyMine().length===1),'another device gets it as Legacy, not as a career to play');
  check(/Retired to your Legacy/.test(await other.text())&&!/Play on this device/.test(await other.text()),'the account lists it as retired',await other.text());
  await other.page.click('[data-legacy]');await other.wait(1500);
  check(/of the game completed/.test(await other.text()),'and its page opens',await other.text());
  check(/1st of 3|2nd of 3/.test(await other.run(()=>$('lgrank').textContent))&&!/today’s leaderboard/.test(await other.run(()=>$('lgrank').textContent)),'with its place in the kept standings',await other.run(()=>$('lgrank').textContent));
  const n=count('legend_1');await other.run(async()=>{await cloudCheck();await cloudLegacy()});
  check(count('legend_1')===n,'looking adds no versions');
  for(const d of [old,other])check(!d.errors.length,'no errors on the Legacy path',d.errors.slice(0,3).join(' | '))}

 /* Start Chasing: account first, then the game */
 {const d=await player(browser);await d.page.click('#tband [data-a=cont]');await d.wait(900);
  check(await d.page.isVisible('#auser')&&!(await d.page.isVisible('#askip')),'a new player is asked for an account first');
  await d.page.fill('#auser','fresh_1');await d.page.fill('#apass',PASS);await d.page.fill('#apass2',PASS);await d.page.click('#ago');await d.wait(1500);
  check(await d.page.isVisible('#mname'),'and goes straight into making a shooter',await d.text());
  check(!d.errors.length,'no errors making a first account',d.errors.join(' | '))}
 {const save=saves['before-juniors-959bf3e'],d=await player(browser,{save}),was=JSON.parse(save);await d.page.click('#tband [data-a=cont]');await d.wait(900);
  check(await d.page.isVisible('#auser'),'an existing career is asked to make an account');
  await d.page.fill('#auser','old_hand');await d.page.fill('#apass',PASS);await d.page.fill('#apass2',PASS);await d.page.click('#ago');await d.wait(1500);
  check(await d.page.locator('[data-trait]').count()===6,'then picks a trait',await d.text());
  await d.page.click('[data-trait=ice]');await d.page.click('#tgo');await d.wait(900);await d.run(()=>cloudPush());await d.wait(900);
  const kept=latest(was.cid,'old_hand');
  check(kept&&kept.name===was.name&&kept.season===was.season&&kept.money===was.money&&kept.trait==='ice','and the whole career is online',JSON.stringify(kept&&{n:kept.name,s:kept.season,m:kept.money,t:kept.trait}));
  check(!d.errors.length,'no errors bringing a career into an account',d.errors.join(' | '))}
 /* signed out, and on another device */
 {const d=await player(browser,{save:saves['before-juniors-959bf3e']}),was=JSON.parse(saves['before-juniors-959bf3e']),title_=()=>d.page.textContent('#tband');
  const start=async()=>{await d.run(()=>{shut();title()});await d.page.click('#tband [data-a=cont]');await d.wait(900)};
  const fill=async(user,create)=>{if(create!==await d.page.isVisible('#apass2'))await d.page.click('#aswap');await d.page.fill('#auser',user);await d.page.fill('#apass',PASS);if(create)await d.page.fill('#apass2',PASS);await d.page.click('#ago');await d.wait(1800)};
  await start();await fill('owner_1',true);await d.page.click('[data-trait=ice]');await d.page.click('#tgo');await d.wait(900);await d.run(()=>cloudPush());
  await d.run(async()=>{await cloudSignOut();shut();title()});
  check(!(await title_()).includes(was.name)&&!(await d.page.locator('#tband [data-a=new]').count()),'signed out, the career is put away',await title_());
  await start();check(await d.page.isVisible('#auser')&&!(await d.page.locator('#askip').count()),'and there is no playing it without signing in');
  await fill('newcomer_1',true);
  check(await d.page.isVisible('#mname'),'a different account starts its own shooter',await d.text());
  check(count('newcomer_1')===0,'and isn’t given the other one',count('newcomer_1'));
  await d.run(async()=>{await cloudSignOut();shut();title()});await start();await fill('owner_1',false);
  check(await d.run(n=>C.name===n&&scr==='hub',was.name),'signing back in opens their career',await d.text());
  check(!d.errors.length,'no errors switching accounts',d.errors.join(' | '))}
 {const d=await player(browser,{width:390,height:760});await d.page.click('#tband [data-a=cont]');await d.wait(900);await d.page.click('#aswap');
  await d.page.fill('#auser','owner_1');await d.page.fill('#apass',PASS);await d.page.click('#ago');await d.wait(1800);
  check(await d.run(()=>!!C&&CLOUD.on&&scr==='hub'),'signing in on a new device goes straight into the career',await d.text());
  check(!d.errors.length,'no errors on the new device',d.errors.join(' | '))}
 await browser.close();finish('cloud saves')})().catch(e=>{console.log(e);process.exit(1)});
