// How a shot is scored: whole rings, then one, two and three places as a career goes on, 11 for the pinpoint,
// deep for everyone in multiplayer, and level cards split on inner tens in
// whole rings and on countback above that
const fs=require('fs');
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
// holds at the bottom of a breath, squeezes between beats and wobbles a little, like a steady shooter
const BOT=()=>{window.shootAll=(hand=.012)=>{let g=0,nx=0,ny=0;
 while(scr==='play'&&run&&!paused&&g++<400000){
  if(rowOf(stage,stage.d)){const r=rowOf(stage,stage.d);run.w=clamp(-run.off.x,-60,60);run.e=clamp((stage.air?0:r[1])-run.off.y,stage.air?-40:0,80)}
  const sp=spanOf();if(g%20===0){nx=gauss()*hand;ny=gauss()*hand}
  inp.mx=(-run.npa.x+run.tgt.x+nx)/sp[0];inp.my=(run.npa.y-run.tgt.y+ny)/sp[1];
  if(!run.held&&!run.bolt&&!run.bullet&&!run.locked&&run.b<.06&&run.p>.7&&run.go<=0)setHold(true);
  inp.fire=run.held&&run.heldFor>.45&&!run.bolt&&!run.bullet&&!run.locked&&run.armed&&(run.pull>0||(run.ph>.12&&run.ph<.45));
  if(run.held&&run.heldFor>run.window){setHold(false);inp.fire=false}
  step(1/60)}}};
const places=t=>(String(t).split('.')[1]||'').length;
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']}),saves=Object.fromEntries(fixtures());
 const {page,errors}=await device(browser,{save:saves['before-scoring-levels-b8c58cf'],setup:signedIn});
 await page.evaluate(BOT);
 const run_=(f,a)=>page.evaluate(f,a);

 // the old save keeps its best shot and titles
 check(await run_(()=>C.champ===6&&C.high===10.9&&C.name==='Vera Lind'),'a save from before the levels loads as it was');

 // what a shot is worth, by how far out it landed
 const table=[[0,0,11],[0,3,11],[.044,3,11],[.045,3,10.999],[.05,0,10],[.05,1,10.9],[.05,2,10.99],[.1,3,10.9],[.5,0,10],[.5,3,10.5],
  [1.2,0,9],[1.25,2,9.75],[9.5,1,1.5],[10,1,1],[10.01,3,0]];
 for(const [ring,dp,want] of table){const got=await run_(([r,d])=>ringValue(r,d),[ring,dp]);check(got===want,`ring ${ring} to ${dp} places is ${want}`,got)}
 const steps=await run_(()=>{let last=12,bad=0,seen=new Set();for(let r=0;r<=.2;r+=.00001){const v=ringValue(r,3);if(v>last)bad++;last=v;seen.add(v)}return {bad,top:seen.has(10.999),n:seen.size}});
 check(!steps.bad&&steps.top,'scores only fall as the shot lands further out, and 10.999 can be shot',JSON.stringify(steps));

 // the level follows the stage, and five world titles open deep
 const lv=await run_(()=>{const keep=[C.tier,C.step,C.champ];const out=[];for(const [t,s] of [[0,0],[0,1],[1,0],[2,0],[2,1],[3,0]])for(const w of [0,4,5]){C.tier=t;C.step=s;C.champ=w;out.push(scoreDp())}
  [C.tier,C.step,C.champ]=keep;return out});
 check(JSON.stringify(lv)===JSON.stringify([0,0,3, 0,0,3, 1,1,3, 1,1,3, 2,2,3, 2,2,3]),'two stages a level, deep after five titles',JSON.stringify(lv));
 check(await run_(()=>{C.champ=0;C.tier=0;C.step=0;const a=scoreDp();C.versus='kit';const b=scoreDp();delete C.versus;C.champ=6;C.tier=3;return a===0&&b===3}),'multiplayer is deep for everyone');

 // opponents shoot on the same card
 const opp=await run_(()=>[0,1,2,3].map(dp=>{const c=oppCard(20000,()=>10.4,dp),top=[10,10.9,10.99,10.999][dp];
  return {dp,eleven:c.q.filter(v=>v===11).length,bad:c.q.filter(v=>v!==11&&(v>top||Math.abs(v*10**dp-Math.round(v*10**dp))>1e-6)).length,
   atTop:c.q.filter(v=>v===top).length,mean:c.v/20000,under:c.q.every((v,i)=>v<=c.xq[i]+1e-9)}}));
 for(const o of opp){check(!o.bad&&o.under,`opponents to ${o.dp} places stay on the card`,JSON.stringify(o));
  check(o.eleven>40&&o.eleven<300,'an 11 is rare but real for a strong opponent',o.eleven);
  if(o.dp>1)check(o.atTop<600,'no pile-up on the top score',o.atTop)}
 check(opp[0].mean<opp[1].mean&&opp[1].mean-opp[0].mean<.7&&opp[3].mean-opp[1].mean<.08,'whole rings lose about half a ring; the finer levels hardly differ',opp.map(o=>o.mean.toFixed(3)).join(' '));

 // level cards: inner tens first in whole rings, written 97-5; countback after that, and on its own above
 const level=()=>run_(()=>order([{n:'a',v:97,x:101.1,ins:5},{n:'me',v:97,x:100.2,ins:7,me:1},{n:'b',v:97,x:101.4,ins:5}]).map(q=>q.n).join());
 await run_(()=>{C.champ=0;C.tier=0;C.step=0});
 check(await level()==='me,b,a','in whole rings more inner tens goes ahead, then what was shot underneath',await level());
 check(await run_(()=>fmt(97,5)==='97-5'&&fmt(97)==='97'&&forPlacing(97,0,1)>forPlacing(97,108,0)&&forPlacing(98,0,0)>forPlacing(97,0,10)),'a whole-ring card is written with its inners, which never outweigh a ring');
 check(await run_(()=>{const c=oppCard(4000,()=>10.2,0);return c.ins===c.xq.filter(v=>v>=10.2).length&&c.ins>1500&&c.ins<3000&&together([c,c]).ins===2*c.ins}),'inner tens are the shots of 10.2 and better');
 await run_(()=>{C.tier=1});
 check(await level()==='b,a,me'&&await run_(()=>fmt(97.4,5)==='97.4'),'finer cards go on countback alone',await level());
 const duel=(ins,exact)=>run_(([i,x])=>{shut();Object.assign(C,{tier:0,step:0,champ:0,cls:'ar10'});M={ev:{},duel:{o:{v:45,x:47.5,ins:2},name:'Rin',cls:'ar10',stake:0,mate:true,was:{cls:'ar10',hard:C.hard,extreme:C.extreme}}};endDuel(45,x,i);const t=$('dlg').textContent;M=null;return t},[ins,exact]);
 let said=await duel(3,47);check(/You won the 1v1/.test(said)&&said.includes('45-3')&&said.includes('45-2'),'more inners wins a level 1v1',said.slice(0,120));
 said=await duel(1,48);check(/You lost the 1v1/.test(said),'fewer inners loses it',said.slice(0,120));

 // a match at each level, shot through to the result
 for(const [tier,step,champ,dp] of [[0,0,0,0],[1,0,0,1],[2,1,0,2],[3,0,6,3]]){
  await run_(([t,s,w])=>{shut();hub();shut();Object.assign(C,{tier:t,step:s,champ:w,cls:'ar10',picked:C.season,money:99999,fresh:100,conf:60,ail:null,sabWeek:undefined});C.tut={...C.tut,on:0};
   const L=Object.values(tier().ev).filter(e=>e.prize),ev=L.find(e=>!e.final)||L[0];enter({...ev,kind:'open',day:C.day,fee:0,done:undefined})},[tier,step,champ]);
  // now and then something happens on the way in (a rival at your bag): answer it and carry on to the briefing
  for(let i=0;i<6&&!/scoring, in/.test(await page.textContent('#dlg'));i++){await run_(()=>{const b=$('dlg').querySelector('button:not([disabled])');b&&b.click()});await page.waitForTimeout(60)}
  const brief=await page.textContent('#dlg');
  check(brief.includes(['Base scoring, in whole rings','Integer scoring, in tenths','Decimal scoring, in hundredths','Deep scoring, in thousandths'][dp]),`the briefing names level ${dp}`,brief.slice(0,300));
  await run_(()=>{const b=$('go');if(b)b.click()});
  // moments before a match, if any, then the line
  for(let i=0;i<12&&await run_(()=>scr!=='play');i++){await run_(()=>{const b=$('dlg').querySelector('button:not([disabled])');b&&b.click()});await page.waitForTimeout(60)}
  check(await run_(()=>scr==='play'),`on the line at level ${dp}`,await page.textContent('#dlg'));
  await run_(()=>shootAll());await page.waitForTimeout(400);
  const card=await run_(()=>(run?.shots||[]).filter(s=>s.landed&&!s.sighter).map(s=>({s:s.score,x:s.exact,dp:s.dp}))),strip=await run_(()=>[...document.querySelectorAll('#strip li')].map(e=>e.textContent).filter(Boolean));
  // a final, where the match has one: walk out and shoot until you're home
  if(/in the final/.test(await page.textContent('#dlg'))){await run_(()=>$('go').click());
   const fin=await run_(()=>{let g=0;shootAll();return {places:[...document.querySelectorAll('#board li span:last-child')].map(e=>e.textContent),x:(M?.fin||[]).every(q=>q.x>=q.v-1e-9)}});
   check(fin.places.length&&fin.x,'the final keeps what was really shot',JSON.stringify(fin).slice(0,200));await page.waitForTimeout(400)}
  const got=await run_(()=>({a:C.log.at(-1)?.a,title:$('dlg').textContent.slice(0,200),big:$('dlg').querySelector('.big')?.textContent||''}));
  check(card.length&&card.every(q=>q.dp===dp&&q.x>=q.s&&q.x-q.s<1.001),`every shot scored at level ${dp}`,JSON.stringify(card.slice(0,3)));
  check(strip.length&&strip.every(t=>places(t)===dp),`the strip shows ${dp} places`,strip.join(' '));
  const total=card.reduce((a,q)=>a+q.s,0);
  if(!dp){const ins=card.filter(q=>q.x>=10.2).length,line=await run_(()=>document.querySelector('#strip .tot b')?.textContent);
   check(line===`${total}-${ins}`&&(await page.textContent('#dlg')).includes(`${total}-${ins}`),'the strip and the result give the card with its inners',`${line} want ${total}-${ins}`)}
  check(Math.abs(got.a*card.length-total)<1e-6,'the log holds what the card said',`${got.a} ${total}`);
  check(places(got.big)===dp||/\d/.test(got.title),`the result shows the level`,got.big+' | '+got.title)}

 // each step up in a region's level, counted from level 1: the purse, the fare and every shot the field takes
 const by=await run_(()=>{shut();hub();shut();Object.assign(C,{cls:'ar10',tier:2,step:0,champ:0,scene:0,money:99999});
  return [1,2,3,4,5].map(l=>{const a=awayEvent(places().find(p=>p.lv===l&&p.reg!==C.reg)),v=REGIONS[C.reg].subs[C.sub],was=v.lv;v.lv=l;const t=evOf(3);v.lv=was;
   const field=e=>oppAvg(simulate(e.avg,e).a);
   // biathlon: the average of a lot of races, at this level
   C.cls='bia';let time=0;for(let i=0;i<4000;i++)time+=simulate(a.avg,a).v;C.cls='ar10';
   return {ovr:fieldOvr(a),tovr:fieldOvr(t),time:time/4000,prize:a.prize[0],fee:a.fee,field:field(a),days:a.len+2*a.trip,tour:t.prize[0],tfield:field(t),mate:simulate(9,a,1).a-simulate(9,{...a,edge:0},1).a}})});
 const near=(v,want,by_)=>Math.abs(v-want)<=by_;
 check(by.every((q,i)=>near(q.prize/by[0].prize,1+.15*i,.01)&&near(q.tour/by[0].tour,1+.15*i,.02)),'each level pays 15% more, away and on the tour',JSON.stringify(by.map(q=>[q.prize,q.tour])));
 check(by.every((q,i)=>near(q.fee/by[0].fee,1+.25*i,.01)),'and costs 25% more to get to',JSON.stringify(by.map(q=>q.fee)));
 check(by.every((q,i)=>near(q.field-by[0].field,.05*i,1e-6)&&near(q.tfield-by[0].tfield,.05*i,1e-6)),'and the field takes 0.05 more on every shot',JSON.stringify(by.map(q=>[q.field,q.tfield])));
 check(by.every((q,i)=>near(q.ovr,by[0].ovr*(1+.05*i),.5)&&near(q.tovr,q.ovr,0)),'its Overall is 5% higher a level',JSON.stringify(by.map(q=>[q.ovr,q.tovr])));
 check(by.every((q,i)=>near(q.time/by[0].time,1-.01*i,.005)),'and a biathlon field is 1% quicker a level',JSON.stringify(by.map(q=>Math.round(q.time))));
 check(by.map(q=>q.days).join()==='4,4,4,5,5'&&by.every(q=>q.mate===0),'days away are as they were, and teammates get no lift from where you are',JSON.stringify(by.map(q=>[q.days,q.mate])));

 // the mountain keeps tenths, and a perfect shot is said so
 const mt=await run_(()=>{shut();C.champ=6;cbCareer=false;const st=STAGES.find(s=>!s.steel);stage=st;return shotDp()});
 check(mt===1,'the mountain keeps tenths',mt);
 check(errors.length===0,'no errors',errors.join(' | '));
 await browser.close();finish('scoring')})();
