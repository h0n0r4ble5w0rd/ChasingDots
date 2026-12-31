// A match the rig shoots counts toward mastery like any other: wins, best match and form. It still teaches nothing.
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']}),save=Object.fromEntries(fixtures())['late-game'];
 const {context,page,errors}=await device(browser,{save,setup:signedIn});
 await page.click('#tband [data-a=cont]');await page.waitForTimeout(900);
 const r=await page.evaluate(()=>{
  shut();const x=C.cal.find(x=>{const e=evAt(x);return e&&e.kind!=='team'&&e.kind!=='fix'&&e.kind!=='league'&&!e.top&&!e.final&&x.d>=C.day});
  const ev=evAt(x),id=C.cls,weak={...ev,field:6,avg:4},T=()=>({...C.life.tally[id]});
  C.day=x.d;C.money=1e6;C.wins[id]=0;C.life.best[id]=0;C.life.recent[id]=[9,9,9,9];
  const stats=JSON.stringify([C.stats,C.adv,C.skill]),was=T(),n=C.log.length;
  rigShoot(weak,{v:10.4,old:false});
  return {kind:ev.kind,wins:C.wins[id],best:C.life.best[id],recent:C.life.recent[id].length,n:T().n-was.n,
   habits:['s','x','k','h'].every(k=>T()[k]===was[k]),stats:JSON.stringify([C.stats,C.adv,C.skill])===stats,log:C.log.at(-1),grew:C.log.length>=n}});
 check(r.wins===1,'a rig win is a mastery win',JSON.stringify(r));
 check(r.best>9&&r.recent===5,'it sets a best match and joins recent form',JSON.stringify(r));
 check(r.n===1&&r.habits,'it counts in the averages but not in shot habits',JSON.stringify(r));
 check(r.stats,'it trains nothing',JSON.stringify(r));
 check(r.log.auto===1&&r.log.p===1,'the log still says the rig shot it',JSON.stringify(r.log));
 check(!errors.length,'no errors',errors.join(' | '));
 await context.close();await browser.close();finish('rig')})();
