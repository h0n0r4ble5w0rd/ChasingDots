// Time: a season is 100 days and everything you do takes some of them. Pay, fees and recovery still settle every seventh day
const SEASON=100,TOURDAY={3:18,6:42,9:68,12:97},TEAMDAY=[8,55,80,89],SERIESDAYS=[8,26,35],TEAMLEN=[1,2,3,3];
const INTENSITY=[{name:'Light',add:-1,yld:.9,tire:4},{name:'Steady',add:0,yld:1,tire:6},{name:'Hard',add:2,yld:1.12,tire:8}];
const weekOf=d=>Math.floor((Math.min(d,SEASON)-1)/7)+1;

/* ---------- The calendar: {d: day it starts, k: what it is}. k is 3 to 12 for the season tour, -1 to -3 a league, 21 to 23 the championship ---------- */
const byDay=(a,b)=>a.d-b.d;
const baseCal=(season,seed)=>[...Object.entries(TOURDAY).map(([k,d])=>({d,k:+k})),...fixtures(season,seed)].sort(byDay);
const roomOf=e=>TOURDAY[e.k]?[e.d-1,e.d+3]:optional(e)?spanFix(e):[e.d,e.d+2]; // the days it can take up, travel included
// the free run of days nearest the one asked for, with a day or two to breathe on each side
function findSlot(cal,target,from,len=3,gap=2){
 const t=Math.round(Math.max(from,Math.min(target,SEASON-len+1)));
 for(let o=0;o<SEASON;o++)for(const d of o?[t+o,t-o]:[t]){
  if(d<from||d+len-1>SEASON)continue;
  if(cal.every(e=>{const [a,b]=roomOf(e);return d+len-1+gap<a||d-gap>b}))return d}
 return null}
// saves from the week-by-week game
function calFromWeeks(plan,week,done,season,seed){
 const n=plan.length,cal=baseCal(season,seed),at={};
 plan.forEach((k,i)=>{if(!k)return;if(TOURDAY[k]){at[i+1]=TOURDAY[k];return}
  const d=findSlot(cal,(i+.5)/n*SEASON,1)??SEASON;cal.push({d,k});cal.sort(byDay);at[i+1]=d});
 const out={};for(const w in at){if(done[w]!=null)out[at[w]]=done[w];else if(+w<week)out[at[w]]=0}
 let day=at[week];
 if(day==null||day in out){day=Math.round((week-1)/n*SEASON)+1;
  for(const e of cal){if(e.d in out)day=Math.max(day,e.d+3);else{day=Math.min(day,Math.max(1,e.d-1));break}}}
 return {cal,done:out,day:Math.max(1,Math.min(SEASON,day))}}

/* ---------- What's coming ---------- */
const pending=()=>C.cal.find(e=>!(e.d in C.done));
const tripOf=ev=>ev.land&&farness(ev.land)>0?1:0; // a foreign range costs a day each way
const lenOf=ev=>ev.kind==='fix'?ev.days:ev.kind==='team'?TEAMLEN[ev.stage]:ev.kind==='league'?2:ev.final?3:2;
const nextEv=()=>{if(C.off)return null;const x=pending();return x?evAt(x):null};
// the next competition that will happen with or without you: free days run up to it, and optional dates don't count
const mustEv=()=>{if(C.off)return null;const x=C.cal.find(e=>!optional(e)&&!(e.d in C.done));return x?evAt(x):null};
const freeDays=()=>{const e=mustEv();return Math.max(0,e?e.day-e.trip-C.day:SEASON+1-C.day)};
// routines stop short of the next optional date, so you can decide about it
const gapDays=()=>{const x=nextFix();return Math.max(0,Math.min(freeDays(),x?x.d-C.day:999))};
const evNow=()=>{const e=nextEv();if(!e)return null;return (e.kind==='fix'||e.kind==='open'?e.day<=C.day:!freeDays())?e:null};
const evDays=ev=>ev.kind==='away'?ev.len+2*ev.trip:Math.max(1,ev.day+ev.len+ev.trip-C.day);
const seasonOver=()=>!C.off&&!pending()&&C.day>SEASON;

/* ---------- Days passing ---------- */
// kept coaches are paid after the one on hire, the biggest bonus first. They never leave: unpaid ones give half
function payKept(lines){const was=C.unpaid||[],short=[];
 for(const q of staffOf().filter(q=>C.staff.includes(q.id)).sort((a,b)=>b.all-a.all)){const fee=coachFee(q);if(C.money>=fee)C.money-=fee;else short.push(q.id)}
 C.unpaid=short;const names=ids=>andList(ids.map(coachName)),lost=short.filter(id=>!was.includes(id)),back=was.filter(id=>!short.includes(id)&&C.staff.includes(id));
 if(lost.length)lines.push(`You couldn’t pay ${names(lost)}. They stay on at half strength, without their perks, until you can.`);
 if(back.length)lines.push(`${names(back)} ${back.length>1?'are':'is'} paid again and back to full strength.`)}
function weekTick(){ // what settles every seventh day
 const lines=[];
 C.money+=tier().pay+grant()+PSHOP[tu('pshop')];
 const co=coachNow();if(co){if(C.money>=co.pay)C.money-=co.pay;else{C.coach=null;lines.push(`You couldn’t pay ${co.name}, who has left.`)}}
 payKept(lines);
 if(co&&C.coach){const was=C.bond;C.bond=clamp(C.bond+1,0,12);if(was<12&&C.bond===12)lines.push(`You and ${co.name} are fully bonded. You can keep them for good under People.`)}else C.bond=0;
 if(onTeam()){const t=teamOf();if(C.dd){}else if(t.dues>0&&C.money<duesOf(t)){lines.push(`You couldn’t cover the dues at ${C.club}, so you’re back at your home club.`);joinTeam(clubOf('home'))}else C.money-=duesOf(t);
  if(!C.dd&&C.trained!==C.week-1){const d=chemDrop(),was=C.chem;C.chem=Math.max(Math.min(C.chem,Math.max(10,floorOf())),C.chem-d);
   if(was>=CHEMLOW&&C.chem<CHEMLOW)lines.push(`Chemistry at ${C.club} has slipped to ${C.chem}. Time with the squad would help.`)}}
 sponsorTick(lines);
 ddRentDue(lines);
 if(C.offer&&--C.offer.left<=0)C.offer=null;
 synergyTick();weeklyClub();rosterTick(lines);bodyTick(lines);lines.push(challengeTick());
 C.fresh=clamp(C.fresh+weekFresh(),0,100);driftRivals();
 return lines}
function catchUp(then){ // settle any weeks that have gone by, then let whatever happened in them happen
 sweepFix();let n=0;const lines=[];
 while(C.week<weekOf(C.day)){C.week++;n++;lines.push(...(C.off?offTick():weekTick()))}
 for(const t of lines.filter(Boolean))note(t,0,'Week');
 if(!n){saveC();then();return}
 const pops=newUnlocks();pops.forEach(t=>post('Unlocked',t,!PILOT));saveC();
 const events=k=>{if(k>0)rollEvent(()=>events(k-1));else then()};
 const happen=()=>{if(C.off){then();return}if(!rivalCalls(()=>events(Math.min(n,2)-1)))events(Math.min(n,2))};
 if(PILOT){PILOT.notes.push(...pops);happen()}
 else if(pops.length){openDlg(`<h2 id="dt">New ground</h2>${pops.map(m=>`<p>${m}</p>`).join('')}${acts([['go','Good']])}`,'go');on('go',happen)}else happen()}
function arrive(){ // where you land once the days have passed
 if(C.off){if(C.day>SEASON)offEnd(true);else hub();return}
 if(seasonOver())seasonEnd();else hub()}
const moveOn=news=>{C.news=news;saveC();catchUp(arrive)};
const passDays=(n,news)=>{C.day+=n;moveOn(news)};

/* ---------- Everything you can spend days on ---------- */
const WAGE=()=>paid(55+C.tier*15);
// an evening or a sheet of homework teaches less the more you already know, so neither can be crammed in one season
const study=k=>1-C.skill[k]/110;
const TIP={b:'Your breathing is where the points are leaking.',c:'Let’s quiet that front sight down.',s:'You tighten up when it matters. We work on that.',e:'You tire too fast. Economy first.',
 prone:'Lying down should be free points. Let’s collect them.',kneel:'Your knee position needs building from the heel up.',stand:'Standing is where matches are lost. More time on your feet.',move:'You’re slow between shots. We work on that.'};
const workPay=()=>Math.round(WAGE()*(C.off?1.2:.6)/5)*5,REST=15,restGain=()=>C.dd?DD_REST:REST;
// what a drill is worth after the session limit, and whether that limit is what's holding it back
const atCap=k=>`${STAT[k]||SKILL[k]} is at your cap of ${capFor(k)}.`;
const gainText=(g,days,k)=>{const up=m=>Math.min(roomFor(k),taper(g(m),limitFor(k,days,m))).toFixed(1),cap=limitFor(k,days);
 return full(k)?atCap(k):g(1)<.05?'This can’t teach you any more for now.':`Do it well for up to +${up(1)}, or +${up(C.off?.6:.25)} from routine practice.${g(1)>cap*KNEE?` A session this long can add ${+cap.toFixed(1)} at most.`:''}`};
// "up to +1.2 Breathing, +0.6 Prone and +0.9 Balance": what a task is worth after the session limit
const pairText=(parts,days)=>{const open=parts.filter(([,k])=>!full(k)),shut=parts.filter(([,k])=>full(k)).map(([,k])=>atCap(k)).join(' ');
 const at=m=>andList(open.map(([name,k,g])=>`+${Math.min(roomFor(k),taper(g(m),limitFor(k,days,m))).toFixed(1)} ${name}`));
 return !open.length?`${shut} This can’t teach you any more until your cap rises.`:`Do it well for up to ${at(1)}, or ${at(C.off?.6:.25)} from routine practice.${shut?' '+shut:''}`};
function actOf(id){
 if(ORDER.includes(id)){const T=TASKS[id],k=T.skill,two=T.also,x=exercise(taskPlay(id)),pair=[[id,LEAD],[two,ALSO]];
  return {id,name:STAT[id],icon:statIcon(id),base:2,levels:true,sub:`Builds ${STAT[id]}, some ${STAT[two]} and ${SKILL[k]}. This time: ${x.name.toLowerCase()}.`,text:x.text,keys:{nofire:x.nofire},value:()=>`${Math.round(C.stats[id])}, ${SKILL[k]} ${Math.round(C.skill[k])}`,
  best:(sh,days)=>pairText([...pair.map(([q,w])=>[STAT[q],q,m=>gainOf(q,m)*sh*w]),[SKILL[k],k,m=>gainSkill(k,m)*sh*PAIRED]],days),
  run:(m,sh)=>{for(const [q,w] of pair)C.stats[q]=clamp(C.stats[q]+gainOf(q,m)*sh*w,1,statCap());trainSkill(k,gainSkill(k,m)*sh*PAIRED);taskDone(id)},
  play:x.play,mark:x.mark}}
 // a way back when the belief has gone: five quiet shots, the way you first learned them
 if(id==='basics'){const x=exercise('b');return {id,name:'Back to basics',icon:'c',days:2,tire:6,playName:'Shoot the five',autoName:'Just go through the motions',sub:'Wins back confidence.',value:()=>`Confidence ${confOf()}, ${confWord(confOf()).toLowerCase()}`,
  text:`Nothing on the line and nobody watching. Five slow shots, the way you first learned them. ${x.text}`,keys:{nofire:x.nofire},play:x.play,mark:x.mark,
  lock:()=>confOf()>=BASICS_TOP?`You believe in your shooting well enough. This is for when confidence is under ${BASICS_TOP}.`:'',
  best:()=>`Worth ${4+tu('mind')} to ${16+tu('mind')} confidence, up to ${BASICS_TOP}. You’re at ${confOf()}.`,run:m=>{C.conf=Math.round(clamp(confOf()+4+12*(m??.25)+tu('mind'),0,Math.max(confOf(),BASICS_TOP)))}}}
 if(C.dd&&['squad','duty','night'].includes(id))return null;
 if(id==='squad')return {id,name:C.off?'Team practice':'Squad session',icon:'team',base:2,levels:true,doName:'Train with the squad',value:()=>`Chemistry ${C.chem}`,
  text:`You train with ${(C.squad||[]).map(m=>esc(m.n)).join(' and ')} at ${esc(C.club)}, working on your four weakest proficiencies. A stronger squad pulls you along, and the time together builds chemistry.`,
  best:sh=>`It falls on your ${andList(weakest(4).map(k=>STAT[k].toLowerCase()))}.`,
  run:(m,sh)=>{ensureClub();const top=Math.max(...C.squad.map(q=>q.k));for(const k of weakest(4))C.stats[k]=clamp(C.stats[k]+gainOf(k,.55)*(.7+top/160)*teamOf().train*sh,1,statCap());
   C.chem=clamp(C.chem+Math.round(10*teamOf().rate*(1+gearFx('chem')/100)*charmX()*sh*2),0,100);C.squad.forEach(q=>growMate(q,1.2*sh));C.trained=C.week;clubPoints(2);if(C.off)C.off.practiced++}};
 if(id==='duty')return onTeam()?{id,name:'Club duty',icon:'team',days:2,tire:8,doName:'Put in the two days',value:()=>`${plural(C.tpts|0,'club point')}`,
  text:`You set up the range, clean the club rifles and take the juniors through their shots. ${esc(C.club)} notices: 4 club points toward upgrades, a little chemistry, and your least experienced teammate learns from you.`,
  run:()=>{ensureClub();clubPoints(4);bond(3);const m=C.squad.slice().sort((a,b)=>a.k-b.k)[0];if(m&&!m.stand)growMate(m,1.5);C.trained=C.week}}:null;
 if(id==='night'){const cost=NIGHTCOST[C.tier];return onTeam()?{id,name:'Team night',icon:'charm',days:1,tire:6,doName:`Pay ${cash(cost)}`,value:()=>`${cash(cost)}, chemistry ${C.chem}`,
  text:`Food, a long table and nothing about scores. It costs ${cash(cost)}, and it’s the quickest way to pull a squad together. 1 club point too.`,
  lock:()=>C.money<cost?`You need ${cash(cost)}.`:'',run:()=>{C.money-=cost;bond(11*(1+.1*tu('social')));clubPoints(1);C.trained=C.week}}:null}
 if(id==='partner'){const r=partner(),n=r&&NAMES[r.i];return r&&{id,name:`Train with ${n.split(' ')[0]}`,icon:'vs',base:2,levels:true,doName:'Spend the session',value:()=>'A rival turned partner',
  text:`You’ve shot against each other long enough to be honest. ${esc(n)} watches your four weakest proficiencies, and you learn how they set up.`,
  best:()=>`It falls on your ${andList(weakest(4).map(k=>STAT[k].toLowerCase()))}.`,
  run:(m,sh)=>{for(const k of weakest(4))C.stats[k]=clamp(C.stats[k]+gainOf(k,.6)*(1+.05*r.lv)*sh,1,statCap());gainSoc('intel',4*sh);feelUp(r,5);r.heat=Math.max(0,r.heat-10)}}}
 if(id==='lesson'){const co=leadCoach();if(!co)return null;const cost=coachFee(co);return {id,name:'Private lesson',icon:'lesson',days:3,tire:16,doName:`Pay ${cash(cost)}`,value:()=>`${cash(cost)} with ${co.name.split(' ')[0]}`,
  text:`${co.name} gives you three days on your four weakest proficiencies. It costs ${cash(cost)} on top of the weekly fee${co.id===C.coach?' and deepens your bond':''}.`,
  lock:()=>C.money<cost?`You need ${cash(cost)}.`:'',run:()=>{C.money-=cost;for(const k of weakest(4))C.stats[k]=clamp(C.stats[k]+gainOf(k,.8)*.7,1,statCap());if(co.id===C.coach)C.bond=clamp(C.bond+1,0,12)}}}
 // homework takes turns between reading groups at the desk and shooting in odd conditions
 if(id==='intel'){const drill=taskPlay(id)!=='flow',x=drill?exercise('adp'):null,days=2,learn=m=>(m==null?1:.75+3.25*m)*study('intel');
  return {id,name:'Range homework',icon:'intel',days,tire:drill?10:5,sub:`Builds Intel and Adaptability. This time: ${drill?x.name.toLowerCase():'groups at the desk'}.`,value:()=>`Intel ${Math.floor(soc('intel'))}, Adaptability ${Math.round(C.skill.adp)}`,
  text:drill?x.text:'Five groups, each off center. Each grid square is 2 clicks, and you pick the dialing that brings the group home.',
  ...(drill?{keys:{nofire:x.nofire},play:x.play,mark:x.mark}:{playName:'Work through the groups',autoName:'Just read up',flow:homework}),
  run:(m,sh)=>{gainSoc('intel',learn(m));trainSkill('adp',gainSkill('adp',m??.25)*days/7*PAIRED);taskDone(id)}}}
 if(id==='charm')return {id,name:'Clubhouse evening',icon:'charm',days:1,tire:3,playName:'Stay for the evening',autoName:'Just show your face',flow:evening,sub:'Builds Charm and Adaptability.',value:()=>`Charm ${Math.floor(soc('charm'))}, Adaptability ${Math.round(C.skill.adp)}`,
  text:'A few hours among the people you shoot with and against. How you handle them builds your Charm.',run:m=>{gainSoc('charm',(m==null?.6:.45+1.9*m)*study('charm'));trainSkill('adp',gainSkill('adp',m??.25)/7*PAIRED)}};
 if(id==='camp')return {id,name:'Training camp',icon:'peak',days:5,tire:28,doName:'Go to camp',value:()=>`${cash(CAMP[C.tier])}, everything moves`,
  text:`Five days on all eight proficiencies and your two weakest skills. It costs ${cash(CAMP[C.tier])} and a lot of freshness.`,lock:()=>C.money<CAMP[C.tier]?`You need ${cash(CAMP[C.tier])}.`:'',
  run:()=>{C.money-=CAMP[C.tier];for(const k of ORDER)C.stats[k]=clamp(C.stats[k]+gainOf(k,.33),1,statCap());for(const k of CRAFT.slice().sort((a,b)=>C.skill[a]-C.skill[b]).slice(0,2))trainSkill(k,gainSkill(k,.36))}};
 if(id==='pitch'){if(C.off)return null;let got=0;return {id,name:'Seek sponsors',icon:'charm',days:2,tire:6,doName:'Do the rounds',value:()=>`${C.sponsors.length} of ${plural(sponsorSlots(),'slot')} filled`,
  text:'Two days of calls, visits and handshakes. The higher your Charm, the more people you meet and the bigger they are.',
  lock:()=>isLocked('sponsors')?needText('sponsors'):C.deals.length>=MAXDEALS?'Answer the offers you already have first.':'',news:()=>got?`You came back with ${plural(got,'sponsorship offer')}.`:'Nobody bit this time.',run:()=>{got=findDeals(1+(soc('charm')>=50?1:0)+(Math.random()<soc('charm')/200?1:0))}}}
 if(id==='work')return {id,name:'Extra shifts',icon:'work',days:3,tire:12,repeat:true,doName:'Work the shifts',value:()=>`Earns ${cash(workPay())}`,
  text:`Three days of shifts. You earn ${cash(workPay())}.`,run:()=>{C.money+=workPay()}};
 if(id==='rest')return {id,name:'Rest',icon:'rest',days:1,tire:0,repeat:true,doName:'Rest for a day',value:()=>`+${restGain()} freshness`,
  text:`A quiet day brings back ${restGain()} freshness.`,run:()=>{C.fresh=clamp(C.fresh+restGain(),0,100)}};
 if(id==='cold')return {id,name:'Mountain weekend',icon:'peak',days:2,value:()=>'Mini game, prize money',go:()=>{cbCareer=true;menu()}};
 if(id==='off')return canTakeOff()?{id,name:'Take the year off',icon:'rest',days:1,value:()=>'Train with no matches',go:offDlg}:null;
 return null}
// intensity changes the length; a staff planner at its best takes a day off the longer ones
const fullDays=(a,i)=>a.levels?clamp(a.base+INTENSITY[i].add,1,5):a.days;
const daysOf=(a,i)=>a.levels&&tu('planner')>=3?Math.max(1,fullDays(a,i)-1):fullDays(a,i);
const shareOf=(a,i)=>a.levels?fullDays(a,i)*INTENSITY[i].yld/7:1; // of what a whole week of it used to teach
const tireOf=(a,i)=>tire(a.levels?INTENSITY[i].tire*fullDays(a,i):a.tire|0);

/* do it: m is how well it went, 0 to 1, or null for things that can't be played */
function spendOn(a,i,m){
 const days=daysOf(a,i),cost=tireOf(a,i),was=snap();
 offStreak=C.off&&C.off.last===a.id&&a.id!=='rest'&&a.id!=='work'?Math.min(2,C.off.streak+1):0;
 const before=numbersNow();a.run(m,shareOf(a,i));limitSession(before,fullDays(a,i),a.play?m:1);C.fresh=clamp(C.fresh-cost,0,100);if(a.levels)C.tut.first=1;
 if(!PASTIMES.has(a.id))C.idle=0;if(a.id==='rest'&&C.ail&&--C.ail.w<=0)C.ail=null;
 if(C.off){C.off.streak=offStreak;C.off.last=a.id}offStreak=0;
 const L=changes(was).filter(q=>q[0]!=='Freshness'),news=a.news?a.news():`${plural(days,'day')} later: ${L.map(([n,d,money])=>`${n} ${d>0?'+':'−'}${money?cash(Math.abs(d)):+Math.abs(d).toFixed(1)}`).join(', ')||(a.id==='rest'?'freshness back':'a little practice')}.`;
 C.day+=days;sweepFix();saveC();return {was,news}}

function sessionDlg(id,level){
 const a=actOf(id);if(!a){hub();return}
 if(a.go){a.go();return}
 const free=freeDays(),fits=j=>daysOf(a,j)<=free,e=nextFix()?evAt(nextFix()):mustEv(),until=e?`the ${e.name}`:'the season ends';
 let i=level??C.intensity;if(!fits(i))i=[2,1,0].find(fits)??0;
 offStreak=C.off&&C.off.last===a.id&&a.id!=='rest'&&a.id!=='work'?Math.min(2,C.off.streak+1):0;
 const days=daysOf(a,i),sh=shareOf(a,i),cost=tireOf(a,i),co=leadCoach(),played=a.play||a.flow,best=a.best?a.best(sh,fullDays(a,i)):'',streak=offStreak;offStreak=0;
 const lock=a.lock?.()||(days>free?`This takes ${plural(days,'day')} and you have ${plural(free,'day')} free.`:''),off=lock?' disabled':'';
 const miss=C.off?[]:C.cal.filter(x=>optional(x)&&!(x.d in C.done)&&x.d>=C.day&&x.d<C.day+days).map(x=>evAt(x).name);
 openDlg(`<h2 id="dt">${a.name}</h2>${a.sub?`<p class="said">${a.sub}</p>`:''}<p>${a.text}</p>
 ${a.levels?`<fieldset class="levels"><legend>Intensity</legend>${INTENSITY.map((q,j)=>`<button type="button" class="word" data-int="${j}" aria-pressed="${j===i}"${fits(j)?'':' disabled'}><b>${q.name}</b><span>${plural(daysOf(a,j),'day')}</span></button>`).join('')}</fieldset>`:''}
 <p class="take"><b>${plural(days,'day')}${cost?`, ${cost} freshness`:''}.</b> ${cost?`You have ${C.fresh}, so this leaves ${Math.max(0,C.fresh-cost)}. `:id==='rest'?`You have ${C.fresh}. `:''}${best}${streak?` Doing it again pays ${streak*10}% more.`:''}</p>
 ${miss.length&&!lock?`<p class="lock">You’d miss the ${miss.join(' and the ').toLowerCase()}.</p>`:''}
 ${C.fresh<30&&a.id!=='rest'&&a.id!=='work'?'<p class="lock">You’re too tired to learn much. Rest first.</p>':''}${co&&ORDER.includes(id)&&!full(id)&&weakest(1)[0]===id?`<div class="tip">${portrait(co.face)}<p><b>${co.name}</b> ${TIP[id]}</p></div>`:''}${lock?`<p class="lock">${lock}</p>`:''}
 <div class="acts">${played?`<button class="go" id="go"${off}>${a.playName||'Do the drill'}</button><button class="alt" id="auto"${off}>${a.autoName||'Routine practice'}</button>`:`<button class="go" id="go"${off}>${a.doName}</button>`}${(a.levels||a.repeat)&&!lock&&gapDays()>=days*2?`<button class="alt" id="rep">${a.id==='rest'?'Rest':'Keep at it'} until ${until}</button>`:''}<button class="alt" id="no" data-esc="1">Back</button></div>`,lock?'no':'go');
 on('no',hub);
 $('dlg').querySelectorAll('[data-int]').forEach(b=>b.onclick=()=>{audio();C.intensity=+b.dataset.int;saveC();playSound('click');keepScroll(()=>sessionDlg(id,C.intensity))});
 const routine=()=>{const r=spendOn(a,i,a.flow?null:C.off?.6:.25);moveOn(r.news)};
 on('go',()=>{if(lock)return;if(!played){routine();return}
  const done=score=>{const q=clamp(score,0,1),r=spendOn(a,i,C.off&&!a.flow?Math.max(.6,.3+.7*q):q);
   openDlg(`<h2 id="dt">${a.name}</h2><div class="res"><div><div class="big">${Math.round(q*100)}</div><div>out of 100</div></div><div>${changesHTML(changes(r.was))}</div></div>${acts([['go','Continue']])}`,'go');on('go',()=>moveOn(r.news))};
  if(a.flow){a.flow(done);return}
  const {st,opt}=a.play();st.ring=ringNow();st.quit=()=>{shut();hub()};st.quitText='Leave the drill';st.done=r=>done(a.mark(r));
  st.opt={...opt,arms:60+.4*C.fresh};begin(st,st.opt);shut()});
 on('auto',()=>{if(!lock)routine()});
 on('rep',()=>{const had=!!C.offer;runRoutine(()=>({id,i}),{quality:a.flow?null:C.off?.6:.25,stop:()=>C.offer&&!had?'A team wants an answer.':urgent()||(a.levels&&C.fresh<30?'You’re too tired to keep going.':'')})})}

/* ---------- Running days by routine ---------- */
let PILOT=null;
const urgent=()=>C.challenge&&C.challenge.left<=1?'A title challenge needs an answer.':'';
// pick() names the next thing to do, or null when there's nothing left
function runRoutine(pick,{quality,stop=urgent}){
 const from=C.day,season=C.season,was=snap(),did={};let why='',n=0;PILOT={notes:[]};
 while(n<140){
  if(n&&(why=stop()))break;
  if(n&&todayFix()){why=`The ${evAt(todayFix()).name.toLowerCase()} is today.`;break}
  const p=pick();if(!p)break;const a=actOf(p.id);if(!a||daysOf(a,p.i)>(C.off?freeDays():gapDays())||a.lock?.())break;
  spendOn(a,p.i,quality);n++;did[a.name]=(did[a.name]||0)+1;
  let done=false;catchUp(()=>done=true);if(!done||C.season!==season)break}
 const {notes}=PILOT,days=C.day-from;PILOT=null;if(!n){hub();return}
 C.news=`${plural(days,'day')} went by.`;saveC();if(!seasonOver()&&!(C.off&&C.day>SEASON))hub();
 openDlg(`<h2 id="dt">${plural(days,'day')} later</h2>${why?`<p><b>${why}</b></p>`:''}<ul class="log">${Object.entries(did).map(([k,v])=>`<li><b>${k}</b><span>${plural(v,'time')}</span></li>`).join('')}</ul>${changesHTML(changes(was))}${notes.length?`<h3>Along the way</h3>${notes.map(t=>`<p>${t}</p>`).join('')}`:''}${acts([['go','Good']])}`,'go');on('go',arrive)}
const restUp=()=>runRoutine(()=>(C.off?freeDays():gapDays())?{id:'rest',i:1}:null,{quality:null});
