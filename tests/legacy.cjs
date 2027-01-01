// 2.0: every career from before it retires to the Legacy page. Nothing it held may be lost,
// its slot has to be free for a new one, and the one that follows gets its head start.
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 for(const [name,save] of fixtures()){
  const was=JSON.parse(save),{context,page,errors}=await device(browser,{save,asIs:true,setup:signedIn,width:390,height:760});
  const got=await page.evaluate(()=>({C:C&&{legend:C.legend,name:C.name},slot:localStorage.getItem('innerten.career'),kept:legacyAll()[0]?.raw??null}));
  if(was.kid!=null){check(got.C&&!got.C.legend&&got.C.name===was.name,`${name}: a back-yard try carries on as a new career`,JSON.stringify(got.C))}
  // a save that already came from 2.0 isn't a Legend: it simply carries on
  else if(was.legend===false){check(got.C&&!got.C.legend&&got.C.name===was.name&&got.kept===null,`${name}: a 2.0 career carries on`,JSON.stringify(got.C))}
  else{
   check(!got.C&&got.slot===null,`${name}: the slot is free`,JSON.stringify(got.C));
   check(got.kept===save,`${name}: kept exactly as it was`);
   check(await page.isVisible('#lgsee'),`${name}: the farewell is shown`);
   await page.click('#lgsee');await page.waitForTimeout(200);
   const text=await page.textContent('#dlg');
   check(text.includes(String(was.name))&&/of the game completed/.test(text)&&/Retired/.test(text),`${name}: its page opens`,text.slice(0,120));
   const done=await page.evaluate(()=>completion(legacyRead(legacyAll()[0])));
   check(done.all>=0&&done.all<=100&&done.parts.every(p=>Number.isFinite(p[1])),`${name}: completion adds up`,JSON.stringify(done))}
  await page.reload();await page.waitForTimeout(300);
  if(was.kid==null&&was.legend!==false)check(await page.evaluate(()=>C===null&&legacyMine().length===1&&$('veil').hidden&&!!document.querySelector('#tband [data-a=legacy]')),`${name}: it stays retired, and the farewell isn't repeated`);
  check(!errors.length,`${name} has no errors`,errors.slice(0,2).join(' | '));await context.close()}

 // the career that follows
 {const [,save]=fixtures().find(([n])=>n==='late-game'),{context,page,errors}=await device(browser,{save,asIs:true,setup:signedIn});
  await page.click('#no');await page.click('#tband [data-a=cont]');await page.waitForTimeout(600);
  await page.fill('#mname','Heir');await page.click('#mform .go');await page.waitForTimeout(200);await page.click('#dlg [data-s="0"]');await page.waitForTimeout(200);
  check(await page.evaluate(()=>C.heir===1&&C.legend===false),'a new career after a Legend carries the Legacy mark');
  const board=await page.evaluate(()=>{const mine=myRow(),row=(id,name,lg)=>({id,card:{...mine,name,lg},updated_at:new Date().toISOString()});
   LIVE.saved=[row('a','Old Hand',1),row('b','New Blood',0)];BD.tab='all';
   const names=bdRows().map(q=>q.r.name);HALL.rows=[{...playerClean(LIVE.saved[0].card),key:'a'}];const hall=hallHTML();LIVE.saved=[];HALL.rows=null;return {names,hall}});
  check(board.names.includes('New Blood')&&!board.names.includes('Old Hand'),'the leaderboard leaves retired careers off',board.names.join());
  check(board.hall.includes('Old Hand'),'and the Hall of Fame keeps them');
  await page.evaluate(()=>{shut();C.kid=4;C.marks=[.5,.5,.5,.5];C.tut.range=1;saveC();kidHub()});await page.click('#kgo');await page.waitForTimeout(200);
  check(await page.evaluate(()=>ORDER.every(k=>C.stats[k]===24)&&C.money===120),'the head start waits for the end of the junior years',await page.evaluate(()=>JSON.stringify([C.stats,C.money])));
  await page.reload();await page.waitForTimeout(300);
  check(await page.evaluate(()=>C&&C.name==='Heir'&&C.heir===1&&!C.legend&&legacyMine().length===1),'and both are still there after a reload');
  const sums=await page.evaluate(()=>[[0,0,0],[43200,200,50],[90000,400,100],[43200,200,0],[43200,0,50],[0,200,50],[43199,200,50],[43200,200,49],[21600,100,25]].map(a=>{const g=headStartFor(...a);return g.stats+'/'+g.money}));
  check(sums.join(' ')==='2/200 5/1200 5/1200 4/850 4/850 4/850 4/1150 4/1150 3/700','it runs from +2 and $200 to +5 and $1,200, with time, Overall and completion each a third',sums.join(' '));
  const got=await page.evaluate(()=>{C.story||='t3';C.trait||='hands';C.jr||=jrFirst();C.jr.cr=100;const was=ORDER.map(k=>C.stats[k]),g=headStart();jrGraduate('Done.');
   return {g,rose:ORDER.every((k,i)=>C.stats[k]===was[i]+g.stats),money:C.money,said:$('dlg').textContent.includes('Legacy head start'),names:!!NAMES[C.rival]}});
  check(got.rose&&got.money===220+got.g.money&&got.said&&got.names,'and is paid on leaving the juniors',JSON.stringify(got));
  const best=await page.evaluate(()=>{const [r]=legacyMine(),q=JSON.parse(r.raw);q.cid='other';q.secs=43200;ORDER.forEach(k=>q.stats[k]=205);q.tier=3;KIT.forEach(k=>q.gear[k.id]=k.ups.length);q.teamTitles={postal:1,regional:1,national:1,continental:1};legacyKeep({cid:'other'},JSON.stringify(q));return headStart()});
  check(best.stats===5&&best.money===1200,'the best retired career is the one that counts',JSON.stringify(best));
  check(!errors.length,'no errors for the next career',errors.join(' | '));await context.close()}

 // if the copy can't be written, the career is left where it is
 {const [,save]=fixtures().find(([n])=>n==='late-game'),{context,page}=await device(browser,{save,asIs:true,setup:async page=>{await signedIn(page);
   await page.addInitScript(()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='chasingdots.legacy')throw Error('full');return set.call(this,k,v)}})}});
  check(await page.evaluate(s=>!!C&&C.legend&&localStorage.getItem('innerten.career')===s,save),'with no room to keep it, nothing is moved');await context.close()}
 await browser.close();finish('legacy')})().catch(e=>{console.log(e.message.slice(0,900));process.exit(1)});
