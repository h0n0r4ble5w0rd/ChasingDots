// Two devices, one account, against the real cloud-saves.sql. Only Supabase's sign-in and network are stood in for.
// Run through tests/run.sh, which provides the Postgres.
const {execFileSync}=require('child_process'),{randomUUID}=require('crypto');
const {chromium,fixtures,device,check,finish}=require('./lib.cjs');
const users=new Map(); // email -> {id,password}
function psql(sql,vars={}){
 return execFileSync('psql',['-X','-q','-t','-A','-v','ON_ERROR_STOP=1',...Object.entries(vars).flatMap(([k,v])=>['-v',`${k}=${v}`])],{input:sql,encoding:'utf8',stdio:['pipe','pipe','pipe']}).trim()}
function rpc(uid,fn,args){
 const names=Object.keys(args||{}),vars={claims:JSON.stringify(uid?{sub:uid}:{})};
 for(const n of names)if(args[n]!=null)vars[n]=args[n];
 try{const out=psql(`set role authenticated;\nselect set_config('request.jwt.claims', :'claims', false) as c \\gset\nselect public.${fn}(${names.map(n=>`${n} := ${args[n]==null?'null':`:'${n}'`}`).join(', ')});\n`,vars);
  return {data:out?JSON.parse(out):null,error:null}}
 catch(e){return {data:null,error:{message:/ERROR:\s+(.*)/.exec(e.stderr)?.[1]||String(e.stderr)}}}}
const FAKE=`window.supabase={createClient:(u,k,o)=>{const K=o?.auth?.storageKey||'sb-board',get=()=>JSON.parse(localStorage.getItem(K)||'null');
 const sign=async(how,w)=>{const r=await __auth(how,w.email,w.password);if(r.data?.session)localStorage.setItem(K,JSON.stringify(r.data.session));return r};
 return {auth:{getSession:async()=>({data:{session:get()}}),signUp:w=>sign('up',w),signInWithPassword:w=>sign('in',w),signOut:async()=>{localStorage.removeItem(K);return {error:null}}},
  rpc:(fn,args)=>__rpc(get()?.user?.id||null,fn,args||{})}}}`;
function auth(how,email,password){
 const had=users.get(email);
 if(how==='up'){if(had)return {data:{},error:{code:'user_already_exists',message:'User already registered'}};
  const id=randomUUID();users.set(email,{id,password});psql(`insert into auth.users values (:'id', :'email');\n`,{id,email});}
 else if(!had||had.password!==password)return {data:{},error:{code:'invalid_credentials',message:'Invalid login credentials'}};
 return {data:{session:{user:{id:users.get(email).id,email}}},error:null}}
async function player(browser,opts={}){
 const net={down:false,unset:false,confirm:false};
 const d=await device(browser,{...opts,setup:async page=>{
  await page.exposeFunction('__auth',auth);
  await page.exposeFunction('__rpc',(uid,fn,args)=>net.down?{error:{message:'TypeError: Failed to fetch'}}:net.unset?{error:{code:'PGRST202',message:'Could not find the function'}}:rpc(uid,fn,args));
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

 for(const [i,d] of [a,b,c].entries())check(!d.errors.length,`device ${i+1} has no errors`,d.errors.slice(0,3).join(' | '));
 await browser.close();finish('cloud saves')})().catch(e=>{console.log(e);process.exit(1)});
