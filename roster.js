// The squad: who's on it, who's fit, who shoots each discipline, and how a championship result is settled

// how many a club enters in each discipline, you included
const LINEUP={ar10:4,p3:3,rapid:3,pr50:4,r50:4,r300:3,ft:5,hft:4,lr:3,rt:3,sb:4,bia:4};
const lineupSize=(cls=C.cls)=>LINEUP[cls]||3;
// teammates on the books: bigger clubs carry one more, and a youth academy adds a place
const rosterSize=(t=teamOf())=>Math.min(5,(t.tier>1||t.id==='mp'?5:4)+(tu('academy')>=2?1:0));
const AILMENTS={ill:['a cold','flu','a stomach bug','a chest infection','a migraine'],hurt:['a strained shoulder','a sore lower back','a wrist strain','a twisted ankle','an elbow strain']};

// one teammate, rebuilt field by field. Saves and new signings share it, so the order of fields never varies
const mateOf=m=>({n:String(m?.n||'Teammate').slice(0,28),k:num(m?.k,20,110,50),...(m?.u&&{u:String(m.u).slice(0,40)}),...(m?.stand&&{stand:true}),...(m?.from&&{from:String(m.from).slice(0,30)}),
 ...(m?.sp in CLASSES&&{sp:m.sp}),...(m?.out>0&&{out:Math.round(num(m.out,1,12)),why:String(m.why||'a cold').slice(0,24),...(m.inj&&{inj:1})}),...(m?.rust>0&&{rust:Math.round(num(m.rust,1,4))})});
// a teammate's best discipline is part of who they are
const specialtyOf=n=>{const ids=Object.keys(CLASSES);return ids[Math.floor(seeded(worldSeed(),'spec',n)()*ids.length)]};

// every teammate tops out somewhere of their own, so years of practice don't leave a squad all the same.
// Selection trials can take that past 100 (to 105 at most), so mateOf has to keep it. Helping never lowers anyone
const mateTop=n=>86+Math.floor(seeded(worldSeed(),'top',n)()*14)+tu('trials'),growMate=(m,by)=>{m.k=Math.max(m.k,Math.min(mateTop(m.n),m.k+by))};
// over the winter the squad improves, and anyone past their own ceiling slips back towards it
const winterMates=()=>(C.squad||[]).forEach(m=>{if(!m.u&&m.k>mateTop(m.n))m.k=Math.max(mateTop(m.n),m.k-4);else growMate(m,3)});
// the places behind the first two, filled from the club's younger shooters
function reserveMate(t,i){
 const r=seeded(worldSeed(),'reserve',t.id,i,C.season),taken=new Set([NAMES[C.rival],...allRivals().map(q=>NAMES[q.i]),...C.squad.map(m=>m.n)]);
 const n=NAMES[pickShooters(t.land,1,taken,0,r)[0]],off=(t.mates[1]??-6)-2.5*(i-1);
 return mateOf({n,k:clamp(rating()+off+(r()-.5)*6,30,mateTop(n)),sp:specialtyOf(n),stand:t.id==='mp'})}
function fillSquad(){
 if(!onTeam()||!C.squad)return;const t=teamOf(),want=rosterSize(t);
 for(const m of C.squad)if(!m.sp)m.sp=specialtyOf(m.n);
 while(C.squad.length<want)C.squad.push(reserveMate(t,C.squad.length));
 C.squad=C.squad.map(mateOf)}

/* ---------- Who shoots ---------- */
// a stand-in in a player club shoots a little under the weakest real member there could be, whoever's club it is
const standK=()=>clamp(Math.round((typical(stageOf())-FAIRSPAN-7.9)/.026)-3,20,100),mateK=m=>m.stand?standK():m.k;
const formFor=(m,cls=C.cls)=>mateK(m)+(m.sp===cls&&!m.stand?5+2*tu('analyst'):0)-(m.rust?5:0);
// the best fit teammates for the discipline. If there aren't enough, a junior stands in
function teamLineup(cls=C.cls){
 const need=lineupSize(cls)-1,on=C.pick||[],L=C.squad.filter(m=>!m.out).map(m=>({...m,e:formFor(m,cls)})).sort((a,b)=>on.includes(b.n)-on.includes(a.n)||b.e-a.e).slice(0,need),t=teamOf();
 while(L.length<need){const r=seeded(worldSeed(),'standin',C.season,C.week,L.length),taken=new Set(C.squad.map(m=>m.n)),n=NAMES[pickShooters(t.land,1,taken,0,r)[0]],
   own=clamp(rating()+(t.mates[1]??-6)-12+4*tu('academy'),25,95),k=C.team==='mp'?Math.min(own,standK()):own;L.push({n,k,e:k,junior:true})}
 return L}

/* ---------- Health ---------- */
// once a week: people get ill, people get hurt, and people come back
function rosterTick(lines){
 if(!onTeam()||!C.squad)return;const care=PHYSIOCARE[tu('physio')]*(1-.04*tu('gym'));
 for(const m of C.squad){
  if(m.out){if(--m.out<=0){const hurt=m.inj;delete m.out;delete m.why;delete m.inj;if(hurt&&tu('physio')<3)m.rust=hurt&&!tu('physio')?3:2;lines.push(`${m.n} is fit again${m.rust?', but a little rusty':''}.`)}continue}
  if(m.rust&&!--m.rust)delete m.rust;
  if(C.squad.filter(q=>q.out).length>=2)continue; // a club is never left with nobody
  const r=seeded(worldSeed(),'health',C.season,C.week,m.n),v=r(),pick=L=>L[Math.floor(r()*L.length)];
  const ill=.04*care,hurt=.016*care;
  if(v<ill){m.out=r()<.3?2:1;m.why=pick(AILMENTS.ill);lines.push(`${m.n} has ${m.why} and is out for ${plural(m.out,'week')}.`)}
  else if(v<ill+hurt){m.out=Math.max(2,3+Math.floor(r()*4)-tu('physio'));m.why=pick(AILMENTS.hurt);m.inj=1;lines.push(`${m.n} has ${m.why} and will miss about ${m.out} weeks.`)}}
 C.squad=C.squad.map(mateOf)}

/* ---------- Your own body ----------
   Skipping practice costs you: the longer since you last trained, and the more worn out you are, the likelier you pick something up. */
const PASTIMES=new Set(['rest','work','off','pitch','intel','charm','duty','night']); // everything else counts as practice
const AILCUT={ill:.12,hurt:.17};
const ailCut=(q=C)=>q?.ail?AILCUT[q.ail.inj?'hurt':'ill']:0;
const ailOf=o=>o&&o.w>0?{why:String(o.why||'a cold').slice(0,24),w:Math.round(num(o.w,1,12,1)),...(o.inj&&{inj:1})}:null;
function ailRisk(){const idle=Math.min(8,C.idle|0),worn=C.fresh<30?2:C.fresh<55?1.35:1,care=(1-.15*tu('physio'))*(1-.1*tu('gym'))*coachEase('body',.5,.05);
 return {ill:.012*(1+idle*.45)*worn*care,hurt:.005*(1+idle*.6)*worn*care}}
function bodyTick(lines){
 const a=C.ail;C.idle=Math.min(12,(C.idle|0)+1);
 if(a){if(--a.w<=0){C.ail=null;lines.push(`You’re over ${a.why} and back to full strength.`)}return}
 const r=seeded(worldSeed(),'body',C.season,C.week),v=r(),k=ailRisk(),pick=L=>L[Math.floor(r()*L.length)];
 const f=C.dd?DD_ILL:1;
 if(v<k.ill*f){C.ail={why:pick(AILMENTS.ill),w:r()<.35?2:1};lines.push(`You’ve come down with ${C.ail.why}. Your numbers are down ${Math.round(AILCUT.ill*100)}% and practice teaches less for about ${plural(C.ail.w,'week')}. Resting shortens it.`)}
 else if(v<(k.ill+k.hurt)*f){C.ail={why:pick(AILMENTS.hurt),w:Math.max(2,2+Math.floor(r()*3)-(tu('physio')>1?1:0)),inj:1};lines.push(`You’ve picked up ${C.ail.why}. Your numbers are down ${Math.round(AILCUT.hurt*100)}% and practice teaches less for about ${C.ail.w} weeks. Resting shortens it.`)}}
const ailText=()=>`You have ${C.ail.why}: numbers down ${Math.round(ailCut()*100)}%, practice teaches less, about ${plural(C.ail.w,'week')} to go. A day’s rest takes a week off it.`;

/* ---------- Time off, and what matches can teach ---------- */
// every season ends with a fixed drop, before the break can win any of it back
const WEAR=[1,2,3,4,5,6],WEARFLOOR=20;
function wearDown(stage){
 const n=+(WEAR[clamp(stage|0,0,5)]*(1-.1*tu('altitude'))).toFixed(1),cut=(o,by)=>{for(const k in o)o[k]=Math.max(Math.min(o[k],WEARFLOOR),o[k]-by)};
 cut(C.stats,n);cut(C.skill,n);C.ail=null;C.idle=0;return n}
const wearText=n=>`<p><b>Time takes its toll.</b> Every proficiency and skill slips ${n}. Practice wins it back.</p>`;
// match experience teaches fully up to half your cap, and nothing past this share of it
const MATCHTOP=.7;
const matchRoom=v=>clamp((statCap()*MATCHTOP-v)/(statCap()*(MATCHTOP-.5)),0,1)*Math.max(0,1-v/(statCap()+10));

/* ---------- The squad as the player reads it ---------- */
const mateStatus=m=>m.out?`${m.inj?'Injured':'Ill'}: ${m.why}, ${plural(m.out,'week')}`:m.rust?'Back, a bit rusty':'Fit';
function squadHTML(){
 const L=teamLineup(),on=new Set(L.map(m=>m.n)),n=lineupSize(),picked=C.pick||[];
 const rows=C.squad.slice().sort((a,b)=>formFor(b)-formFor(a)).map(m=>`<li class="${m.out?'off':on.has(m.n)?'in':''}"><div><b>${esc(m.n)}</b><span>${[m.sp&&`Best at ${CLASSES[m.sp].short}`,m.from&&`from ${esc(m.from)}`,m.stand&&'stand-in'].filter(Boolean).join(', ')}</span></div><div><b>${Math.round(mateK(m))}</b><span>${mateStatus(m)}</span></div><em>${on.has(m.n)?'Shooting':m.out?'Out':'Reserve'}</em><button type="button" class="word" data-pick="${esc(m.n)}" aria-pressed="${picked.includes(m.n)}" aria-label="Always pick ${esc(m.n)}">${picked.includes(m.n)?'Picked':'Pick'}</button></li>`);
 const juniors=L.filter(m=>m.junior).map(m=>`<li class="in"><div><b>${esc(m.n)}</b><span>Junior stand-in</span></div><div><b>${Math.round(m.k)}</b><span>Covering</span></div><em>Shooting</em></li>`);
 return `<p>${esc(C.club)} enters <b>${n} shooters</b> in ${CLASSES[C.cls].name.toLowerCase()}: you and ${n-1} of your teammates. The coach picks the best fit. Press Pick to keep someone in.</p>
 <ul class="squadlist">${rows.join('')}${juniors.join('')}</ul>
 <details class="sizes"><summary><b>Team sizes by discipline</b></summary>${sheet(['Discipline','Shooters'],Object.entries(CLASSES).map(([id,c])=>[c.name,lineupSize(id)]))}</details>`}
// picking more than a match needs keeps the latest picks
function togglePick(n){const L=C.pick||[];C.pick=L.includes(n)?L.filter(q=>q!==n):[...L,n].slice(-(lineupSize()-1));saveC()}

/* ---------- The championship road ---------- */
// where this result leaves your club. L is the clubs in the order they finished today, yours marked
function teamStage(ev,L,quit){
 const s=ev.stage,r=TEAMROUNDS[s];let table=L;
 if(s===0){ // the local series: points add up over its rounds
  const pts=new Map((C.champs.find(c=>c.t===0)?.L||[]).map(q=>[q[0],q[1]]));
  L.slice(0,8).forEach((q,j)=>pts.set(q.n,(pts.get(q.n)||0)+PTS[j]));for(const q of L)if(!pts.has(q.n))pts.set(q.n,0);
  table=[...pts].map(([n,v])=>({n,v,me:n===C.club})).sort((a,b)=>b.v-a.v||(a.me?-1:b.me?1:0))}
 C.champs=[...C.champs.filter(c=>c.t!==s),{t:s,c:C.cls,L:table.map(q=>[q.n,q.v,q.me?1:0,...(s&&q.ins!=null&&wholeCard()?[q.ins]:[])])}].sort((a,b)=>a.t-b.t);
 const left=s===0?C.cal.filter(e=>e.k===21&&e.d>ev.day&&!(e.d in C.done)).length:0,place=table.findIndex(q=>q.me)+1;
 if(left)C.champs.find(c=>c.t===0).left=left;
 if(left)return {table,place,done:false,after:`${plural(left,'round')} of the local series to come.`};
 let after='';const won=place===1&&!quit,through=place<=r.need&&!(quit&&s>0);
 if(won){C.teamTitles[r.key]++;award(r.key);after=`${esc(C.club)} are ${r.champs}. `}
 if(s===3){C.teamQ=4;if(!won)after='The cup went to another club this year.'}
 else if(through){C.teamQ=s+1;bookTeamWeeks();after+=C.teamQ===3&&!C.cal.some(e=>e.k===24)?'There’s no date left for the Continental Cup this season.':`You’re through to the ${TEAMROUNDS[s+1].name}.`}
 else{C.teamOut=true;C.cal=C.cal.filter(e=>!(e.k>20&&e.k<25&&e.d>ev.day));after=s===2?'The title went elsewhere this year.':'Your club’s run at the championship ends here this season.'}
 return {table,place,done:true,after}}
/* ---------- Changing clubs part way ----------
   The championship belongs to clubs, not shooters. You carry on into later rounds only if the club you move to was
   still in it before you arrived, whatever your old one had won, and a player club can't be joined part way. */
// the round you'd shoot next if you joined t today, or null if there'd be none
function roundFor(t){
 const last=C.champs.at(-1); // they're kept in round order
 if(!last||t.id==='mp')return null;
 const at=c=>c.L.findIndex(q=>q[0]===t.name);
 if(at(last)<0)return null;
 const left=last.t===0&&last.left?C.teamOut?SERIESDAYS.filter(d=>d>C.day).length:last.left:0;
 if(left) // the local series is still going: could they still make the places?
  return last.L[at(last)][1]+left*PTS[0]>=(last.L[TEAMROUNDS[0].need-1]?.[1]??0)?0:null;
 const q=last.t+1;
 if(q>3||C.champs.some(c=>at(c)>=TEAMROUNDS[c.t].need))return null;
 return !C.teamOut||TEAMDAY[q]>C.day?q:null} // once you're out, a round that has been and gone stays gone
// the clubs you meet in a team round: those who came through the last one, then others. A club that's gone out stays out
function rivalClubs(ev){
 if(ev.stage===3)return cupClubs();
 if(ev.kind!=='team')return CLUBS;
 if(!ev.stage) // the series is the same clubs every round, whichever of them you're shooting for by then
  return [...new Set([...(C.champs.find(c=>c.t===0)?.L||[]).map(q=>q[0]),...CLUBS])];
 const past=C.champs.filter(c=>c.t<ev.stage),out=new Set(past.flatMap(c=>c.L.slice(TEAMROUNDS[c.t].need).map(q=>q[0]))),
  through=(past.find(c=>c.t===ev.stage-1)?.L||[]).slice(0,TEAMROUNDS[ev.stage-1].need).map(q=>q[0]);
 return [...new Set([...through,...CLUBS,...ALLLANDS().flatMap(l=>landClubs(l).map(c=>c.name))])].filter(n=>!out.has(n))}
// who turns out against you at the Continental Cup: the strongest clubs from other parts of the world
const cupClubs=()=>shuffled(ALLLANDS().filter(l=>l!==homeLand()),seeded(worldSeed(),'cup',C.season)).slice(0,11).map((l,i)=>landClubs(l)[i%2?6:7].name);

// what a team result pays you. w is how much the day matters
function teamPrize(place,w){if(!(place>=1&&place<=3))return 0;
 return Math.round([40,70,130,240][C.tier]*PAYCUT*w*[1,.6,.35][place-1]*(1+.5*chemX())*(1+gearFx('prize')/100)*(1+.25*C.scene)*(1+.08*tu('desk')+.1*tu('foundation'))*payX()/5)*5}
const TEAMWEIGHT=ev=>ev.kind==='team'?[1,3,4,5][ev.stage]:ev.kind==='league'?.5:ev.kind==='open'?.6:1;
