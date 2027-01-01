// Simming a season: a training plan, then the whole calendar run for you. Matches are shot as the rig shoots them
// and count toward mastery, and four fifths of what was won and learned is kept. Older careers take it too.
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});
 const saves=Object.fromEntries(fixtures());
 const open=async(save,size={})=>{const d=await device(browser,{save,setup:signedIn,...size});
  await d.page.click('#tband [data-a=cont]').catch(()=>{});await d.page.waitForTimeout(400);return d};
 // the start of a season in the adult game, with the tutorial behind you
 // no title challenge turns up by chance (one would rightly pause the sim): the pause is tested on its own below
 const toStart=(page,stage)=>page.evaluate(stage=>{if(guided)tourDrop();shut();challengeTick=()=>'';C.off=null;C.jr=null;C.kid=null;C.dd=null;C.trait||='hands';C.story||='t3';C.reg??=2;C.sub??=1;[C.tier,C.step]=STAGEAT[stage];
  C.brk=false;C.money=20000;C.season=Math.max(C.season,5);C.picked=C.season;C.fresh=100;C.cls='ar10';C.day=1;C.week=1;C.done={};C.challenge=null;C.offer=null;C.ail=null;C.belts=[];
  C.intro=Object.fromEntries([...Object.keys(LOCKS),...pieces().map(p=>p.id),'_p'].map(k=>[k,1]));C.tut={on:0,hub:1,range:1,ref:1,six:1,first:1};
  if(!onTeam())joinTeam(clubOf('home'));C.cal=baseCal(C.season,worldSeed());saveC();hub()},stage);

 for(const [name,size] of [['before-double-duty-93ed94d',{}],['late-game',{width:375,height:740}],['very-old',{}],['year-off',{}]]){
  const {context,page,errors}=await open(saves[name],size);
  await toStart(page,2);await page.waitForTimeout(200);
  if(await page.locator('#dlg #go').count())await page.evaluate(()=>{shut()});
  check(await page.locator('#hsim').count()===1,`${name}: the home screen offers to sim the season`,await page.textContent('#htime'));
  await page.evaluate(()=>simDlg());await page.waitForTimeout(150);
  const text=await page.textContent('#dlg');
  check(await page.locator('#dlg [data-pf]').count()>8&&await page.locator('#dlg [data-pi]').count()===3&&await page.locator('#dlg [data-pr]').count()===4&&/80%/.test(text)&&!/undefined|NaN|\[object/.test(text),`${name}: you choose a training plan first`,text);
  const wide=await page.evaluate(()=>$('dlg').scrollWidth-$('dlg').clientWidth);check(wide<=1,`${name}: nothing spills sideways`,String(wide));
  await page.click('#dlg [data-pf=b]');await page.click('#dlg [data-pi="2"]');await page.click('#dlg [data-pr="60"]');
  check(await page.evaluate(()=>C.pilot.focus==='b'&&C.intensity===2&&C.pilot.rest===60),`${name}: the plan you pick is the plan it follows`);
  const before=await page.evaluate(()=>({season:C.season,b:C.stats.b,money:C.money,prize:C.life.prize,matches:C.life.matches,wins:JSON.stringify(C.wins),best:JSON.stringify(C.life.best),
   log:C.log.length}));
  await page.click('#dlg #srun');await page.waitForTimeout(500);
  const after=await page.evaluate(()=>({day:C.day,season:C.season,over:seasonOver(),left:C.cal.filter(e=>!optional(e)&&!(e.d in C.done)).length,b:C.stats.b,cap:statCap(),money:C.money,matches:C.life.matches,
   wins:JSON.stringify(C.wins),best:JSON.stringify(C.life.best),auto:C.log.filter(q=>q.s===C.season&&q.auto).length,events:C.cal.filter(e=>!optional(e)).length,dlg:$('dlg').textContent,rows:$('dlg').querySelectorAll('.log li').length,pilot:PILOT,M:M,
   bad:Object.entries({...C.stats,...C.skill}).filter(([,v])=>!(v>=0&&Number.isFinite(v))).map(([k])=>k)}));
  check(after.over&&after.day>100&&after.left===0&&after.season===before.season,`${name}: the whole season is run through`,JSON.stringify({day:after.day,left:after.left,over:after.over}));
  check(after.events>=4&&after.rows===after.events&&/Season simmed/.test(after.dlg)&&!/undefined|NaN|\[object/.test(after.dlg),`${name}: and every competition is reported`,after.dlg);
  check(after.matches>before.matches&&after.auto>0,`${name}: the matches were shot for you`,JSON.stringify([before.matches,after.matches,after.auto]));
  check(after.best!==before.best,`${name}: and they count toward mastery`,JSON.stringify([before.wins,after.wins,before.best,after.best]));
  check(after.b>=Math.min(before.b,after.cap-1)&&after.money>=0&&!after.bad.length&&after.pilot===null&&after.M===null,`${name}: training counted and the numbers are sound`,JSON.stringify([before.b,after.b,after.money,after.bad]));
  await page.click('#dlg #go');await page.waitForTimeout(600);
  check(await page.evaluate(n=>C.season===n+1&&C.brk,before.season),`${name}: then the season ends as usual`);
  check(!errors.length,`${name}: no errors`,errors.join(' | '));await context.close()}

 // the cut, the form and the stops, measured
 {const {context,page,errors}=await open(saves['before-double-duty-93ed94d']);
  await toStart(page,2);await page.evaluate(()=>shut());
  // four fifths: the same season run from the same start with the cut on and off
  const cut=await page.evaluate(()=>{const start=JSON.stringify(C),keep=()=>{let s=1;Math.random=()=>(s=(s*16807)%2147483647)/2147483647},real=Math.random,
    run=half=>{C=tidy(JSON.parse(start));for(const k in C.stats)C.stats[k]=40;for(const k in C.skill)C.skill[k]=20;keep();C.pilot.focus='b';C.money=20000;
     const b=C.stats.b,p=C.life.prize;simSeason();shut();return {gain:C.stats.b-b,prize:C.life.prize-p}};
   const a=run();Math.random=real;C=tidy(JSON.parse(start));return a});
  check(cut.gain>0,'a season of drills raises what you aimed it at',JSON.stringify(cut));
  // the sim shoots as the rig does, only the winnings are cut; and both swing about as much as your own results do
  const form=await page.evaluate(()=>{const byHand=L=>C.log=L.map(a=>({s:C.season,e:'',p:3,a,auto:0,cls:C.cls,tp:0}));
   const start=JSON.stringify(C),ev=evAt(C.cal.find(e=>e.k===3)),sa={v:9.4},N=600,
    steady=[9.4,9.42,9.4,9.43,9.41,9.4,9.42],wild=[9.0,9.7,9.1,9.8,9.0,9.6,9.2],out={};
   for(const [name,recent,sim] of [['rig',steady,false],['sim',steady,true],['wild',wild,false]]){const got=[];
    for(let i=0;i<N;i++){C=tidy(JSON.parse(start));C.fresh=100;byHand(recent);
     const had=finishEvent;finishEvent=()=>{got.push(M.avg);M=null};rigShoot(ev,sa,sim);finishEvent=had}
    const m=got.reduce((a,v)=>a+v,0)/N;out[name]={mean:m,sd:Math.sqrt(got.reduce((a,v)=>a+(v-m)**2,0)/N)}}
   C=tidy(JSON.parse(start));
   byHand(steady);out.own=ownSwing();byHand(wild);out.ownWild=ownSwing();byHand([9.4]);out.ownNew=ownSwing();
   byHand([8.9,8.92,8.91,8.9,9.36,9.38,9.37,9.39]);out.ownFiner=ownSwing(); // cards starting to count in tenths
   byHand(steady);C.log.push(...wild.map(a=>({s:C.season,e:'',p:3,a,auto:1,cls:C.cls,tp:0})));out.ownMixed=ownSwing(); // shots the machine took don't feed its own swing
   C=tidy(JSON.parse(start));return out});
  check(Math.abs(form.sim.mean-form.rig.mean)<.03,'a simmed match is shot as well as a rig match',JSON.stringify(form));
  check(form.rig.sd<.06&&form.sim.sd<.06&&form.wild.sd>form.rig.sd*2&&form.wild.sd<.19,'and swings with your own results: steady stays steady',JSON.stringify(form));
  check(form.own===.03&&form.ownWild===.15&&form.ownNew===.08&&form.ownFiner===.03&&form.ownMixed===.03,'your swing is measured within limits, and finer cards don’t read as swing',JSON.stringify(form));
  // a ski race swings by a share of its own clock
  const race=await page.evaluate(()=>{const byHand=()=>C.log=[100,101,100,101,100,101].map(a=>({s:C.season,e:'',p:3,a,auto:0,cls:'bia',tp:0}));
   const start=JSON.stringify(C);C.cls='bia';const ev=evAt(C.cal.find(e=>e.k===3)),sa={v:100},got=[];byHand();const own=ownSwing();
   for(let i=0;i<200;i++){C=tidy(JSON.parse(start));C.cls='bia';C.fresh=100;byHand();const had=finishEvent;finishEvent=()=>{got.push(M.avg);M=null};rigShoot(ev,sa);finishEvent=had}
   C=tidy(JSON.parse(start));const m=got.reduce((a,v)=>a+v,0)/got.length;return {own,mean:m,sd:Math.sqrt(got.reduce((a,v)=>a+(v-m)**2,0)/got.length)}});
  check(race.own>.009&&race.own<.012&&Math.abs(race.mean-99.5)<.5&&race.sd<1.6,'a ski race swings by your own share of the clock',JSON.stringify(race));
  // a win is a win, and old form doesn't hold back a career that's simmed
  const keeps=await page.evaluate(()=>{const start=JSON.stringify(C),ev=evAt(C.cal.find(e=>e.k===3)),id=C.cls,line=a=>({s:C.season-1,e:'',p:3,a,auto:0,cls:id,tp:0}),out={};
   C.wins[id]=0;C.fresh=100;const real=setup;setup=e=>{const m=real(e);m.field.forEach(o=>o.v=0);return m}; // a field that can't beat anyone
   rigShoot({...ev,final:false},{v:9},true);setup=real;out.wins=C.wins[id];C=tidy(JSON.parse(start));
   C.log=[line(5),line(5.2)];out.stale=simForm(ev).v;C.log=[line(10.6)];out.strong=simForm(ev).v;
   C.log=[{...line(5),s:C.season}];out.fresh=simForm(ev).v;C=tidy(JSON.parse(start));return out});
  check(keeps.wins===1,'a simmed win is a mastery win',JSON.stringify(keeps));
  check(keeps.stale>6&&keeps.strong>=10.6&&keeps.fresh===5,'last season’s weak form gives way to what you’ve since trained; this season’s own stands',JSON.stringify(keeps));
  // a challenge that arrives part way stops the sim; one already waiting doesn't
  await page.evaluate(()=>{hub();shut();C.day=1;C.week=1;C.done={};C.cal=baseCal(C.season,worldSeed());window._tick=challengeTick;challengeTick=()=>{if(!C.challenge&&C.week===4){C.belts=[{id:'regional',cls:'ar10',def:0,since:1,club:''}];C.challenge={id:'regional',from:'Away',n:'A. Rival',left:3}}return ''};simSeason()});
  await page.waitForTimeout(300);
  const stop=await page.evaluate(()=>({text:$('dlg').textContent,day:C.day}));
  check(/Sim paused/.test(stop.text)&&stop.day<100,'a new title challenge pauses it',JSON.stringify(stop));
  await page.click('#dlg #go');await page.waitForTimeout(300);
  const on=await page.evaluate(()=>{challengeTick=window._tick;shut();hub();shut();simDlg();return $('dlg').textContent});
  check(/title challenge[^.]*waiting/.test(on),'and simming on warns you about it',on);
  await page.click('#dlg #srun');await page.waitForTimeout(500);
  check(await page.evaluate(()=>seasonOver()),'the rest of the season then runs through');
  // no money for a fee: that competition goes by without you
  const poor=await page.evaluate(()=>{shut();C.day=1;C.week=1;C.done={};C.brk=false;C.challenge=null;C.cal=baseCal(C.season,worldSeed());const ev=evAt(C.cal.find(e=>e.k===3));C.money=0;const r=simMatch({...ev,fee:9999});return {r,done:C.done[ev.day],money:C.money}});
  check(poor.r.missed&&poor.done===0&&poor.money>=0,'a fee you can’t pay means sitting it out',JSON.stringify(poor));
  // not for juniors, a year off, Double Duty, or with the tutorial still going
  const shutOut=await page.evaluate(()=>[['jr',{}],['off',{}],['dd',{}],['brk',true]].map(([k,v])=>{const was=C[k];C[k]=v;const no=!simOpen();C[k]=was;return no}).concat((C.tut.on=1,!simOpen())));
  check(shutOut.every(Boolean),'not offered to juniors, on a year off, in Double Duty, at the break or mid-tutorial',JSON.stringify(shutOut));
  check(!errors.length,'no errors',errors.join(' | '));await context.close()}
 await browser.close();finish('season sim')})();
