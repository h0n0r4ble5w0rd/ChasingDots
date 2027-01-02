// Faults players reported in 1.0, so they don't come back:
//  - the circles for the shots covered the bottom of the scope, because the scope wasn't resized when they appeared
//  - "Stay late and help" left the teammate worse off (-2) when they were already above the old ceiling
//  - Auto sight-in did nothing at field target: every sighter and every range was still left to the player
//  - arms ran out in a final because the player didn't know what Rest did
//  - a player joined a club by mistake and couldn't see how to leave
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
 // tired arms: the game says what to press, and lights it
 {const [,save]=fixtures().find(([n])=>n==='late-game'),{context,page,errors}=await device(browser,{save,setup:signedIn});
  await page.click('#tband [data-a=cont]').catch(()=>{});await page.waitForTimeout(400);
  await page.evaluate(()=>{if(guided)tourDrop();shut();C.trait||='hands';C.story||='t3';C.cls='ar10';C.picked=C.season;for(const k in CLASSES)C.seen['u_'+k]=C.seen['l_'+k]=C.seen['i_'+k]=true;C.seen.mmatch=true;M=setup(evAt(C.cal.find(e=>e.k===3)));shootLine()});
  await page.waitForTimeout(500);await page.evaluate(()=>{shut();run.arms=30});await page.waitForTimeout(500);
  const tired=await page.evaluate(()=>({say:$('call').textContent,lit:$('rest').classList.contains('now'),label:$('rest').textContent}));
  check(/arms are tiring.*Rest arms/i.test(tired.say)&&tired.lit&&tired.label==='Rest arms','tired arms: the game says to press Rest arms',JSON.stringify(tired));
  await page.click('#rest');await page.waitForTimeout(300);
  check(await page.evaluate(()=>run.down&&!$('rest').classList.contains('now')&&$('rest').textContent==='Raise rifle'),'and resting puts the light out');
  // a club joined by mistake can be left
  await page.evaluate(()=>{if(guided)tourDrop();shut();run=null;stage=null;go('hub');[C.tier,C.step]=STAGEAT[2];C.champs=[];joinTeam(clubOf(`${homeLand()}:1`));C.intro=Object.fromEntries([...Object.keys(LOCKS),...pieces().map(p=>p.id),'_p'].map(k=>[k,1]));teamLand=null;teamsDlg(1)});
  await page.waitForTimeout(200);await page.click('#dlg [data-leave]');await page.waitForTimeout(150);
  check(/go back to your local club/.test(await page.textContent('#dlg')),'leaving is explained first',await page.textContent('#dlg'));
  await page.click('#dlg #yes');await page.waitForTimeout(200);
  check(await page.evaluate(()=>C.team==='home'&&C.squad.length>0&&!document.querySelector('#dlg [data-leave]')),'and takes you back to your local club');
  check(!errors.length,'rest and leave: no errors',errors.slice(0,3).join(' | '));await context.close()}
 // bulk buying and the planner "disappeared": both waited for season 3, and 2.0 put everyone back at season 1
 {const [,save]=fixtures().find(([n])=>n==='late-game'),{context,page,errors}=await device(browser,{save,setup:signedIn});
  await page.click('#tband [data-a=cont]').catch(()=>{});await page.waitForTimeout(400);
  // the planner had the same gate
  const plan=await page.evaluate(()=>{if(guided)tourDrop();shut();C.season=1;C.day=1;C.auto=false;C.tut={on:0,hub:1,range:1,ref:1,six:1,first:1};C.trait||='hands';C.story||='t3';C.home||='indoor';C.picked=C.season;C.news='';C.brk=false;C.intro=Object.fromEntries([...Object.keys(LOCKS),...pieces().map(p=>p.id),'_p'].map(k=>[k,1]));shut();go('hub');hub();shut();
   const b=$('hpilot');b?.click();const q={button:!!b,title:$('dt')?.textContent};shut();return q});
  check(plan.button&&plan.title==='Planner','the planner is there from the first season',JSON.stringify(plan));
  const shop=await page.evaluate(()=>{C.season=1;for(const k in C.gear)C.gear[k]=0;C.money=20000;go('hub');kit();
   const b=$('bulk'),first=b?.textContent,had=C.money,owned=()=>Object.values(C.gear).reduce((a,v)=>a+v,0);b?.click();
   const after={first,spent:had-C.money,owned:owned()};C.money=0;shut();kit();const none=$('dlg').querySelector('.bulk');return {...after,none:none?.textContent,off:none?.querySelector('button').disabled}});
  check(/^Buy \d+ upgrades? for \$/.test(shop.first||'')&&shop.spent>0&&shop.owned>0,'bulk buying is in the shop from the first season',JSON.stringify(shop));
  check(shop.off===true&&/Nothing fits yet/.test(shop.none),'and says why when there is nothing to buy',JSON.stringify(shop));
  check(!errors.length,'bulk buying: no errors',errors.slice(0,3).join(' | '));await context.close()}
 // Team > Upgrades did nothing, and the Team button then stuck: the hint for the next upgrade broke when only a last one was left
 {const [,save]=fixtures().find(([n])=>n==='late-game'),{context,page,errors}=await device(browser,{save,setup:signedIn});
  await page.click('#tband [data-a=cont]').catch(()=>{});await page.waitForTimeout(400);
  const up=await page.evaluate(()=>{if(guided)tourDrop();shut();[C.tier,C.step]=STAGEAT[5];joinTeam(clubOf(`${homeLand()}:1`));C.scene=3;C.teamTitles={...C.teamTitles,national:1,continental:1};C.intro=Object.fromEntries([...Object.keys(LOCKS),...pieces().map(p=>p.id),'_p'].map(k=>[k,1]));
   const t=C.tup[C.team]={};for(const u of TUP)if(!u.final)t[u.id]=1;C.chem=100;go('hub');try{teamsDlg(2)}catch(e){return {bad:e.message}}const said=$('dlg').textContent;shut();hub();try{teamsDlg()}catch(e){return {bad:e.message}}shut();return {said}});
  check(!up.bad&&!/undefined/.test(up.said),'the upgrades tab opens with only the last upgrades still out of sight',JSON.stringify(up).slice(0,300));
  check(!errors.length,'team upgrades: no errors',errors.slice(0,3).join(' | '));await context.close()}
 await browser.close();finish('player reports')})();
