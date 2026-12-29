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
  await page.evaluate(()=>{shut();C.kid=4;C.marks=[.5,.5,.5,.5];C.tut.range=1;saveC();kidHub()});await page.click('#kgo');await page.waitForTimeout(200);
  check(await page.evaluate(()=>ORDER.every(k=>C.stats[k]===27)&&C.money===320),'with its head start',await page.evaluate(()=>JSON.stringify([C.stats,C.money])));
  await page.reload();await page.waitForTimeout(300);
  check(await page.evaluate(()=>C&&C.name==='Heir'&&C.heir===1&&!C.legend&&legacyMine().length===1),'and both are still there after a reload');
  check(!errors.length,'no errors for the next career',errors.join(' | '));await context.close()}

 // if the copy can't be written, the career is left where it is
 {const [,save]=fixtures().find(([n])=>n==='late-game'),{context,page}=await device(browser,{save,asIs:true,setup:async page=>{await signedIn(page);
   await page.addInitScript(()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='chasingdots.legacy')throw Error('full');return set.call(this,k,v)}})}});
  check(await page.evaluate(s=>!!C&&C.legend&&localStorage.getItem('innerten.career')===s,save),'with no room to keep it, nothing is moved');await context.close()}
 await browser.close();finish('legacy')})().catch(e=>{console.log(e.message.slice(0,900));process.exit(1)});
