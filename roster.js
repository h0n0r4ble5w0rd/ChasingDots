// The squad: who's on it, who's fit, who shoots each discipline, and how a championship result is settled

// how many a club enters in each discipline, you included
const LINEUP={ar10:4,p3:3,rapid:3,pr50:4,r50:4,r300:3,ft:5,hft:4,lr:3,rt:3,sb:4,bia:4};
const lineupSize=(cls=C.cls)=>LINEUP[cls]||3;
// teammates on the books: bigger clubs carry one more, and a youth academy adds a place
const rosterSize=(t=teamOf())=>Math.min(5,(t.tier>1||t.id==='mp'?5:4)+(tu('academy')>=2?1:0));
const AILMENTS={ill:['a cold','flu','a stomach bug','a chest infection','a migraine'],hurt:['a strained shoulder','a sore lower back','a wrist strain','a twisted ankle','an elbow strain']};

// one teammate, rebuilt field by field. Saves and new signings share it, so the order of fields never varies
const mateOf=m=>({n:String(m?.n||'Teammate').slice(0,28),k:num(m?.k,20,100,50),...(m?.u&&{u:String(m.u).slice(0,40)}),...(m?.stand&&{stand:true}),...(m?.from&&{from:String(m.from).slice(0,30)}),
 ...(m?.sp in CLASSES&&{sp:m.sp}),...(m?.out>0&&{out:Math.round(num(m.out,1,12)),why:String(m.why||'a cold').slice(0,24),...(m.inj&&{inj:1})}),...(m?.rust>0&&{rust:Math.round(num(m.rust,1,4))})});
// a teammate's best discipline is part of who they are
const specialtyOf=n=>{const ids=Object.keys(CLASSES);return ids[Math.floor(seeded(worldSeed(),'spec',n)()*ids.length)]};

// the places behind the first two, filled from the club's younger shooters
function reserveMate(t,i){
 const r=seeded(worldSeed(),'reserve',t.id,i,C.season),taken=new Set([NAMES[C.rival],...allRivals().map(q=>NAMES[q.i]),...C.squad.map(m=>m.n)]);
 const n=NAMES[pickShooters(t.land,1,taken,0,r)[0]],off=(t.mates[1]??-6)-2.5*(i-1);
 return mateOf({n,k:clamp(rating()+off+(r()-.5)*6,30,98),sp:specialtyOf(n),stand:t.id==='mp'})}
function fillSquad(){
 if(!onTeam()||!C.squad)return;const t=teamOf(),want=rosterSize(t);
 for(const m of C.squad)if(!m.sp)m.sp=specialtyOf(m.n);
 while(C.squad.length<want)C.squad.push(reserveMate(t,C.squad.length));
 C.squad=C.squad.map(mateOf)}

/* ---------- Who shoots ---------- */
const formFor=(m,cls=C.cls)=>m.k+(m.sp===cls?5+2*tu('analyst'):0)-(m.rust?5:0);
// the best fit teammates for the discipline. If there aren't enough, a junior stands in
function teamLineup(cls=C.cls){
 const need=lineupSize(cls)-1,L=C.squad.filter(m=>!m.out).map(m=>({...m,e:formFor(m,cls)})).sort((a,b)=>b.e-a.e).slice(0,need),t=teamOf();
 while(L.length<need){const r=seeded(worldSeed(),'standin',C.season,C.week,L.length),taken=new Set(C.squad.map(m=>m.n)),n=NAMES[pickShooters(t.land,1,taken,0,r)[0]],
   k=clamp(rating()+(t.mates[1]??-6)-12+4*tu('academy'),25,95);L.push({n,k,e:k,junior:true})}
 return L}

/* ---------- Health ---------- */
// once a week: people get ill, people get hurt, and people come back
function rosterTick(lines){
 if(!onTeam()||!C.squad)return;const care=1-.2*tu('physio');
 for(const m of C.squad){
  if(m.out){if(--m.out<=0){const hurt=m.inj;delete m.out;delete m.why;delete m.inj;if(hurt&&tu('physio')<3)m.rust=hurt&&!tu('physio')?3:2;lines.push(`${m.n} is fit again${m.rust?', but a little rusty':''}.`)}continue}
  if(m.rust&&!--m.rust)delete m.rust;
  if(C.squad.filter(q=>q.out).length>=2)continue; // a club is never left with nobody
  const r=seeded(worldSeed(),'health',C.season,C.week,m.n),v=r(),pick=L=>L[Math.floor(r()*L.length)];
  const ill=.04*care,hurt=.016*care;
  if(v<ill){m.out=r()<.3?2:1;m.why=pick(AILMENTS.ill);lines.push(`${m.n} has ${m.why} and is out for ${plural(m.out,'week')}.`)}
  else if(v<ill+hurt){m.out=Math.max(2,3+Math.floor(r()*4)-tu('physio'));m.why=pick(AILMENTS.hurt);m.inj=1;lines.push(`${m.n} has ${m.why} and will miss about ${m.out} weeks.`)}}
 C.squad=C.squad.map(mateOf)}

/* ---------- The squad as the player reads it ---------- */
const mateStatus=m=>m.out?`${m.inj?'Injured':'Ill'}: ${m.why}, ${plural(m.out,'week')}`:m.rust?'Back, a bit rusty':'Fit';
function squadHTML(){
 const L=teamLineup(),on=new Set(L.map(m=>m.n)),n=lineupSize();
 const rows=C.squad.slice().sort((a,b)=>formFor(b)-formFor(a)).map(m=>`<li class="${m.out?'off':on.has(m.n)?'in':''}"><div><b>${esc(m.n)}</b><span>${[m.sp&&`Best at ${CLASSES[m.sp].short}`,m.from&&`from ${esc(m.from)}`,m.stand&&'stand-in'].filter(Boolean).join(', ')}</span></div><div><b>${Math.round(m.k)}</b><span>${mateStatus(m)}</span></div><em>${on.has(m.n)?'Shooting':m.out?'Out':'Reserve'}</em></li>`);
 const juniors=L.filter(m=>m.junior).map(m=>`<li class="in"><div><b>${esc(m.n)}</b><span>Junior stand-in</span></div><div><b>${Math.round(m.k)}</b><span>Covering</span></div><em>Shooting</em></li>`);
 return `<p>${esc(C.club)} enters <b>${n} shooters</b> in ${CLASSES[C.cls].name.toLowerCase()}: you and ${n-1} of your teammates. The coach picks the fittest and strongest, and a specialist gets a lift in their own discipline.</p>
 <ul class="squadlist">${rows.join('')}${juniors.join('')}</ul>
 <p class="mpfine">${Object.entries(CLASSES).map(([id,c])=>`${c.short==='3P'?'3 positions':c.short} ${lineupSize(id)}`).join(', ')} shooters a team.</p>`}

/* ---------- The championship road ---------- */
// where this result leaves your club. L is the clubs in the order they finished today, yours marked
function teamStage(ev,L,quit){
 const s=ev.stage,r=TEAMROUNDS[s];let table=L;
 if(s===0){ // the local series: points add up over its rounds
  const pts=new Map((C.champs.find(c=>c.t===0)?.L||[]).map(q=>[q[0],q[1]]));
  L.slice(0,8).forEach((q,j)=>pts.set(q.n,(pts.get(q.n)||0)+PTS[j]));for(const q of L)if(!pts.has(q.n))pts.set(q.n,0);
  table=[...pts].map(([n,v])=>({n,v,me:n===C.club})).sort((a,b)=>b.v-a.v||(a.me?-1:b.me?1:0))}
 C.champs=[...C.champs.filter(c=>c.t!==s),{t:s,c:C.cls,L:table.map(q=>[q.n,q.v,q.me?1:0])}].sort((a,b)=>a.t-b.t);
 const left=s===0?C.cal.filter(e=>e.k===21&&e.d>ev.day&&!(e.d in C.done)).length:0,place=table.findIndex(q=>q.me)+1;
 if(left)return {table,place,done:false,after:`${plural(left,'round')} of the local series to come.`};
 let after='';const won=place===1&&!quit,through=place<=r.need&&!(quit&&s>0);
 if(won){C.teamTitles[r.key]++;award(r.key);after=`${esc(C.club)} are ${r.champs}. `}
 if(s===3){C.teamQ=4;if(!won)after='The cup went to another club this year.'}
 else if(through){C.teamQ=s+1;bookTeamWeeks();after+=C.teamQ===3&&!C.cal.some(e=>e.k===24)?'There’s no date left for the Continental Cup this season.':`You’re through to the ${TEAMROUNDS[s+1].name}.`}
 else{C.teamOut=true;C.cal=C.cal.filter(e=>!(e.k>20&&e.k<25&&e.d>ev.day));after=s===2?'The title went elsewhere this year.':'Your club’s run at the championship ends here this season.'}
 return {table,place,done:true,after}}
// who turns out against you at the Continental Cup: the strongest clubs from other parts of the world
const cupClubs=()=>shuffled(ALLLANDS().filter(l=>l!==homeLand()),seeded(worldSeed(),'cup',C.season)).slice(0,11).map((l,i)=>landClubs(l)[i%2?6:7].name);

// what a team result pays you. w is how much the day matters
function teamPrize(place,w){if(!(place>=1&&place<=3))return 0;
 return Math.round([40,70,130,240][C.tier]*w*[1,.6,.35][place-1]*(1+.5*Math.max(0,chemX()))*(1+gearFx('prize')/100)*(1+.25*C.scene)*(1+.08*tu('desk'))*payX()/5)*5}
const TEAMWEIGHT=ev=>ev.kind==='team'?[1,3,4,5][ev.stage]:ev.kind==='league'?.5:ev.kind==='open'?.6:1;
