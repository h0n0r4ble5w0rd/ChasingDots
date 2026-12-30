// Hands-on practice. A lesson is a short list of steps on a real range, and each one waits until you've done it.
// Nothing here costs days, money or freshness, and every lesson can be left.
// A step has: title, text(), light (a control to pulse), start(), tick(dt) giving 0 to 1, and shot(s) giving
// true when that shot finishes the step, or a line saying what went wrong.

const lesPress=(touch,keys)=>isTouch()?touch:keys;
// fills while a thing is being done, and drains slowly when it isn't
const lesFill=(ok,secs,dt)=>{const s=run.ls;s.t=clamp(s.t+(ok?dt:-dt*.5),0,secs);return s.t/secs};
const lesOff=()=>Math.hypot(run.view.x-run.tgt.x,run.view.y-run.tgt.y);
const lesSteady=()=>run.held&&run.b<=.2&&run.heldFor<=run.window;
const lesMoved=()=>{const s=run.ls;if(!s.from)s.from=[inp.mx,inp.my];if(Math.hypot(inp.mx-s.from[0],inp.my-s.from[1])>.06)s.moved=true;return s.moved};
// start the sights well off the middle, so that getting there is something you do
const lesPushOff=()=>{inp.mx=.65;inp.my=.5;const sp=spanOf();run.aim.x=inp.mx*sp[0];run.aim.y=-inp.my*sp[1]};
const lesScore=s=>s.miss?'Too slow. Start your squeeze as you settle':s.score?true:'Off the card. Settle, then go again';
const LES_WHY={'on a heartbeat':'It broke on a heartbeat','on a racing heart':'It broke on a racing heart','while breathing':'You were still breathing','held too long':'You held too long','off the breathing pause':'There was still air in your lungs'};
const lesHold={title:'Hold your breath',light:'thold',
 text:()=>`The sight sinks as you breathe in. When the air is out, ${lesPress('tap Hold breath','hold F or the right mouse button')}. Stay steady for two seconds, then ${lesPress('tap again to let go','let go')}.`,
 tick(dt){const s=run.ls;if(s.full)return run.held?.9:1;
  const p=lesFill(lesSteady(),2,dt);if(p>=1){s.full=true;say('Good. Now let the breath go',3)}
  else if(run.held&&run.b>.2){if(!s.warned){s.warned=true;say('There’s still air in. Let go, breathe out, then hold',4)}}else s.warned=false;
  return p*.9}};

/* ---------- The first lesson: one whole shot ---------- */
const SHOT_LESSON={title:'That’s a shot',after:'Aim, breathe out and hold, then squeeze between heartbeats. Pause at any time for a reminder of the controls.',steps:[
 {title:'Aim',start:lesPushOff,
  text:()=>`${lesPress('Drag on the round view','Move the mouse over the round view')} until your front sight sits on the red middle, and keep it there.`,
  tick:dt=>lesFill(lesMoved()&&lesOff()<half()*.55,1.5,dt)},
 lesHold,
 {title:'Squeeze the trigger',light:'tfire',
  text:()=>`${lesPress('Press Squeeze and keep it pressed','Hold Space or the left mouse button')} until the shot breaks. Letting go early starts it over.`,
  tick:()=>run.pull*.95,shot:()=>true},
 {title:'Shoot between heartbeats',light:'meters',start(){stage.pulsed=1},
  text:()=>'Now the whole shot. The dot below the round view turns red on each heartbeat. Breathe out, hold, then start your squeeze just after a beat.',
  tick:()=>run.pull*.95,
  shot:s=>s.clean&&s.score>0?true:s.clean?'Clean, but off the plate. Settle on the red first':`${LES_WHY[s.timing]||'Not quite'}. Go again`}]};

/* ---------- One lesson for each kind of discipline ---------- */
// what each one asks of you that the back yard never did. Called with C.cls already set to it
function discLesson(id){
 const c=CLASSES[id],base={...A10,venue:venueFor(),ring:ringNow(),name:'Practice'},outdoors={...base,venue:undefined,sights:undefined,air:0,click:.1,field:7,span:[5,4.2],d:c.d,rs:c.rs,pal:'noon',...(c.stance!=null&&{stance:()=>STANCE[c.stance],sway:()=>p3Sway(c.stance)})};
 const squeeze={tick:()=>run.pull*.95};
 if(c.kind==='pos')return {st:base,steps:P3ORDER.map(p=>({title:P3NAME[p],...squeeze,start(){stage.stance=()=>STANCE[p];stage.sway=()=>p3Sway(p)},
   text:()=>['Prone is the steadiest of the three. This is where you bank points. Take a shot.','First comes kneeling: steadier than standing. Aim, breathe out, hold and take a shot.','Standing moves the most and decides a match. Wait for the sight to pass the middle, then take a shot.'][p],shot:lesScore}))};
 if(c.kind==='clock')return {st:{...base,per:c.per[0]},steps:[{title:'Beat the clock',...squeeze,light:'tfire',start(){run.per=perOf(run.shots.length)},
   text:()=>`Every record shot has ${c.per[0]} seconds, counting down at the top. Start your squeeze as you settle, without waiting for the perfect picture.`,shot:lesScore},
  {title:'And again',...squeeze,text:()=>'The clock starts over after each shot. Put one more on the card before it runs out.',shot:lesScore}]};
 if(c.kind==='run')return {st:{...base,mover:{a:1.8,v:.55}},steps:[
  {title:'Swing with it',start(){run.ls.from=null},text:()=>`The card runs across the lane and back. ${lesPress('Drag','Move the mouse')} to keep your sight on it for a moment.`,
   tick:dt=>lesFill(lesMoved()&&lesOff()<half()*.9,1.5,dt)},
  {title:'Squeeze on the move',light:'tfire',...squeeze,text:()=>'Keep swinging while you squeeze. Stop to aim and the target leaves you behind.',shot:lesScore}]};
 if(c.kind==='bia'){
  const down=()=>run.plates.filter(q=>q.down).length;
  return {st:{...base,venue:c.foot?'meadow':'snow',pal:c.foot?'noon':'winter',air:0,field:7,tins:'disc',unit:'round',disc:1,at:BIA_AT,span:[6,4],sway:()=>.45},steps:[
   {title:'Prone targets',light:'tfire',text:()=>'A range visit is five targets. Get down, aim at a black disc and squeeze. Knock down any three.',tick:()=>down()/3},
   {title:'Now standing',start(){stage.sway=()=>p3Sway(2)},text:()=>'You’ve stood up, and the sight moves far more. Knock down the last two. In a race every miss adds time.',tick:()=>(down()-3)/2}]}}
 if(c.kind==='field'){
  const near=(c.ranges||[30,35,40,45]).filter(d=>FIELD[d][1]>0),f=fieldStage(0,near),up=()=>rowOf(stage,stage.d)[1];
  return {st:{...outdoors,...f,wind:[0,0,0]},steps:[
   {title:'Read the distance',light:'dials',text:()=>`This target is ${stage.d} m away. Find it on the range card: ${up()} clicks up. Press Elevation + (or the up arrow) until it reads ${up()} up.`,
    tick:()=>run.e===up()?1:clamp(run.e/up(),0,.95)},
   {title:'Take the shot',...squeeze,text:()=>'The sights are set for this range. Aim at the middle and take the shot.',shot:lesScore},
   {title:'A new distance',light:'dials',...squeeze,text:()=>'Each target is somewhere else. Read the new distance at the top, dial its clicks from the card, then hit it.',
    shot:s=>!s.score?'Off the card. Check the clicks, then go again':s.dy?'Wrong clicks for this distance. Check the card, then go again':true}]}}
 if(c.kind==='out'){
  const card=rowOf({...outdoors,table:null},c.d),up=card[1],speed=clamp(Math.ceil(4/card[2]),2,5);
  // the clicks that cancel the wind, as a signed number: left is below zero
  const need=()=>{const v=run.wind.base*rowOf(stage,stage.d)[2]*(F.wind??1);return -Math.sign(v)*Math.round(Math.abs(v))};
  const way=n=>`${Math.abs(n)} ${n<0?'left':'right'}`;
  return {st:{...outdoors,wind:[speed,speed,0]},steps:[
   up&&{title:'Dial the distance',light:'dials',text:()=>`The range card says ${c.d} m needs ${up} clicks up. Hold Elevation + (or the up arrow) until it reads ${up} up.`,
    tick:()=>run.e===up?1:clamp(run.e/up,0,.95)},
   {title:'Dial for the wind',light:'dials',text:()=>`The wind is ${speed} m/s from the ${run.wind.base>0?'left':'right'}. The card gives the drift for each m/s. Press the Windage arrows (or left and right) until it reads ${way(need())}.`,
    tick:()=>run.w===need()?1:0},
   {title:'Take the shot',...squeeze,text:()=>'Both dials are set. Aim at the middle and take the shot.',shot:lesScore}].filter(Boolean)}}
 return {st:base,steps:[{title:'One good shot',...squeeze,light:'tfire',text:()=>'The match target is far smaller than a paper plate. Aim, breathe out, hold, and squeeze between heartbeats. Score 7.0 or better.',
   shot:s=>exactOf(s)>=7?true:`${s.score?s.score.toFixed(s.dp??1):'Off the card'}. Settle, then go again`}]}}

/* ---------- Running a lesson on the range ---------- */
// back is called once, when the lesson is finished or left, with the screen it began on showing again
function practice(lesson,st,feel_,back){
 const was=scr,was_mood=mood;shut();
 const stage_={...st,n:99,free:1,sight:0,time:0,coach:false,lesson:{...lesson,back,was,mood:was_mood},quit:()=>lessonOver(false),quitText:'Leave the practice',done:()=>lessonOver(true)};
 stage_.opt={F:feel_};begin(stage_,stage_.opt);shut()}
const shotPractice=(go_,back)=>practice({...SHOT_LESSON,go:go_},{...DRILL.b.kid,name:'Practice'},F_KID,back);
function discPractice(id,back,go_='Back'){
 const was=C.cls;let L,feel_;C.cls=id;
 try{L=discLesson(id);feel_=classFeel()}finally{C.cls=was}
 practice({title:'Practice done',go:go_,cls:id,after:`That’s how ${CLASSES[id].name} shoots. Matches add the pressure and the clock.`,steps:L.steps},L.st,feel_,back)}

/* ---------- The first match in a discipline: its practice comes first, and can be passed over ---------- */
// once a career has shot it, or been offered it, it isn't asked again. Skipping the whole tutorial turns these off too
const sawPractice=id=>{C.seen['l_'+id]=true;saveC()};
const newTo=id=>!!C.tut?.on&&!C.seen['l_'+id]&&!(C.life.tally[id]?.n>0||C.life.best[id]>0||C.log.some(q=>q.cls===id));
function firstMatch(id,then){
 if(!newTo(id))return then();
 openDlg(`<h2 id="dt">Your first ${CLASSES[id].name} match</h2><p>Walk through it on the practice range first. You do each step yourself, it costs nothing, and you can leave at any point.</p><div class="acts"><button class="go" id="go">Practice first</button><button class="alt" id="alt1">Skip to the match</button></div>`,'go');
 on('go',()=>{playSound('click');discPractice(id,()=>{sawPractice(id);then()},'Go to the match')});on('alt1',()=>{playSound('click');sawPractice(id);then()})}

const lessonLights=id=>{for(const q of ['thold','tfire','meters','dials'])$(q).classList.toggle('lit',q===id)};
// called as any stage begins, so an ordinary one clears the card away
function lessonStart(){
 const L=stage.lesson;$('lesson').hidden=!L;$('hud').classList.toggle('lesson',!!L);lessonLights();
 if(!L)return;
 run.ls={i:0,seen:0};run.npa={x:0,y:0};lessonStep()}
function lessonStep(){
 const s=run.ls;Object.assign(s,{t:0,fails:0,age:0,wait:0,stuck:false,full:false,warned:false,moved:false,from:null});
 stage.lesson.steps[s.i].start?.();lessonPaint()}
function lessonPaint(){
 const s=run.ls,list=stage.lesson.steps,S=list[s.i];
 $('lesson').classList.remove('done');
 $('lesson').innerHTML=`<div class="lhead"><h2><b>${s.i+1} of ${list.length}</b> ${S.title}</h2><button type="button" class="alt" id="lskip">Skip practice</button></div><p aria-live="polite">${S.text()}</p><i class="lbar" aria-hidden="true"><u></u></i>${s.stuck?'<button type="button" class="alt" id="lpass">Skip this step</button>':''}`;
 on('lskip',()=>{playSound('click');lessonOver(false)});on('lpass',()=>{playSound('click');lessonNext()});
 lessonLights(S.light);layout()}
function lessonNext(){const s=run.ls;if(++s.i>=stage.lesson.steps.length){lessonOver(true);return}lessonStep()}
function lessonTick(dt){
 const s=run.ls;if(!s||s.over)return;
 const landed=run.shots.filter(q=>q.landed);
 // a moment to see what just happened before the next step
 if(s.wait){s.seen=landed.length;if((s.wait-=dt)<=0){s.wait=0;lessonNext()}return}
 const S=stage.lesson.steps[s.i];let p=0,done=false;
 if(landed.length>s.seen){s.seen=landed.length;const r=S.shot?.(landed[landed.length-1]);if(r===true)done=true;else if(r){say(r,5);s.fails++}}
 if(!done&&S.tick){p=clamp(S.tick(dt),0,1);done=p>=1}
 $('lesson').querySelector('.lbar u').style.width=`${Math.round((done?1:p)*100)}%`;
 if(done){s.wait=S.shot?1.6:.8;$('lesson').classList.add('done');lessonLights();playSound('beep');return}
 // nobody gets stuck: after a while, or a few tries, the step can be passed over
 if(!s.stuck&&((s.age+=dt)>30||s.fails>=3)){s.stuck=true;lessonPaint()}}
function lessonOver(finished){
 const s=run?.ls,L=stage?.lesson;if(!L||!s||s.over)return;s.over=true;
 if(!finished){lessonLeave();return}
 if(L.cls)sawPractice(L.cls);
 openDlg(`<h2 id="dt">${L.title}</h2><p>${L.after}</p>${acts([['go',L.go]])}`,'go');on('go',lessonLeave)}
function lessonLeave(){
 const L=stage.lesson;$('lesson').hidden=true;$('hud').classList.remove('lesson');lessonLights();
 stage=null;run=null;shut();mood=L.mood;go(L.was);layout();L.back()}
