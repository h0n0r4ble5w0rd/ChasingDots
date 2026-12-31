// Season goals: three a season, paid once, kept through a reload, and no trouble to older careers
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});
 const saves=Object.fromEntries(fixtures());
 for(const name of ['before-customise-c94d2e1','late-game','first-season-67d8d03','very-old']){
  const {page,errors,context}=await device(browser,{save:saves[name],setup:signedIn});
  const got=await page.evaluate(()=>{if(!C)return null;C.trait||='hands';C.story||='t3';C.jr=null;shut();hub();shut();return C.kid!=null||C.jr||C.off?null:{n:C.aims?.L.length,s:C.aims?.s===C.season,ids:C.aims?.L.map(q=>q.id),signed:C.life.signed,shown:!!document.querySelector('#hday .aims'),text:document.querySelector('#hday .aims')?.textContent||''}});
  if(got)check(got.n===3&&got.s&&new Set(got.ids).size===3&&got.signed===0&&got.shown&&!/undefined|NaN/.test(got.text),`${name}: three goals are set and shown`,JSON.stringify(got));
  if(!got)console.log("no adult career for",name,await page.evaluate(()=>C?{kid:C.kid,jr:!!C.jr}:null));check(!errors.length,`${name}: no page errors`,errors.join(' | '));await context.close()}

 const {page,errors}=await device(browser,{save:saves['late-game'],setup:signedIn});
 // every kind of goal can be met, and pays once
 const paid=await page.evaluate(()=>{shut();C.off=null;C.trait||='hands';C.story||='t3';C.life.best[C.cls]=C.life.best[C.cls]||9;
  const all=AIMS.map(a=>({id:a.id,need:1,cls:C.cls,from:a.id==='best'?(isRace(C.cls)?C.life.best[C.cls]+1:C.life.best[C.cls]-1):a.count()-1,done:0}));
  C.aims={s:C.season,all:0,L:all};const money=C.money,v=C.vouchers;checkAims();const first=C.money-money;checkAims();
  return {done:C.aims.L.every(q=>q.done),first,again:C.money-money-first,each:aimPay(),n:AIMS.length,voucher:C.vouchers-v,inbox:C.inbox.filter(m=>m.k==='Goal').length,texts:C.aims.L.map(q=>aimDef(q).text(q.need,q)).join(' / ')}});
 check(paid.done&&paid.first===paid.each*paid.n&&paid.again===0,'each goal pays once',JSON.stringify(paid));
 check(paid.voucher===1&&paid.inbox===paid.n+1&&!/undefined|NaN/.test(paid.texts),'all of them earns a voucher, and the inbox says so',JSON.stringify(paid));

 // a new season brings new ones; a reload keeps them
 const turned=await page.evaluate(()=>{C.season++;checkAims();return {s:C.aims.s===C.season,n:C.aims.L.length,open:C.aims.L.every(q=>!q.done),all:C.aims.all}});
 check(turned.s&&turned.n===3&&turned.open&&!turned.all,'a new season starts a new set',JSON.stringify(turned));
 const before=await page.evaluate(()=>{C.aims.L[0].done=1;saveC();return JSON.stringify([C.aims,C.life.signed])});
 await page.reload();await page.waitForTimeout(300);
 check(await page.evaluate(()=>JSON.stringify([C.aims,C.life.signed]))===before,'goals read back after a reload');
 check(await page.evaluate(()=>tidy({...C,aims:{s:'x',L:[{id:'nope'},{id:'duel',need:-4,from:'x',cls:'<b>'}]}}).aims.L.map(q=>[q.id,q.need,q.cls,q.from]).join()==='duel,1,ar10,0'),'a damaged set is cleaned up');
 // walking out on a sponsor costs a week's pay and a little Charm
 await page.evaluate(()=>{shut();C.skill.charm=50;C.money=500;C.sponsors=[{n:'Testco',lv:0,pay:120,left:5,bonus:0}];sponsorDlg()});
 await page.click('#dlg [data-drop="0"]');await page.waitForTimeout(150);
 check(/one week’s pay, \$120/.test(await page.textContent('#dlg')),'the cost is shown before you end a deal',await page.textContent('#dlg'));
 await page.click('#dlg #yes');await page.waitForTimeout(150);
 check(await page.evaluate(()=>C.money===380&&!C.sponsors.length&&C.skill.charm<50&&C.skill.charm>48),'ending it early takes a week’s pay and some Charm',await page.evaluate(()=>`${C.money} ${C.skill.charm}`));

 // the key list: there on a wide screen, gone once hidden, and it stays gone
 const match=()=>page.evaluate(()=>{shut();C.cls='ar10';C.belts=['ar10'];firstMatch=(a,b)=>b();enter({...tier().ev[3],kind:'open',day:C.day,fee:0})}),
  go=async()=>{for(let i=0;i<3;i++){const b=await page.$('#dlg #go');if(b&&await b.isVisible()){await b.click();await page.waitForTimeout(400)}}};
 await page.setViewportSize({width:1280,height:720});await match();await page.waitForTimeout(300);await go();
 const keys=await page.evaluate(()=>({scr,shown:$('keylist').offsetHeight>0,text:$('keylist').textContent}));
 check(keys.scr==='play'&&keys.shown&&/Squeeze/.test(keys.text)&&/Hold breath/.test(keys.text)&&!/undefined/.test(keys.text),'the keys are listed in a match',JSON.stringify(keys));
 await page.setViewportSize({width:800,height:720});await page.waitForTimeout(150);
 check(await page.evaluate(()=>$('keylist').offsetHeight===0),'and left out where there’s no room');
 await page.setViewportSize({width:1280,height:720});await page.click('#keyhide');await page.waitForTimeout(150);
 check(await page.evaluate(()=>$('keylist').hidden&&localStorage.getItem('chasingdots.keylist')==='0'),'Hide keys hides them for good');
 await page.evaluate(()=>pause());await page.click('#klist');await page.click('#dlg #go');await page.waitForTimeout(150);
 check(await page.evaluate(()=>$('keylist').offsetHeight>0&&!paused),'the pause menu brings them back');
 check(!errors.length,'no page errors',errors.join(' | '));
 await browser.close();finish('season goals and extras')})();
