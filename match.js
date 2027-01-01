// Match day: every competition in every class, with the team result that rides along
let M=null;
const solo=ev=>ev.kind==='away'||!!C.dd; // the only matches you shoot for yourself
const pen=()=>[25,40,55][hardLv()],BIA_AT=[[-4.4,0],[-2.2,0],[0,0],[2.2,0],[4.4,0]];
// how often someone who averages a finds the pinpoint, matched to how often a real card from them would
const perfectOdds=a=>1-Math.exp(-(PERFECT**2)/(2*((11-a)/1.25)**2));
// one shot from someone who averages o.avg, to three places. onCard cuts it to what the level counts
const oppExact=o=>{if(Math.random()<perfectOdds(o.avg))return 11;const raw=o.avg+gauss()*((10.95-o.avg)*.52+.1);return onCard(clamp(raw>=10.9?10.9+Math.random()*.0999:raw,4,10.999),3)};
// a string of them: what goes on the card, and what was really shot, which countbacks go by
const oppCard=(n,avgAt,dp=scoreDp())=>{const xq=Array.from({length:n},(_,j)=>oppExact({avg:avgAt(j)})),q=xq.map(v=>onCard(v,dp));return {q,xq,v:r3(sum(q)),x:r3(sum(xq)),ins:insOf(xq)}};
// a card average, put back on the scale of what was shot. Whole rings lose about half a ring a shot
const fromCard=v=>v+(scoreDp()?0:.45);
const venueFor=()=>['hall','club','arena','world'][C.tier];
// what the place you're shooting at is called
const rangeFor=(land=homeLand())=>rangeName(land,isBia()?'race':isOut()?'open':venueFor());
const cls=()=>CLASSES[C.cls],isBia=()=>isRace(C.cls),isOut=()=>cls().kind==='out'||cls().kind==='field',isField=()=>cls().kind==='field';
const r1=v=>Math.round(v*10)/10,sum=L=>L.reduce((a,b)=>a+b,0),anyOf=L=>L[Math.floor(Math.random()*L.length)];
const raceTime=s=>`${Math.floor(s/60)}:${(s%60).toFixed(1).padStart(4,'0')}`;
const wholeCard=()=>!isBia()&&(M?.dp??scoreDp())===0;
const fmt=(v,ins)=>isBia()?raceTime(v):v.toFixed(M?.dp??scoreDp())+(wholeCard()&&ins!=null?`-${ins}`:'');
// level cards: whole rings go on inner tens, and after that (or in finer scoring) on countback, by what was shot
// underneath. Only then does it go your way
const countback=(a,b)=>(wholeCard()?(b.ins||0)-(a.ins||0):0)||(a.x!=null&&b.x!=null?b.x-a.x:0);
// for rounds that only take a number: the card, with the tiebreakers tucked far below it
const forPlacing=(v,x,ins)=>v+(wholeCard()?(ins||0)*1e-4:0)+(x||0)*1e-7;
const order=L=>L.sort((a,b)=>(isBia()?a.v-b.v:b.v-a.v||countback(a,b))||(a.me?-1:b.me?1:0));
// who is good is settled by the world seed. Some are on the rise over the seasons and some are fading
const skill=i=>{const r=seeded(worldSeed(),'sk',i),v=(r()-.5)*.44,arc=r();return v+(arc<.18?.014:arc>.84?-.012:0)*Math.min(12,(C.season||1)-1)};
const clubEdge=n=>(seeded(worldSeed(),'club',n)()-.5)*.4;
const tmAvg=k=>clamp(7.7+k/100*2.6+mateLift(C.chem)+.04*tu('trange')+.03*tu('bench')+.05*tu('dynasty'),7,10.6);
const shotsFor=ev=>isBia()?ev.bouts*5:C.cls==='p3'?Math.max(6,Math.round(ev.n/3)*3):ev.n;
/* ---------- A match grows with you, the way real ones do ---------- */
// by stage: how many sighters you're offered, and how many shots a final fires before anyone goes home.
// Shots for score are on the matches themselves, see LADDER: six at a village open, twenty at the top
const SIGHTBASE=[3,3,4,5,6,8],SIGHTMAX=10,FINALFROM=[2,2,4,4,6,6];
const sightBase=()=>SIGHTBASE[stageOf()],finalShots=()=>FINALFROM[stageOf()]+6;
/* Three positions, in the order real matches shoot them. Each list runs prone, kneeling, standing */
const P3ORDER=[1,0,2],P3NAME=['Prone','Kneeling','Standing'],posAt=(i,n)=>P3ORDER[clamp(Math.floor(i*3/n+1e-9),0,2)];
// how much of a near miss each position gives back or adds. Real totals run about 199 prone, 196 kneeling, 193 standing
const POSMISS=[.55,1,1.45],posAvg=(a,p)=>10.9-(10.9-a)*POSMISS[p];
// what else being lower does: how much the breath and the heart move the sights, and how much the arms carry
// jit is a wobble no amount of training takes out: none lying down, the most on your feet (mils)
const STANCE=[{breath:.55,pulse:.45,drain:.35,jit:0},{breath:.8,pulse:.8,drain:.7,jit:.045},{breath:1,pulse:1,drain:1,jit:.1}];

const loopTime=ski=>(250-.8*Math.min(100,ski))*overLess(ski,.15); // seconds for one ski loop
// what a race field is like at each stage: how well it skis, how long it takes on the mat, and how often it hits lying and standing
const RACE={ski:[20,45,150,205,235,245],mat:[29,23,19,17,16,15],prone:[.8,.83,.87,.88,.89,.9],stand:[.62,.67,.74,.76,.78,.8]};
const racePar=()=>RACE.ski[stageOf()];

/* A competitor's whole performance, in pieces so a live board can add them up as you go */
// the field closes on a perfect shooter as the difficulty multiplier climbs
const fieldLift=()=>Math.min(16,3+6*(diffX()-1));
// outdoors and at extreme a ring is worth a different amount, so their scores spread the same way yours do
const spreadX=()=>1+(hardLv()===2?XSPREAD[C.cls]||0:0);
// evens out the disciplines without touching how scores are rated: below zero softens a field, above zero sharpens it
const EVEN={ar10:-.25,p3:.1,rapid:.22,pr50:-.22,r50:.16,r300:.1,lr:.15,rt:.1,hft:.18};
// the early grown-up fields sit a little higher, tapering to nothing by the top, where the scores have no room left
const baseLift=()=>.15*Math.max(0,1-stageOf()/5);
const oppAvg=a=>clamp(10.9-(10.9-(a+cls().shift+(EVEN[C.cls]||0)+.05*Math.max(0,stageOf()-3)))*spreadX(),5,10.75);
function simulate(avg,ev,mate){ // opponents rise with your mastery, world titles and the difficulty, teammates with your mastery
 const eco=ecoOf(),lv=Math.max(0,mastery()+(mate?.3:.5)*eco.level-(eco.dip?2:0)+(mate?0:3*heat()+fieldLift())),push=paceEdge(toughen(ev.avg,lv))*(mate?.6:1),back=mate?0:ease(),
  a=Math.min(10.72,toughen(avg,lv)+push-back)+(mate?0:(ev.edge||0)/spreadX()+baseLift()); // where it's held counts in full, on every shot
 if(!isBia()){const n=shotsFor(ev),m=oppAvg(a);return {a,...oppCard(n,j=>C.cls==='p3'?posAvg(m,posAt(j,n)):m)}}
 const z=clamp(avg-ev.avg,-.8,.8)-back+lv*.02+(mate?0:baseLift()*.4+.06*(C.scene||0)+ddEdge()/2)+paceK()*clamp((effStat('move')-racePar())/60,0,1.2)*(mate?.6:1),st=stageOf(),ski=racePar()+z*28+gauss()*12,acc=clamp(z,-.6,.6),pp=clamp(RACE.prone[st]+acc*.08,.45,.97),ps=clamp(RACE.stand[st]+acc*.12,.3,.92),q=[];
 for(let i=0;i<=ev.bouts;i++){q.push(loopTime(ski)*(1+gauss()*.015));if(i<ev.bouts){let m=0;for(let j=0;j<5;j++)if(Math.random()>(i%2?ps:pp))m++;q.push(m*pen()+RACE.mat[st]+Math.random()*10)}}
 const quick=1-RACEGAIN*(mate?0:ev.edge||0),t=q.map(x=>x*quick); // a better field is quicker at everything
 return {a,q:t,v:r1(sum(t))}}
// a team's card, shot by shot. Ski races have no countback
const together=L=>({q:L[0].q.map((_,j)=>r3(sum(L.map(t=>t.q[j])))),v:r3(sum(L.map(t=>t.v))),...(L[0].xq&&{xq:L[0].xq.map((_,j)=>r3(sum(L.map(t=>t.xq[j])))),x:r3(sum(L.map(t=>t.x))),ins:sum(L.map(t=>t.ins||0))})});
function setup(ev){
 const mates=onTeam()&&!solo(ev)?teamLineup().map(m=>({n:m.n,mate:1,...simulate(tmAvg(m.e),ev,1)})):[];let field=[];
 if(ev.kind==='league')field=ev.lg.who.map((i,j)=>({n:NAMES[i],i,...simulate(ev.lg.av[j],ev)}));
 else if(ev.kind!=='team'){const riv=ev.kind==='tour'?rivalsHere():[],ids=riv.map(r=>r.i),taken=new Set([...mates.map(m=>m.n),...ids.map(i=>NAMES[i])]);if(C.sabWeek?.k===weekKey()&&C.sabWeek.out>=0)taken.add(NAMES[C.sabWeek.out]);
  const pool=pickShooters(ev.land||homeLand(),Math.max(0,ev.field-1-mates.length-ids.length),taken,C.scene>=2?3:C.tier,seeded(worldSeed(),'field',C.season,ev.day,ev.name));
  field=[...[...ids,...pool].map(i=>({n:NAMES[i],i,...simulate(ev.avg+skill(i)+(ids.includes(i)?.1+rivalEdge(i):0)+gauss()*.12,ev)})),...mates]}
 const clubs=onTeam()&&!solo(ev)?rivalClubs(ev).filter(n=>n!==C.club).slice(0,(ev.kind==='team'?ev.field:8)-1).map(n=>{const them=Array.from({length:lineupSize()},()=>simulate(ev.avg+clubEdge(n)+gauss()*.15,ev));return {n,...together(them)}}):[];
 return {ev,field,mates,clubs,hits:0,dp:scoreDp(),line:isBia()?null:lineFor(ev,mates,field,clubs)}}

/* ---------- Everyone else shoots at their own pace ---------- */
// some are quick and some take an age. It's in the world seed; the exact moments differ from match to match
const paceOf=key=>seeded(worldSeed(),'pace',key)(); // 0 quick, 1 slow
function shotTimes(n,key,limit){
 const R=seeded(worldSeed(),'times',key,C.season,C.day),each=6+paceOf(key)*8,L=[];let t=2+R()*8;
 for(let j=0;j<n;j++){t+=each*(.55+R()*1.1)*(R()<.07?2.2:1);L.push(t)}
 const end=limit*.9;return t>end?L.map(v=>v*end/t):L}
const timeField=(list,n,limit)=>{for(const o of list)o.at=shotTimes(o.q?.length||n,o.i??o.n,limit)};
const firedBy=(o,t)=>{let k=0;while(k<o.at.length&&o.at[k]<=t)k++;return k};
// hit: they have only just fired, so their row lights up
const sofar=(o,t)=>{const k=firedBy(o,t);return {n:o.n,v:r3(sum(o.q.slice(0,k))),x:o.xq&&r3(sum(o.xq.slice(0,k))),ins:o.xq&&insOf(o.xq.slice(0,k)),k,mate:o.mate,hit:k>0&&t-o.at[k-1]<1.2}};
const paintBoard=html=>{const b=$('board');if(b._html!==html||!b.firstChild){b.innerHTML=html;b._html=html}};

/* ---------- Your class on the line ---------- */
/* Sighters. Everyone gets two, and a coach (or the squad) brings the full count. Extreme cuts it to three and stops
   the rig, until that discipline is finished: every mastery, and a title won in it at extreme */
const XSIGHT=3,LONESIGHT=2;
const xBack=(id=C.cls,q=C)=>rankOf(id,q)>=MASTERY.length&&!!q.xtitles?.[id];
const atX=()=>hardLv()===2&&!xBack(); // extreme's own rules for sighting
const sighterCount=n=>atX()?XSIGHT:canSight()?Math.min(SIGHTMAX,n+(perk('extra')?1:0)+(onTeam()&&C.chem>=75?1:0)+intelSighter()+synFx('sighter')+(onTeam()&&C.scene>=2?1:0)+(tu('lab')>=3?1:0)):Math.min(n,LONESIGHT);
const rigOn=()=>autoOn()&&!atX(); // at field target it also dials each new range (engine.js)
const rangeNow=()=>hardLv()===2&&XRANGE[C.cls]?.d||cls().d||10;
const sighters=n=>rigOn()?0:sighterCount(n);
// auto sight-in learns from the sighters you would have fired: the more of them, the less it leaves to chance
const autoRig=n=>({n,err:Math.max(0,5-n),fix:clamp(.35+.13*n,.5,1),lead:clamp((n-2)*.2,0,.9),trim:1-clamp((n-2)*.025,0,.15)});
const rigText=g=>`It worked from ${plural(g.n,'sighter')} and ${g.err?'starts you close to the middle':'starts you dead on'}.`;
// with auto sight-in the sights start set for the distance, with any knock taken out
const sighted=(st,opt)=>{const g=st.autosight;if(!g)return opt;const miss=()=>Math.round((Math.random()*2-1)*g.err),F=opt.F;
 return {...opt,F:{...F,wobble:F.wobble*g.trim,held:F.held*g.trim},off:{x:miss(),y:miss()},e:st.air?0:rowOf(st,st.d)[1]}};
/* How well you know a position settles your arms in it. Indoors the three postures are measured against your four
   core numbers, so a shooter who keeps them level feels no change: ahead is steadier, behind is shakier.
   Standing in three positions, outdoors and on the running target, the position counts outright */
const posRel=p=>clamp(1-.4*(effStat(POS[p])-mean(CORE,k=>effStat(k)))/100,.85,1.15);
const p3Sway=p=>{const v=lineStat(POS[p]),base=p<2?[.34,.8][p]*(isOut()?1:posRel(p)):1+.45*(1-.55*clamp(v/100,0,1));return base*overLess(v,.3)*(C.cls==='p3'&&p?[1,1.2,1.35][hardLv()]:1)};
function classFeel(){const f=baseFeel(),k=1+.06*heat()+.12*hardLv(),p=C.prep&&M?.ev;return {...f,wobble:f.wobble*k,held:f.held*k,flinch:f.flinch*k*(p?.9:1),spread:f.spread*(p?.85:1)}}
function baseFeel(){const f=feel();
 const trim=(wobble,held)=>({...f,wobble:f.wobble*wobble,held:f.held*held});
 if(isOut()){const v=lineStat(cls().pos[0]),h=clamp(v/100,0,1),o=overLess(v);return {...trim(lerp(1.42,.8,h)*o,lerp(1.36,.74,h)*o),window:f.window*(1+.35*h),spread:f.spread*1.1,nerve:f.nerve*.85}}
 if(C.cls==='rt'){const h=clamp((lineStat('move')+lineStat('stand'))/200,0,1);return trim(lerp(1.22,.86,h),lerp(1.2,.82,h))}
 // a race and three positions take each position in turn, through the sway
 if(isBia())return f;
 if(C.cls==='p3')return {...f,wobble:f.wobble*1.05};
 return trim(posRel(2),posRel(2))}
function lineStage(o){
 const base={...A10,crowd:1,venue:venueFor(),ring:ringNow(),advice:advNow(),sightHelp:stageOf()<2,autosight:rigOn()&&autoRig(sighterCount(M?.ev.sight??sightBase())),career:1,land:M?.ev.land||homeLand(),autofocus:modOn('focus'),release:modOn('release')&&hardLv()<2?releaseTol():0,hard:C.hard,...o};
 const lv=hardLv(),far=lv===2&&XRANGE[C.cls];
 if(isOut()){const d=cls();return {...base,venue:undefined,sights:undefined,air:0,click:.1,field:7,span:[5,4.2],d:(far||d).d,rs:(far||d).rs,wind:[d.wind,[d.wind[0]+1,d.wind[1]+1,d.wind[2]*2.5],[d.wind[0]+1.5,d.wind[1]+2,d.wind[2]*3]][lv].map(x=>x*(1+.1*heat())),called:!C.hard&&onTeam()&&C.chem>=60?1:0,pal:C.tier>1?'evening':'noon',...(d.kind==='field'&&fieldStage(lv,d.ranges)),
   ...(d.stance!=null&&{stance:()=>STANCE[d.stance],sway:()=>p3Sway(d.stance)}),...(d.per&&{per:d.per[lv]})}}
 if(cls().kind==='clock')return {...base,...far,per:cls().per[lv]};
 if(C.cls==='rt')return {...base,...far,mover:{a:1.8,v:[.55,.75,1][lv]*(1+.05*heat())}};
 // a longer match wears each shot less, so twenty shots tire you about as much as eight used to, and a bit more
 base.tire=Math.min(1,14/(base.n+(base.sight||0)));
 if(C.cls==='p3'){const fired=run=>run.shots.filter(s=>!s.sighter).length,pos=run=>posAt(Math.min(fired(run),base.n-1),base.n);
  // moving to the next position: a breather, and a couple of sighters if you had any to begin with
  const changeover=run=>{const i=fired(run);if(i>=base.n||posAt(i,base.n)===posAt(i-1,base.n))return '';
   run.cap=Math.min(100,run.cap+15);run.arms=run.cap;const sg=base.sight&&!atX()?Math.min(2,base.sight):0;run.sight=sg;if(run.clock)run.clock+=15+sg*20;
   return `Changing to ${P3NAME[posAt(i,base.n)].toLowerCase()}${sg?`, with ${plural(sg,'sighter')}`:''}`};
  return {...base,...far,changeover,series:base.n/3,sway:run=>p3Sway(pos(run)),stance:run=>STANCE[pos(run)],phase:run=>P3NAME[pos(run)]}}
 return {...base,...far}}
// a new range after every shot, never the same one twice running
const fieldStage=(lv,near)=>{const L=near?lv===2?[...near,50,55]:near:lv===2?[35,45,50,55,60,65,70,75]:[25,30,35,40,45,50,55];return {table:Object.fromEntries(L.map(d=>[d,FIELD[d]])),d:anyOf(L),advice:0}};
const matchPressure=ev=>Math.min(1.1+.05*heat(),ev.press+(C.hype?.12:0)+(ev.kind==='tour'&&nemesisHere()?.06:0)+.05*heat()+.1*hardLv());
const startArms=()=>clamp(50+.5*C.fresh+(onTeam()&&C.chem>=90?10:0),30,100);

// every match you shoot yourself carries a personal target, worth a little money and some goodwill
const inARow=(L,v,n)=>L.some((_,i)=>i+n<=L.length&&L.slice(i,i+n).every(s=>s.score>=v));
function matchGoal(ev){
 const pay=round5(Math.max(10,(ev.prize[0]||80)*.12));
 if(isBia())return {pay,text:'Clean one bout, five from five',ok:()=>!!M.clean};
 const sa=seasonAvg(),i=(C.season+ev.day)%3;
 const dp=scoreDp(),at=v=>v.toFixed(Math.min(1,dp));
 if(!sa)return {pay,text:`Three shots at ${at(9)} or better`,ok:()=>M.S.filter(s=>s.score>=9).length>=3};
 if(i===0){const v=clamp(Math.round(sa.v*10+1)/10,6,10.6);return {pay,text:`Average ${v.toFixed(1)} or better`,ok:()=>M.avg>=v-1e-9}}
 if(i===1){const v=dp?clamp(Math.floor((sa.v-1.2)*2)/2,5,9.5):clamp(Math.floor(sa.v-1),5,9);return {pay,text:`No shot under ${at(v)}`,ok:()=>M.S.every(s=>s.score>=v)}}
 const v=dp?clamp(Math.round((sa.v+.2)*2)/2,7,10.5):clamp(Math.round(sa.v+.3),7,10);return {pay,text:`Three in a row at ${at(v)} or better`,ok:()=>inARow(M.S,v,3)}}

function enter(ev){
 if(newTo(C.cls))return firstMatch(C.cls,()=>enter(ev));
 const sab=rollSabotage();if(sab.kind&&sab.caught){caughtDlg(sab,()=>enter(ev));return}
 M=setup(ev);M.sab=sab;M.goal=matchGoal(ev);M.talk=talkPlan(ev);const n=shotsFor(ev),sg=isBia()?0:sighters(ev.sight??sightBase()),z=!isBia()&&!rigOn()&&!!C.bump&&!perk('zero');M.off=isBia()||rigOn()?{x:0,y:0}:dayZero();M.sg=sg;
 const what=isBia()?`${ev.bouts} shooting bouts of five targets, prone then standing, with a ski loop before each and one to the finish. Every miss adds ${pen()} seconds, and the fastest total wins.`
   :`${n} shots for score${C.cls==='p3'?', a third kneeling, then a third prone and a third standing':''}${isField()?`, each at a different range. ${rigOn()?'The rig dials each one, so the wind is yours to call':'Find it on the range card and dial before you fire'}`:isOut()?` at ${rangeNow()} m${cls().d>100?`. Dial ${row(rangeNow())[1]} clicks up before you fire`:''}`:''}. ${rigOn()?`Auto sight-in is on, so there is no sighting stage and every shot counts from the first. ${rigText(autoRig(sighterCount(ev.sight||3)))}`:sg?`Your zero is never quite where you left it: fire your ${plural(sg,'sighter')}, then dial it in${atX()?', after you set the rifle for the day':''}.${canSight()||atX()?'':' A coach gets you more.'}`:'You get no sighters, so every shot counts from the first.'}`;
 const team=onTeam()&&!solo(ev)?ev.kind==='team'?`${esc(C.club)} fields ${M.mates.length+1}: you, ${M.mates.map(m=>esc(m.n)).join(', ')}. ${ev.stage===0?'One day, against the clubs near you.':''} ${TEAMROUNDS[ev.stage].goal}`:`Your result also counts for ${esc(C.club)}, with ${M.mates.map(m=>esc(m.n)).join(', ').replace(/, ([^,]*)$/,' and $1')}.`:'';
 openDlg(`<h2 id="dt">${ev.name}</h2><p class="said">You’re shooting ${cls().name}${VERSION[hardLv()]} at ${esc(rangeFor(ev.land))}. Field Overall ${fieldOvr(ev)}.</p>${hardLv()?`<p>${[HARD,EXTREME][hardLv()-1][C.cls]}</p>`:''}${M.line?`${lineCardHTML()}<p class="linewords">${lineWords(M.line)}</p>`:''}${lineup(ev)}<p>${what}</p>${isBia()?'':`<p class="nums">${SCALES[M.dp][0]} scoring, in ${SCALES[M.dp][1]}. Dead center counts 11.${M.dp?'':' Ties go on inners, like 97-5.'}</p>`}${M.goal?`<p class="aim"><b>Your target:</b> ${M.goal.text}. Worth ${cash(M.goal.pay)}.</p>`:''}${ev.land&&farness(ev.land)?`<p class="cond"><b>${placeOf(ev.land).name}.</b> ${condHTML(ev.land)}${ev.lag?` The journey costs ${ev.lag} freshness.`:''}</p>`:''}${team?`<p>${team}</p>`:''}${ev.kind==='tour'&&nemesisHere()?`<p class="sab">${NAMES[nemesis().i]}, your nemesis, is here.</p>`:''}${z?'<p>Your rifle has taken a knock, so its sights are further out than usual.</p>':''}${ev.final&&!isBia()?'<p>The top eight go through to a final that starts from zero.</p>':''}${keysHelp({rest:!isBia(),zoom:isOut(),dial:!isBia()&&'Sights'})}${acts([['go',ev.fee?`Pay $${ev.fee} and ${isBia()?'go to the start':'go to the line'}`:isBia()?'Go to the start':'Go to the line'],['no','Back']])}`,'go');$('no').dataset.esc=1;
 if(M.line)drawLineCard(M.line,ev.name);
 on('no',()=>{M=null;hub()});on('go',()=>{C.money-=ev.fee;C.life.fees+=ev.fee;if(ev.lag)C.fresh=clamp(C.fresh-ev.lag,0,100);saveC();charmTalk('before',isBia()?'Go to the start':'Go to the line',()=>isBia()?biaStart():shootLine(),M.talk.before)})}
function shootLine(){const ev=M.ev,n=shotsFor(ev),sg=M.sg;
 if(tuneFirst(shootLine))return;
 const time=Math.round((n+sg)*((ev.secs||18)+(isOut()?5:0))*TIMEX[hardLv()]);
 timeField([...M.field,...M.clubs,...M.mates],n,time);
 const st=lineStage({name:ev.name,line:M.line,n,sight:sg,time,board:liveBoard,onLand:liveBoard,tick:liveBoard,quit:()=>{shut();finishEvent(null)},quitText:'Withdraw',done:qualified});
 st.opt=sighted(st,{F:sabFeel(matchFeel()),pressure:matchPressure(ev),arms:startArms(),off:M.off});
 if(sabNow()==='sights'){const s=()=>(Math.random()<.5?-1:1)*(3+Math.floor(Math.random()*4));M.off=st.opt.off={x:st.opt.off.x+s(),y:st.opt.off.y+s()}}else M.off=st.opt.off;
 begin(st,st.opt);shut()}
const me=()=>run.shots.filter(s=>s.landed&&!s.sighter);
// narrow screens get an initial and a family name
const shortName=n=>{const i=n.indexOf(' ');return i>0&&n.length>11&&NAMES.includes(n)?`${n[0]}. ${n.slice(i+1)}`:n};
const row1=(p,n,v,c='',k,hit)=>`<li class="${c}${hit?' hit':''}"><i>${p}</i><b><span class="nl">${esc(n)}</span><span class="ns">${esc(shortName(n))}</span></b><span>${k==null?'':`<small aria-label="after ${k} shots">${k}</small>`}${v}</span></li>`;
function around(L){const i=L.findIndex(q=>q.me),show=new Set([0,1,2,i-1,i,i+1].filter(j=>j>=0&&j<L.length));for(let j=3;show.size<6&&j<L.length;j++)show.add(j);
 return [...show].sort((a,b)=>a-b).map(j=>row1(j+1,L[j].n,fmt(L[j].v,L[j].ins),L[j].me?'me':L[j].mate?'mate':'',L[j].k,L[j].hit)).join('')}
function liveBoard(){const k=me().length,ev=M.ev,team=ev.kind==='team',t=run.t;let L;
 if(team){const T=M.mates.map(m=>sofar(m,t));L=[...M.clubs.map(o=>sofar(o,t)),{n:C.club,v:r3(total()+sum(T.map(m=>m.v))),x:r3(exactTotal()+sum(T.map(m=>m.x||0))),ins:myIns()+sum(T.map(m=>m.ins||0)),k,me:1}]}
 else L=[...M.field.map(o=>sofar(o,t)),{n:C.name,v:r3(total()),x:r3(exactTotal()),ins:myIns(),k,me:1}];
 const going=L.some(q=>q.k);order(L);
 paintBoard((going?`<ol>${around(L)}</ol><p class="key">Small figure: shots fired.</p>`:`<p>${team?'Team standings':'Standings'} fill in as everyone fires.</p><p>${team?`${L.length} clubs.`:ev.final?'Top 8 make the final.':`${L.length} on the line.`}</p>`)+(M.goal?`<p class="aim">${M.goal.text}</p>`:''))}
function qualified(){
 const n=shotsFor(M.ev),ev=M.ev,S=me();while(S.length<n)S.push({score:0,landed:true,miss:true,x:9,y:9});
 M.S=S;M.zeroed=handSighted(S);M.mine=r3(total());M.exact=r3(exactTotal());M.ins=myIns();M.avg=M.mine/n;const hit=S.filter(s=>!s.miss),g=hit.length?groupOf(hit):null;M.g=g;M.note=coach(hit,g);if(hit.length<n)M.note='You ran out of time before firing every shot, and those count as zero. '+M.note;
 C.high=Math.max(C.high,...S.map(exactOf)); // the best shot itself, however finely the card was scored
 M.table=order([...M.field.map(o=>({n:o.n,v:o.v,x:o.x,ins:o.ins,a:o.a,mate:o.mate})),{n:C.name,v:M.mine,x:M.exact,ins:M.ins,me:1}]);const rank=M.table.findIndex(q=>q.me)+1;
 if(!(ev.final&&rank<=8)){finishEvent(ev.kind==='team'?0:rank);return}
 M.card=finalCard();
 openDlg(`<h2 id="dt">You’re in the final</h2>${lineCardHTML()}<div class="res"><canvas id="plot"></canvas><div><div class="big">${fmt(M.mine,M.ins)}</div><div>${ordinal(rank)} of ${M.table.length} in qualifying</div></div></div><p>${M.note}</p><p>Scores reset. After ${FINALFROM[stageOf()]} shots the lowest goes home each shot. ${FINALPER[hardLv()]} seconds a shot${C.cls==='p3'?', standing':''}.</p>${acts([['go','Walk out for the final']])}`,'go');
 drawMini($('plot'),g,S);drawLineCard({},ev.name,M.card);on('go',final)}
// the eight finalists, in the lanes they draw
function finalCard(){const L=shuffled(M.table.slice(0,8),seeded(worldSeed(),'finallane',C.season,M.ev.day)),ours=onTeam()&&clubOf(C.team).col[0];
 return L.map((q,i)=>({...lookFor(q.n),name:q.n,bib:surname(q.n),lane:i+1,score:fmt(q.v,q.ins),...(q.mate&&ours&&{col:ours,mate:1}),...(q.me&&{me:1,col:'#14213d',lefty:!!C.look.hand,bib:surname(C.name)})}))}
function final(){
 const ev=M.ev,was=stage.table?rowOf(stage,stage.d)[1]:0,opp=M.table.filter(q=>!q.me).slice(0,7).map(o=>({name:o.n,mate:o.mate,avg:clamp(oppAvg(o.a)-.04*ev.press,5,10.75),v:0,x:0,ins:0,last:0,pace:paceOf(o.n)}));
 M.fin=[...opp,{name:C.name,me:1,v:0,x:0,ins:0,last:0}];M.out=[];const arms=clamp(run.arms+30,40,100),e=run.e,w=run.w,per=FINALPER[hardLv()];
 let mine=null,from=0,round=0;const fn=finalShots(),first=FINALFROM[stageOf()];
 const others=()=>M.fin.filter(q=>!q.me),waiting=()=>mine!=null&&others().some(q=>!q.shot);
 // a new shot for everyone: each takes their own time over it
 const next=pause=>{mine=null;from=run.t+pause;const R=seeded(worldSeed(),'final',C.season,ev.day,++round);for(const q of others()){q.shot=false;q.due=from+clamp(3+q.pace*per*.6+R()*per*.35,3,per-1)}};
 // the same lanes as the card you walked out on: whoever was beside you there still is, and is marked out when they go
 const finals=()=>{const L=M.card,dp=M.dp,i=L.findIndex(q=>q.me); // drawn behind the results too, after M has gone
  return {lane:L[i].lane,total:L.length,who:SPOTS.filter(at=>L[i+at]).map(at=>{const card=L[i+at],q=M.fin.find(f=>f.name===card.name);
  return {...card,at,state:t=>({k:q.k|0,since:q.at1!=null?t-q.at1:1e9,v:q.at1!=null?q.last.toFixed(dp):'',rest:q.shot,out:q.gone})}})}};
 const settle=()=>{
  if(run.shots.length>=first){const L=M.fin.slice().sort((a,b)=>a.v-b.v||countback(b,a)||a.last-b.last||Math.random()-.5),x=L[0],m=M.fin.find(q=>q.me),shot=m.last.toFixed(M.dp);M.out.unshift(x);x.gone=1;M.fin=M.fin.filter(q=>q!==x);
   if(x.me){M.place=M.fin.length+1;run.left=0;run.over=run.over||1.4;say(M.place===2?`${shot}. Silver!`:M.place===3?`${shot}. Bronze!`:`${shot}. You’re out in ${ordinal(M.place)}`,5)}
   else if(M.fin.length===1){M.place=1;run.left=0;run.over=run.over||1.4;playSound('cheer');say(`${shot}. You won it!`,5)}
   else say(`${shot}. ${x.name} is out, ${M.fin.length} left`,5);run.pressure=Math.min(1.1+.05*heat(),.05*heat()+ev.press*1.15+.03*M.out.length)}
  if(!M.place)next(2.5);else mine=null};
 const tick=()=>{if(M.place)return;if(!round)next(2);
  let news=false;for(const q of others())if(!q.shot&&run.t>=q.due){const hit=oppExact(C.cls==='p3'?{avg:posAvg(q.avg,posAt(round-1,fn))}:q);q.last=onCard(hit,M.dp);q.v=r3(q.v+q.last);q.x=r3(q.x+hit);q.ins+=hit>=INNER;q.shot=true;q.at1=run.t;q.k=(q.k|0)+1;news=true}
  if(mine!=null&&!waiting())settle();
  const held=mine!=null||run.t<from;if(run.locked&&!held)run.per=perOf(run.shots.length);run.locked=held;
  if(news||mine==null)fBoard(waiting())};
 const st=lineStage({name:'Final',final:1,hall:ev.name,line:finals(),n:fn,sight:0,per,time:0,
board:()=>fBoard(false),tick,quit:()=>{shut();finishEvent(M.fin.length)},quitText:'Withdraw',done:()=>finishEvent(M.place||1),onLand:s=>{
  const m=M.fin.find(q=>q.me);m.last=s.score;m.v=r3(m.v+s.score);m.x=r3(m.x+exactOf(s));m.ins+=exactOf(s)>=INNER;mine=s.score;run.locked=true;
  if(waiting()){say('Waiting for other shooters',2.5);fBoard(true)}else{settle();fBoard(false)}}});
 M.place=0;st.opt={F:sabFeel(matchFeel()),pressure:Math.min(1.1+.05*heat(),.05*heat()+ev.press*1.15),arms,off:M.off,e,w};
 // the rig carries its zero over to the final's first range
 if(st.autosight&&st.table)st.opt.e=clamp(e-was+rowOf(st,st.d)[1],-60,80);
 begin(st,st.opt);run.locked=true;shut()}
function fBoard(waiting){const L=M.fin.slice().sort((a,b)=>b.v-a.v||countback(a,b));paintBoard(`${waiting?'<p class="wait" role="status">Waiting for other shooters</p>':''}<ol>${L.map((q,i)=>row1(i+1,q.name,fmt(q.v,q.ins),(q.me?'me':q.shot?'':'aiming')+(i===L.length-1?' risk':''),undefined,q.at1!=null&&run.t-q.at1<1.2)).join('')}${M.out.map((q,i)=>row1(M.fin.length+1+i,q.name,'out',q.me?'me out':'out')).join('')}</ol>`)}

/* ---------- Biathlon: you ski by pacing, and shoot every bout yourself ---------- */
const trackArt=(done,of)=>`<svg class="track" viewBox="0 0 320 70" aria-label="Loop ${Math.min(done+1,of)} of ${of}"><path d="M0 62L50 24l30 24 46-40 52 44 34-22 40 30 68-36v46H0z" fill="#bfe0f0"/><path d="M8 58H312" stroke="#14213d" stroke-width="3" stroke-dasharray="7 5"/>${Array.from({length:of+1},(_,i)=>{const x=8+304*i/of;return `<circle cx="${x}" cy="58" r="6" fill="${i<=done?'#cf1f2b':'#fbfaf4'}" stroke="#14213d" stroke-width="2.5"/>`}).join('')}</svg>`;
function biaStart(){M.bia={mine:[],bout:0,arms:startArms()};biaLoop('')}
function biaStandings(){const k=M.bia.mine.length,team=M.ev.kind==='team',mine=sum(M.bia.mine);
 const L=team?[...M.clubs.map(o=>({n:o.n,v:sum(o.q.slice(0,k))})),{n:C.club,v:mine+sum(M.mates.map(m=>sum(m.q.slice(0,k)))),me:1}]
   :[...M.field.map(o=>({n:o.n,v:sum(o.q.slice(0,k)),mate:o.mate})),{n:C.name,v:mine,me:1}];
 return `<ol class="miniboard">${around(order(L))}</ol>`}
function biaLoop(report){const ev=M.ev,B=M.bia,last=B.bout>=ev.bouts,sk=effStat('move'),tired=1+Math.max(0,50-C.fresh)/400,base=loopTime(sk)*tired*(sabNow()==='wax'?1.05:1);
 openDlg(`<h2 id="dt">${last?'Last loop':`Loop ${B.bout+1}`}</h2>${report}${trackArt(B.bout,ev.bouts+1)}<p>${last?`Only the ${cls().foot?'running':'skiing'} is left.`:`How hard into the range?`} ${cls().foot?'Running':'Skiing'} fitness ${Math.round(sk)}${C.fresh<50?', and you’re tired':''}.</p><div class="paces"><button id="steady"><b>Hold your pace</b><span>About ${raceTime(base)}. You arrive calmer.</span></button><button id="push"><b>Push it</b><span>About ${raceTime(base*.95)}. Your heart will be racing.</span></button></div><div class="acts"><button class="alt" id="retire">Retire from the race</button></div>`,'steady');
 const ski=push=>{const t=base*(push?.95:1)*(1+gauss()*.008);B.mine.push(t);if(push)C.fresh=clamp(C.fresh-2,0,100);if(last){M.mine=r1(sum(B.mine));M.avg=M.mine/(ev.bouts+.8);const L=order([...M.field.map(o=>({n:o.n,v:o.v,mate:o.mate})),{n:C.name,v:M.mine,me:1}]);M.table=L;finishEvent(ev.kind==='team'?0:L.findIndex(q=>q.me)+1)}else biaArrive(t,push)};
 on('steady',()=>ski(false));on('push',()=>ski(true));on('retire',()=>finishEvent(null))}
function biaArrive(t,push){const B=M.bia,pos=B.bout%2?'standing':'prone';
 openDlg(`<h2 id="dt">At the range</h2><p>That loop took ${raceTime(t)}. Bout ${B.bout+1} of ${M.ev.bouts} is ${pos}: five targets, five rounds, one minute.</p>${biaStandings()}${acts([['go','Get down and shoot']])}`,'go');
 on('go',()=>shootBout(push))}
function shootBout(push){const ev=M.ev,B=M.bia,prone=!(B.bout%2);
 const st={...A10,crowd:1,venue:cls().foot?'meadow':'snow',pal:cls().foot?'noon':'winter',air:0,field:7,name:`${prone?'Prone':'Standing'}, bout ${B.bout+1} of ${ev.bouts}`,tins:'disc',unit:'round',n:5,time:hardLv()<2?60:40,disc:hardLv()<2?1:.78,at:BIA_AT,span:[6,4],ring:ringNow(),career:1,land:ev.land||homeLand(),autofocus:modOn('focus'),sway:()=>prone?.45*posRel(0):p3Sway(2),
  quit:()=>{shut();finishEvent(null)},quitText:'Retire from the race',done:r=>{const h=r.plates.filter(q=>q.down).length;if(h===5)M.clean=true;(M.bshots=M.bshots||[]).push(...r.shots);B.mine.push(60-r.clock+(5-h)*pen());M.hits+=h;B.arms=r.arms;B.bout++;biaLoop(`<p><b>${h===5?'Clean. Five from five.':`${h} of 5. That’s ${(5-h)*pen()} seconds of penalty.`}</b></p>`)}};
 st.opt={F:sabFeel(classFeel()),pressure:matchPressure(ev),arms:B.arms,puff:clamp(.55-effStat('move')/300+(push?.22:0)+[0,.18,.28][hardLv()],.12,.85)};begin(st,st.opt);shut()}

/* ---------- Matches shot for you: auto-fire, the rig and the season sim ---------- */
// how much your match averages move from one match to the next, going by the last ones you shot yourself (a ski race: as a
// share of the time). Neighbors are compared and the middle gap taken, so getting better, or cards starting to count finer,
// doesn't read as swing. The limits keep a wild run or a lucky one in bounds, and too few matches get the usual figure
function ownSwing(){
 const R=C.log.filter(q=>!q.auto&&q.cls===C.cls).slice(-10).map(q=>q.a),race=isBia(),[lo,usual,hi]=race?[.004,.012,.022]:[.03,.08,.15],
  d=R.slice(1).map((v,i)=>Math.abs(v-R[i])/(race?R[i]:1)).sort((a,b)=>a-b);
 return d.length<3?usual:clamp((d[(d.length-1)>>1]+d[d.length>>1])/2/.954,lo,hi)} // the middle gap of a normal spread is .954 of it
// a card shot for you: the shots differ among themselves, but the string averages what the day called for
function autoCard(n,target){
 const raw=Array.from({length:n},()=>oppExact({avg:target})),off=target-mean(raw,v=>v),dp=scoreDp(),
  xq=raw.map(v=>v===11?11:onCard(clamp(v+off,4,10.999),3)),q=xq.map(v=>onCard(v,dp));
 return {q,xq,v:r3(sum(q)),x:r3(sum(xq)),ins:insOf(xq)}}
/* ---------- Auto-fire for private leagues ---------- */
function seasonAvg(){const mineNow=q=>!q.auto&&q.cls===C.cls;let L=C.log.filter(q=>q.s===C.season&&mineNow(q)),old=false;if(!L.length){L=C.log.filter(mineNow).slice(-4);old=true}return L.length?{v:mean(L,q=>q.a),old}:null}
const avgText=v=>isBia()?`${raceTime(v)} a loop`:v.toFixed(2);
function autoRound(ev){const sa=seasonAvg();if(!sa||!ev.lg||C.money<ev.fee)return;const talk=talkPlan(ev);charmTalk('before','Auto-fire',()=>autoShoot(ev,sa,talk),talk.before)}
function autoShoot(ev,sa,talk){C.money-=ev.fee;C.life.fees+=ev.fee;M=setup(ev);M.auto=sa;M.talk=talk;const n=shotsFor(ev),tired=C.fresh<30;
 if(isBia()){M.mine=r1(sa.v*(ev.bouts+.8)*(1+gauss()*ownSwing()+(tired?.02:0)));M.avg=M.mine/(ev.bouts+.8)}
 else{const form=gauss()*ownSwing()-(tired?.12:0)-.15*hardLv()-.06*(diffX()-1)+formShift(),card=autoCard(n,clamp(fromCard(sa.v)+form+.05,6,10.6));M.shots=card.q;M.mine=card.v;M.exact=card.x;M.ins=card.ins;M.avg=M.mine/n}
 finishEvent(order([...M.field.map(o=>({v:o.v,x:o.x,ins:o.ins})),{v:M.mine,x:M.exact,ins:M.ins,me:1}]).findIndex(q=>q.me)+1)}

/* ---------- Settling up ---------- */
// what the leaderboard knows about how you shoot: match averages, and what each shot looked like as it broke
function tallyMatch(){const T=C.life.tally[C.cls],H=isBia()?M.bshots||[]:(M.S||[]).filter(s=>!s.miss);
 T.n++;T.a+=M.avg;T.q+=M.avg*M.avg;T.s+=H.length;
 T.x+=H.filter(s=>isBia()?s.score>0:s.score>=10).length;T.k+=H.filter(s=>s.clean).length;T.h+=H.filter(s=>s.onBeat).length}
// a top-three finish rains dots, in the colors of the medal
const burst=place=>`<div class="burst" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i style="left:${(i*61+7)%100}%;--s:${7+i%3*3}px;--d:${(i%10)*.11}s;background:${[['#ffd45e','#fff4e8','#ffb01f'],['#e9eef2','#fff4e8','#b9c3cc'],['#e4ab79','#fff4e8','#b87842']][place-1][i%3]}"></i>`).join('')}</div>`;
function finishEvent(place){
 let heartHtml='';const was=snap(),ev=M.ev,quit=M.mine==null,auto=!!M.auto,sim=!!M.sim,learn=!auto||sim,zeroed=!!M.zeroed&&!quit,before={...C.stats};let prize=0,tprize=0,tp=0,teamHtml='',lgNote='',order0=null;
 if(ev.kind!=='team'){
  place=place||ev.field;prize=Math.round((ev.prize[place-1]||0)*(1+gearFx('prize')/100));
  if(ev.kind==='tour'){ // points for the season tour go to the first eight
   const base=M.table||order(M.field.map(o=>({n:o.n,v:o.v,x:o.x,ins:o.ins})));
   if(M.fin){const top=[...M.fin.slice().sort((a,b)=>b.v-a.v||countback(a,b)),...M.out].map(q=>({n:q.name,me:q.me}));order0=[...top,...base.filter(q=>!q.me&&!top.some(t=>t.n===q.n))]}else order0=base;
   order0.slice(0,8).forEach((q,j)=>{const k=q.me?'me':NAMES.indexOf(q.n);C.tour[k]=(C.tour[k]||0)+PTS[j]})}
  else if(ev.kind==='league')lgNote=scoreRound(ev,quit?null:isBia()?-M.mine:forPlacing(M.mine,M.exact,M.ins),M.field.map(o=>isBia()?-o.v:forPlacing(o.v,o.x,o.ins)));
  if(place<=3&&!quit&&ev.kind!=='open')C.medals[place-1]++}
 else place=0;
 const chemWas=C.chem,hadGifts=earned().map(g=>g.key),lvWas=hardLv(),exWas=exOpen(C.cls);
 if(onTeam()&&!solo(ev)&&(ev.kind==='team'||!quit)){
  const own=quit?(isBia()?mean(M.mates,m=>m.v)*1.6:0):M.mine, // a withdrawal leaves the club a score short
  mates=sum(M.mates.map(m=>m.v)),deep=(quit?0:M.exact||0)+sum(M.mates.map(m=>m.x||0)),tens=(quit?0:M.ins||0)+sum(M.mates.map(m=>m.ins||0));
  const L=order([...M.clubs.map(c=>({n:c.n,v:c.v,x:c.x,ins:c.ins})),{n:C.club,v:r3(own+mates),x:r3(deep),ins:tens,me:1}]);tp=L.findIndex(q=>q.me)+1;
  const weight=ev.kind==='team'?2:ev.kind==='league'?.5:1;if(ev.stage!==3)L.slice(0,8).forEach((q,j)=>C.cpts[q.n]=(C.cpts[q.n]||0)+Math.round(PTS[j]*weight));
  tprize=teamPrize(tp,TEAMWEIGHT(ev));
  // a good team day pulls people together, and leaning on them wears it thin
  const each=mean(M.mates,m=>m.v),letDown=!quit&&(isBia()?own>each*1.07:own<each*.95);
  let d=(tp===1?6:tp<=3?3:1)*(ev.kind==='team'?2:1)*teamOf().rate*(1+gearFx('chem')/100)*charmX()*chemUp();if(letDown)d=-3/charmX();if(quit)d=-6/charmX(); // walking off on your club costs you
  C.chem=clamp(C.chem+Math.round(d),floorOf(),100);
  if(!quit){clubPoints(tp<=3?2:1);for(const q of C.squad)if(!q.stand&&M.mates.some(m=>m.n===q.n))growMate(q,.4)} // shooting for the team is how people improve
  let after='';
  if(ev.kind==='team'){C.done[ev.day]=tp;const q=teamStage(ev,L,quit);after=q.after;
   if(ev.stage===0&&q.done){const extra=teamPrize(q.place,3);tprize+=extra;after=`The series is over and you finished ${ordinal(q.place)}${extra?`, worth another ${cash(extra)}`:''}. ${after}`}
   else if(ev.stage===0)after=`${ordinal(q.place)} in the series so far. ${after}`}
  teamHtml=`<h3>${ev.kind==='team'?'Club standings':`${esc(C.club)}, ${ordinal(tp)} of ${L.length} clubs`}</h3><ol class="miniboard">${around(L)}</ol><p>${M.mates.map(m=>`${esc(m.n)} ${fmt(m.v,m.ins)}`).join(', ')}. Chemistry ${C.chem}${C.chem!==chemWas?` (${C.chem>chemWas?'+':'−'}${Math.abs(C.chem-chemWas)})`:''}.${tprize?` Team prize ${cash(tprize)}.`:''}${letDown?' You were well off your teammates’ pace, and they noticed.':''}</p>${after?`<p><b>${after}</b></p>`:''}`}
 C.money+=prize+tprize;C.life.prize+=prize+tprize;
 let goalHtml='';if(M.goal&&!quit&&!auto){const hit=M.goal.ok();if(hit){C.money+=M.goal.pay;C.life.prize+=M.goal.pay;gainSoc('charm',.3)}goalHtml=`<p class="aim ${hit?'met':''}"><b>${hit?'Target met':'Target missed'}:</b> ${M.goal.text.toLowerCase()}.${hit?` ${cash(M.goal.pay)} and a little Charm.`:''}</p>`}
 const confMoved=confAfter({avg:quit?0:M.avg,place:ev.kind==='team'?tp:place,field:ev.field,quit}); // before this score joins your recent form
 const peakWas=peakRank(C.cls),formWas=formRank(C.cls),capWas=statCap();
 if(!quit){C.life.matches++;const b=C.life.best[C.cls];C.life.best[C.cls]=b?(isBia()?Math.min:Math.max)(b,M.avg):M.avg;recordScore(C.cls,M.avg);tallyMatch()} // a rig match has no shots of its own, so your shot habits stay as they are
 const gain={},rankWas=rankOf(C.cls),heatWas=heat();
 if(!quit&&learn){
  const shot=cls().pos,worth_=k=>k==='s'?.9+1.4*ev.press:!POS.includes(k)?.7:shot.includes(k)?1:.55;
  for(const k of ORDER)C.stats[k]=clamp(C.stats[k]+worth_(k)*matchRoom(C.stats[k]),1,statCap());
  if(perk('notes')){const w=weakest(1)[0];C.stats[w]=clamp(C.stats[w]+.8*(1+.2*perkLv('notes'))*matchRoom(C.stats[w]),1,statCap())}
  matchSkills(ev.press,isOut(),!!ev.land&&farness(ev.land)>0)
  const H=(isBia()?M.bshots:M.S)?.filter(s=>!s.miss&&s.bpm)||[];
  if(lowRung()&&H.length){const n=H.filter(s=>s.bpm<CALM_BPM).length,share=n/H.length,was_=C.stats.s;
   C.stats.s=clamp(C.stats.s+1.1*share*share*traitTrain('s')*matchRoom(C.stats.s),1,statCap());
   heartHtml=`<p><b>Heart:</b> you broke ${n} of ${H.length} shots under ${CALM_BPM} beats a minute.${C.stats.s-was_>=.05?` Staying calm trained your stress management, +${(C.stats.s-was_).toFixed(1)}.`:' Lower your rifle and let it slow before the next one.'}</p>`}}
 for(const k of ORDER)gain[k]=C.stats[k]-before[k];
 if(zeroed)gainSoc('intel',1.2);
 if(!quit&&learn){gainSoc('intel',.6);gainSoc('charm',.4+((ev.kind==='team'?tp:place)<=3?.9:0))}
 let sabHtml='';if(sabNow()){const who=soc('intel')>=50;sabHtml=`<p class="sab"><b>Sabotage.</b> ${SAB[sabNow()].t} ${who?`You’re fairly sure it was ${NAMES[M.sab.by]}.`:'You can’t tell who did it.'}</p>`;gainSoc('intel',1);M.sab.kind=null}
 C.fresh=clamp(C.fresh-tire(auto?10:isBia()?28:22),0,100);
 if(!quit&&ev.kind!=='team'&&place===1)C.wins[C.cls]++; // a win is a win, however it was shot
 if(!quit){C.log.push({s:C.dd?C.season-1:C.season,e:ev.name,p:place,a:M.avg,auto:auto?1:0,cls:C.cls,tp});C.log=C.log.slice(-60);noteRoad(place,M.avg,C.cls)}
 if(ev.up&&stageOf()<5&&place<=upNeed())C.up=true;const world=ev.top&&place===1;if(world){C.champ++;C.crowns[C.cls]=true;award('world')}
 // wins on the harder versions open what comes after them
 if(!quit&&(ev.kind==='team'?tp:place)===1&&lvWas){const W=lvWas===2?C.xwins:C.hwins;W[C.cls]=(W[C.cls]|0)+1;if(world&&lvWas===1)C.hwins[C.cls]=Math.max(C.hwins[C.cls],EXWINS)}
 const newGifts=earned().filter(g=>!hadGifts.includes(g.key)),giftHtml=newGifts.length?`<div class="gift"><b>Milestone gear</b>${newGifts.map(g=>`<p><i style="--g:${GCOLOR[g.id]}"></i>${g.name}: ${giftText(g.fx)}. ${g.id} shelf: ${MILES[g.i][1].toLowerCase()}.</p>`).join('')}</div>`:'';
 const scored=[peakRank(C.cls)>peakWas&&`best match ${peakRank(C.cls)}`,formRank(C.cls)>formWas&&`form ${formRank(C.cls)}`].filter(Boolean),scoreHtml=scored.length?`<p><b>${cls().name}: ${scored.join(' and ')} of 5 reached. Your stats can now reach ${statCap()}${statCap()>capWas?`, up ${statCap()-capWas}`:''}.</b></p>`:'';
 const opened=exOpen(C.cls)&&!exWas?`<p><b>${cls().name} is extreme from your next match on.</b> ${EXTREME[C.cls]}</p>`:'';
 const risen=(rankOf(C.cls)>rankWas?`<p><b>${cls().name} mastery ${rankOf(C.cls)}. Your stats can now reach ${statCap()}, and your opponents have got better.</b></p>`:'')+(heat()>heatWas?`<p><b>${cls().name} is hardened from your next match on, and every discipline is now tougher.</b> ${HARD[C.cls]}</p>`:'')+opened;
 const had=C.inbox?.[0]; // whatever is posted from here on is new mail
 if(!quit&&place>0&&place<=3&&ev.kind!=='open')scoutNotice(place);
 const patrons=!quit&&learn&&place>0&&place<=3&&ev.kind!=='open'?sponsorResult(place):'';
 const passHtml=ev.kind==='away'&&!quit?stampPassport(ev,place):'';
 if(ev.kind!=='away')C.done[ev.day]=place||tp;C.day+=evDays(ev);C.bump=0;C.hype=0;C.prep=0;sweepFix();saveC();
 const riv=ev.kind==='tour'&&!quit?afterRivals(rivalsHere(),order0,place):'';
 // what follows from the match goes to the inbox, so the result screen stays about the shooting
 if(patrons)post('Sponsors',patrons);if(riv)post('Rivals',riv);if(passHtml)post('Away',passHtml);
 for(const g of newGifts)post('Milestone',`${g.name}: ${giftText(g.fx)}. ${g.id} shelf, ${MILES[g.i][1].toLowerCase()}.`);
 if(scored.length)post('Records',scoreHtml);
 for(const t of risen.match(/<p>.*?<\/p>/g)||[])post('Mastery',t);
 const fresh=had?C.inbox.indexOf(had):(C.inbox||[]).length;saveC();
 const other=changes(was,{train:1});saveC();
 if(sim){const out={name:ev.name,place:ev.kind==='team'?tp:place,of:ev.kind==='team'?`${ev.field} clubs`:ev.field,prize:prize+tprize};M=null;return out}
 const big=ev.kind==='team'?ordinal(tp):ordinal(place),of=ev.kind==='team'?`${ev.field} clubs`:ev.field;
 const inFinal=!quit&&M.fin&&[...M.fin,...M.out].find(q=>q.me);
 const line=quit?'withdrew':inFinal&&!isBia()&&!auto?`${fmt(M.mine,M.ins)} to qualify, ${fmt(inFinal.v,inFinal.ins)} in the\u00a0final`:isBia()?`${raceTime(M.mine)}${auto?', auto-raced':`, ${M.hits} of ${ev.bouts*5} targets`}`:auto?`${fmt(M.mine,M.ins)}, auto-fired`:`${fmt(M.mine,M.ins)} (${M.avg.toFixed(Math.max(2,M.dp))} a shot)`;
 const standings=ev.kind==='team'||quit?null:M.fin?[...M.fin.slice().sort((a,b)=>b.v-a.v||countback(a,b)),...M.out].map(q=>({n:q.name,me:q.me,v:q.v,ins:q.ins})):M.table||order([...M.field.map(o=>({n:o.n,v:o.v,x:o.x,ins:o.ins})),{n:C.name,v:M.mine,x:M.exact,ins:M.ins,me:1}]);
 const podium=ev.kind!=='team'&&place<=3,plot=!quit&&!auto&&!isBia();
 const autoHtml=!auto?'':`<p>Form ${avgText(M.auto.v)}, today ${avgText(M.avg)}.</p>${M.shots?`<ol class="chips">${M.shots.map(v=>`<li class="${v>=M.auto.v+.2?'up':v<=M.auto.v-.4?'down':''}">${v.toFixed(M.dp)}</li>`).join('')}</ol>`:''}`;
 const top3=!quit&&(ev.kind==='team'?tp:place)<=3;
 // the same result as a card to post, written down now while the match is still to hand
 const rank=ev.kind==='team'?tp:place,card=quit?null:{head:world?'WORLD CHAMPION':rank===1?'CHAMPION':rank<=3?'TOP 3':rank<=8&&rank*2<=ev.field?'HONORABLE MENTION':'MATCH RESULTS',head2:CLASSES[C.cls].name,sub:`${ev.name}, season ${C.season}`,name:C.name,big:ordinal(rank),line:`of ${of}, ${line}`,medals:true,
  rows:(standings||[]).slice(0,3).map(q=>[q.n,fmt(q.v,q.ins),!!q.me])};
 openDlg(`${top3?burst(ev.kind==='team'?tp:place):''}<h2 id="dt">${world?'World champion':ev.name}</h2><div class="res">${plot?'<canvas id="plot"></canvas>':''}<div><div class="big">${big}</div><div>of ${of}, ${line}</div><div class="med">${podium?`<i class="medal m${4-place}"></i>${['Gold','Silver','Bronze'][place-1]}`:''}${prize?`${podium?', ':''}${cash(prize)}`:''}</div></div></div>${podiumHTML(standings)}<p class="confline">${confNote(confMoved)}</p>${heartHtml}${goalHtml}${sabHtml}${plot?`<p>${M.note}</p>`:''}${autoHtml}${fresh?`<p class="mailnote">${ic('mail')} ${plural(fresh,'new message')} in your inbox.</p>`:''}${risen?`<p>Difficulty ×${diffX()}. Harder fields, bigger prizes.</p>`:''}${C.up?`<p><b>${goalText()}</b></p>`:''}${teamHtml}${ev.lg?`${lgNote?`<p><b>${lgNote}</b></p>`:''}${tableOf(ev.lg)}`:''}${quit||auto?'':bars(C.stats,gain)}${zeroed?'<p>You sighted in by hand and got it right, which added to your Intel.</p>':''}${other.length?`<h3>Also changed</h3>${changesHTML(other)}`:''}${acts([['go','Continue'],card&&['tlshare','Share card']])}`,'go',true);
 if(plot)drawMini($('plot'),M.g,M.S);
 if(card)on('tlshare',()=>tlShow(card,'chasing-dots-result'));
 on('go',()=>{const news=ev.kind==='team'?`${ordinal(tp)} at the ${ev.name.toLowerCase()}.`:place<=3&&!quit?`${ordinal(place)} at the ${ev.name}.`:riv.trim(),top=!quit&&(ev.kind==='team'?tp:place)<=3;const after=M.talk?.after||0;M=null;charmTalk(top?'good':'rest',seasonOver()?'Finish the season':'Head home',()=>moveOn(news),after)})}
