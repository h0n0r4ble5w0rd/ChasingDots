// Faults players reported in 1.0, so they don't come back:
//  - the circles for the shots covered the bottom of the scope, because the scope wasn't resized when they appeared
//  - "Stay late and help" left the teammate worse off (-2) when they were already above the old ceiling
//  - Auto sight-in did nothing at field target: every sighter and every range was still left to the player
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
// holds at the bottom of a breath, squeezes between beats and wobbles a little, like a steady shooter
const BOT=()=>{window.shootCard=(shots,hand=.01)=>{let g=0,nx=0,ny=0;
 while(scr==='play'&&run&&!paused&&g++<400000){
  if(run.shots.filter(s=>!s.sighter&&s.landed).length>=shots&&!run.bullet)break;
  const sp=spanOf();if(g%20===0){nx=gauss()*hand;ny=gauss()*hand}
  inp.mx=(-run.npa.x+run.tgt.x+nx)/sp[0];inp.my=(run.npa.y-run.tgt.y+ny)/sp[1];
  if(!run.held&&!run.bolt&&!run.bullet&&!run.locked&&run.b<.06&&run.p>.7&&run.go<=0)setHold(true);
  inp.fire=run.held&&run.heldFor>.45&&!run.bolt&&!run.bullet&&!run.locked&&run.armed&&(run.pull>0||(run.ph>.12&&run.ph<.45));
  if(run.held&&run.heldFor>run.window){setHold(false);inp.fire=false}
  step(1/60)}}};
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
 // field target with auto sight-in: no sighters, and the rig takes the elevation to each new range, final included
 for(const cls of ['ft','hft']){
  const f=await device(browser,{save,setup:signedIn});
  await f.page.evaluate(BOT);
  await f.page.evaluate(cls=>{for(const q of KIT)C.gear[q.id]=q.ups.length;for(const o of [C.stats,C.skill])for(const k in o)o[k]=90;
   C.cls=cls;C.auto=true;C.crowns={};C.fresh=100;C.tut={...C.tut,on:0,range:1,hub:1,first:1};shut();hub();shut();
   enter({...tier().ev[3],kind:'tour',bouts:2,day:C.day,sight:undefined});for(let i=0;i<30&&scr!=='play';i++){const b=$('go')||$('dlg').querySelector('button');b?.click()}},cls);
  const read=()=>f.page.evaluate(()=>({scr,d:stage.d,off:run.e+run.off.y-rowOf(stage,stage.d)[1],sighters:run.sight,auto:!!stage.autosight}));
  const seen=[await read()];
  check(seen[0].scr==='play'&&seen[0].auto&&!seen[0].sighters,`${cls}: auto sight-in is on and there are no sighters`,JSON.stringify(seen[0]));
  for(let n=1;n<=4;n++){await f.page.evaluate(n=>shootCard(n),n);seen.push(await read())}
  check(seen.every((q,i)=>Math.abs(q.off)<=1&&(!i||q.d!==seen[i-1].d)),`${cls}: the sights follow every new range`,JSON.stringify(seen.map(q=>[q.d,q.off])));
  await f.page.evaluate(()=>{M.table=[{n:C.name,v:999,me:1},...M.field.map(o=>({n:o.n,v:o.v,a:o.a,mate:o.mate}))];M.card=finalCard();final()});
  const last=await read();
  check(last.auto&&Math.abs(last.off)<=1,`${cls}: and the final starts set for its first range`,JSON.stringify(last));
  check(!f.errors.length,`${cls}: no errors`,f.errors.join('; '));
  await f.context.close()}
 await browser.close();finish('player reports')})();
