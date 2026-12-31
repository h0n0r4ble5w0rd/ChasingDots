// Faults players reported in 1.0, so they don't come back:
//  - the circles for the shots covered the bottom of the scope, because the scope wasn't resized when they appeared
//  - "Stay late and help" left the teammate worse off (-2) when they were already above the old ceiling
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});
 const [,save]=fixtures().find(([n])=>n==='late-game');
 for(const [w,h,touch] of [[1440,775],[1100,600],[390,780,true]]){
  const {context,page,errors}=await device(browser,{save,setup:signedIn,width:w,height:h});
  await page.evaluate(t=>{document.body.classList.toggle('touch',t);C.tut={...C.tut,on:0,range:1,hub:1,first:1};shut();hub();shut();C.fresh=100;
   enter({...tier().ev[3],kind:'tour',bouts:2,day:C.day,sight:undefined});for(let i=0;i<30&&scr!=='play';i++){const b=$('go')||$('dlg').querySelector('button');b?.click()}},!!touch);
  await page.waitForTimeout(900);
  const r=await page.evaluate(()=>({scr,shown:!$('strip').hidden&&$('strip').getBoundingClientRect().height>0,scope:scope.y+scope.r,strip:$('strip').getBoundingClientRect().top}));
  check(r.scr==='play'&&r.shown&&r.scope<=r.strip+1,`the scope stays clear of the shot circles at ${w}x${h}`,JSON.stringify(r));
  check(!errors.length,'no errors in the match',errors.join('; '));
  await context.close()}
 const {page,errors}=await device(browser,{save,setup:signedIn});
 const help=await page.evaluate(()=>[20,70,98,100,105].map(k=>{const real=Math.random;Math.random=()=>0;
  const ask=EVENTS.find(e=>e.id==='ask').make(),m=C.squad[0];Math.random=real;m.k=k;ask[2][0][1]();return [k,m.k]}));
 check(help.every(([was,now])=>now>=was),'helping a teammate never lowers them',JSON.stringify(help));
 await page.evaluate(()=>{C.squad[0].k=104;fillSquad();saveC()});
 await page.reload();await page.waitForTimeout(500);
 const kept=await page.evaluate(()=>C.squad[0].k);
 check(kept===104,'a teammate trained past 100 is still there after a reload',String(kept));
 check(!errors.length,'no errors',errors.join('; '));
 await browser.close();finish('player reports')})();
