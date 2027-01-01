// Late-game automation: add-ons for the auto sight rig, matches the rig can shoot, and a planner that fills your free days

/* ---------- Rig add-ons ---------- */
const lvlOf=id=>C.gear[id]|0,winsAll=()=>Object.values(C.wins).reduce((a,v)=>a+v,0);
const MODS=[
 {id:'focus',name:'Auto Focus',text:'The rig calls Focus for you when your heart climbs on a held breath.',need:[['Focus',()=>Math.floor(effStat('foc')),60]]},
 {id:'release',name:'Release assist',text:'Keep the squeeze pressed and the trigger waits until the shot would land near the middle.',need:[['Trigger',()=>Math.floor(effStat('trg')),51],['Vision',()=>Math.floor(effStat('vis')),47],['Sighting device level',()=>lvlOf('finder'),3]]},
 {id:'match',name:'Rig matches',text:'Let the rig shoot a tour, team or away match from your form. World championships and title rounds are still yours to shoot.',need:[['Match wins',winsAll,12],['Intel',()=>Math.floor(soc('intel')),80]]}];
const modOpen=id=>autoOpen()&&MODS.find(m=>m.id===id).need.every(([,have,n])=>have()>=n);
const modOn=id=>autoOn()&&C.mods[id]!==false&&modOpen(id);
const releaseTol=()=>lerp(.2,.12,skillU('vis')); // share of the card's half width
function modsHTML(){
 const L=MODS.filter(m=>modOpen(m.id));
 return L.length?`<h3>Rig add-ons</h3><p>Each works while auto sight-in is on.</p><div class="mods">${L.map(m=>{const on_=C.mods[m.id]!==false;return `<div data-piece="mod_${m.id}"><div><b>${m.name}</b><span>${m.text}</span></div><button type="button" class="word" data-mod="${m.id}" aria-pressed="${on_}">${on_?'On':'Off'}</button></div>`}).join('')}</div>`:''}
const bindMods=()=>$('dlg').querySelectorAll('[data-mod]').forEach(b=>b.onclick=()=>{audio();C.mods[b.dataset.mod]=C.mods[b.dataset.mod]===false;playSound('click');saveC();keepScroll(setupDlg)});

/* ---------- The rig shoots a match ---------- */
const rigCan=ev=>!!ev&&hardLv()<2&&!ev.lg&&!ev.top&&!(ev.kind==='team'&&ev.stage>=2)&&modOn('match');
function rigMatch(ev){const sa=seasonAvg();if(!sa||!rigCan(ev)||C.money<ev.fee)return;
 openDlg(`<h2 id="dt">Let the rig shoot it?</h2><p>Shot from your ${sa.old?'recent':'season'} form of ${avgText(sa.v)}. Easier on you, and it counts toward mastery, but you learn nothing.</p>${acts([['go',ev.fee?`Enter for ${cash(ev.fee)}`:'Enter'],['no','Back']])}`,'go');$('no').dataset.esc=1;
 on('no',hub);on('go',()=>charmTalk('before','Start the rig',()=>rigShoot(ev,sa)))}
function rigShoot(ev,sa,sim=false){
 C.money-=ev.fee;C.life.fees+=ev.fee;M=setup(ev);M.auto=sa;M.sim=sim;M.sab={};const n=shotsFor(ev),tired=C.fresh<30;
 if(ev.lag)C.fresh=clamp(C.fresh-ev.lag,0,100);
 const swing=ownSwing();
 if(isBia()){M.mine=r1(sa.v*(ev.bouts+.8)*(.995+gauss()*swing+(tired?.02:0)));M.avg=M.mine/(ev.bouts+.8)}
 else{const form=fromCard(sa.v)+.04+gauss()*swing-(tired?.12:0)-.15*hardLv()-.06*(diffX()-1)-(ev.land?.12*condK(ev.land):0)+formShift(),card=autoCard(n,clamp(form,6,10.65));M.shots=card.q;M.mine=card.v;M.exact=card.x;M.ins=card.ins;M.avg=M.mine/n}
 M.table=order([...M.field.map(o=>({n:o.n,v:o.v,x:o.x,ins:o.ins,a:o.a,mate:o.mate})),{n:C.name,v:M.mine,x:M.exact,ins:M.ins,me:1}]);
 let place=M.table.findIndex(q=>q.me)+1;
 if(ev.final&&!isBia()&&place<=8){ // the elimination final, run shot by shot
  let fin=M.table.slice(0,8).map(q=>({name:q.n,me:q.me,avg:q.me?clamp(fromCard(M.avg),6,10.65):clamp(oppAvg(q.a)-.04*ev.press,5,10.75),v:0,x:0,last:0}));const out=[];
  const hold=clamp(swing/.15,.2,1); // a steady shooter's final-run shots stay closer to their average
  for(let s=1;fin.length>1;s++){for(const q of fin){const any=oppExact(q),hit=q.me&&any!==11?onCard(clamp(q.avg+(any-q.avg)*hold,4,10.999),3):any;q.last=onCard(hit,M.dp);q.v=r3(q.v+q.last);q.x=r3(q.x+hit);q.ins=(q.ins||0)+(hit>=INNER)}if(s>=2){fin.sort((a,b)=>a.v-b.v||countback(b,a)||a.last-b.last||Math.random()-.5);out.unshift(fin.shift())}}
  M.fin=fin;M.out=out;place=[...fin,...out].findIndex(q=>q.me)+1}
 return finishEvent(ev.kind==='team'?0:place)}

/* ---------- The planner ---------- */
const plannerOpen=()=>!C.jr; // from the first grown-up season: waiting for the third made it look gone
const PFOCUS=()=>[['weak','Whatever is weakest'],...ORDER.map(k=>[k,STAT[k]]),['intel','Range homework']];
const pilotMark=()=>.25+.3*clamp(soc('intel')/100,0,1); // a sharper head gets more from a routine
const pilotStop=()=>!freeDays()?'There are no free days to fill.':C.offer?'A team wants an answer.':urgent();
function pilotPick(free=C.off?freeDays():gapDays()){
 const P=C.pilot,cost=Math.max(0,-weekMoney())*3,rest={id:'rest',i:1};if(!free)return null;
 if(C.fresh<P.rest)return rest;
 if(C.money<cost&&free>=daysOf(actOf('work'),1))return {id:'work',i:1};
 const id=P.focus==='weak'?nextDrill()||weakest(1)[0]:P.focus,a=actOf(id),i=a&&[C.intensity,1,0].find(j=>daysOf(a,j)<=free);return !a||i==null?rest:{id,i}}
function pilotRun(){if(!pilotStop())runRoutine(pilotPick,{quality:pilotMark(),stop:()=>C.offer?'A team wants an answer.':urgent()})}
function pilotDlg(){
 const why=pilotStop();
 openDlg(`<h2 id="dt">Planner</h2><p>It fills your free days until something needs you, resting and working when it has to.</p>
 ${planFields()}
 ${why?`<p class="lock">${why}</p>`:''}<div class="acts"><button class="go" id="prun"${why?' disabled':''}>Fill ${plural(freeDays(),'free day')}</button><button class="alt" id="no" data-esc="1">Back</button></div>`,'no',true);
 on('no',hub);on('prun',pilotRun);bindPlan(pilotDlg)}
// the training plan, shared by the planner and the season sim
function planFields(){
 const P=C.pilot,sel=(attr,v,on_,label)=>`<button type="button" class="word" ${attr}="${v}" aria-pressed="${on_}">${label}</button>`;
 return `<fieldset><legend>Train</legend>${PFOCUS().map(([k,n])=>sel('data-pf',k,P.focus===k,n)).join('')}</fieldset>
 <fieldset><legend>Intensity</legend>${INTENSITY.map((q,i)=>sel('data-pi',i,C.intensity===i,q.name)).join('')}</fieldset>
 <fieldset><legend>Rest when freshness is under</legend>${[20,40,60,80].map(v=>sel('data-pr',v,P.rest===v,v)).join('')}</fieldset>`}
function bindPlan(redraw){
 const set=f=>b=>b.onclick=()=>{audio();f(b);playSound('click');saveC();keepScroll(redraw)};
 $('dlg').querySelectorAll('[data-pf]').forEach(set(b=>C.pilot.focus=b.dataset.pf));$('dlg').querySelectorAll('[data-pr]').forEach(set(b=>C.pilot.rest=+b.dataset.pr));$('dlg').querySelectorAll('[data-pi]').forEach(set(b=>C.intensity=+b.dataset.pi))}

/* ---------- Simming a season ---------- */
// skip to the end on a training plan: the drills and matches run themselves, the matches are shot as the rig would shoot them,
// and you keep four fifths of what you win and learn
const SIMKEEP=.8,SIMDRILL=.75;
const simOpen=()=>!C.jr&&!C.off&&!C.dd&&!C.brk&&!C.tut.on&&C.day<=SEASON;
// this season's form if you've shot any matches yourself. If not, the better of your old form and what
// a shooter of your Overall would shoot, so a career that's simmed keeps pace with its training
function simForm(ev){const sa=seasonAvg();if(sa&&!sa.old)return sa;
 const per=isBia()?ev.bouts+.8:shotsFor(ev),v=mean(Array.from({length:12},()=>simulate(tmAvg(rating()),ev,1).v/per),x=>x);
 return {v:sa?(isBia()?Math.min:Math.max)(sa.v,v):v,old:true}}
function simMatch(ev){
 if(C.money<ev.fee){note(missedEvent(ev),0,'Week');C.done[ev.day]=0;C.day+=evDays(ev);saveC();return {name:ev.name,missed:1}}
 return rigShoot(ev,simForm(ev),true)}
function simSeason(){
 const season=C.season,from=C.day,was=snap(),wonWas=winsAll(),capWas=statCap(),stats={...C.stats},skill={...C.skill},won=C.life.prize,waiting=C.challenge,results=[];let wages=0,why='',n=0;
 PILOT={notes:[]};
 while(n++<300){
  if(C.week<weekOf(C.day)){C.trained=C.week; // you keep turning up at the club, so chemistry doesn't slip for want of you
   let done=false;catchUp(()=>done=true);if(!done||C.season!==season)break;continue}
  if(C.challenge&&C.challenge!==waiting){why='A challenge for your title has arrived. Defend it, then sim the rest.';break}
  const free=freeDays();
  if(free){let p=pilotPick(free),a=p&&actOf(p.id);
   if(!a||daysOf(a,p.i)>free||a.lock?.()){p={id:'rest',i:1};a=actOf('rest')}
   if(daysOf(a,p.i)>free){C.day+=free;sweepFix();continue}
   const had=C.money;spendOn(a,p.i,SIMDRILL);if(p.id==='work')wages+=C.money-had;continue}
  const x=C.cal.find(e=>!optional(e)&&!(e.d in C.done));if(!x)break;
  results.push(simMatch(evAt(x)))}
 checkAims(); // season goals met along the way are winnings too, so they're paid before the cut
 const {notes}=PILOT,days=Math.min(C.day,SEASON+1)-from;PILOT=null;
 // what was lost on the way stays lost: only the gains are cut back
 for(const [now,old] of [[C.stats,stats],[C.skill,skill]])for(const k in now)if(now[k]>old[k])now[k]=old[k]+(now[k]-old[k])*SIMKEEP;
 const winnings=Math.round((C.life.prize-won)*(1-SIMKEEP));C.life.prize-=winnings;C.money=Math.max(0,C.money-winnings-Math.round(wages*(1-SIMKEEP)));
 C.news=`${plural(days,'day')} simmed.`;saveC(); // the home screen is drawn once this is read: drawing it now could open a pop-up under it, unseen
 const line=r=>r.missed?'You couldn’t pay the entry fee':`${r.place?`${ordinal(r.place)} of ${r.of}`:'Shot'}${r.prize?`, ${cash(Math.round(r.prize*SIMKEEP))}`:''}`;
 const won2=winsAll()-wonWas,earnt=[won2&&plural(won2,'match win'),statCap()>capWas&&`your stats can now reach ${statCap()}`].filter(Boolean);
 openDlg(`<h2 id="dt">${why?'Sim paused':'Season simmed'}</h2>${why?`<p><b>${why}</b></p>`:''}<p>${plural(days,'day')} went by. You kept ${SIMKEEP*100}% of the winnings and the training.</p>${earnt.length?`<p><b>Toward mastery: ${andList(earnt)}.</b></p>`:''}${results.length?`<ul class="log">${results.map(r=>`<li><b>${esc(r.name)}</b><span>${line(r)}</span></li>`).join('')}</ul>`:''}${changesHTML(changes(was).filter(q=>q[0]!=='Freshness'))}${notes.length?`<details><summary>Along the way</summary>${notes.map(t=>`<p>${t}</p>`).join('')}</details>`:''}${acts([['go','Continue']])}`,'go');on('go',arrive)}
function simDlg(){
 if(!simOpen()){hub();return}
 const waiting=[C.challenge&&'a title challenge',C.offer&&'a club’s offer'].filter(Boolean);
 openDlg(`<h2 id="dt">Sim the season</h2><p>Pick a training plan and skip to the end of season ${C.season}. Your matches are shot from your form, the way the rig does it, and count toward mastery like any other. Optional dates are skipped.</p><p><b>You keep ${SIMKEEP*100}% of what you win and learn.</b></p>
 ${planFields()}
 ${waiting.length?`<p class="lock">You have ${andList(waiting)} waiting. Sim on and ${waiting.length>1?'they':'it'} may lapse.</p>`:''}
 <div class="acts"><button class="go" id="srun">Sim ${C.day>1?'the rest of ':''}season ${C.season}</button><button class="alt" id="no" data-esc="1">Back</button></div>`,'no',true);
 on('no',hub);on('srun',simSeason);bindPlan(simDlg)}

/* ---------- Buying in bulk ---------- */
const reserve=()=>Math.max(200*(C.tier+1),Math.max(0,-weekMoney())*4);
function buyList(){const gear={...C.gear},list=[];let money=C.money-reserve();
 for(;;){const q=openKit().map(q=>({q,nx:q.ups[gear[q.id]|0]})).filter(o=>o.nx&&priceOf(o.nx[1])<=money&&!lockOn(o.q,{...C,gear})).sort((a,b)=>a.nx[1]-b.nx[1])[0];if(!q)break;money-=priceOf(q.nx[1]);gear[q.q.id]++;list.push([q.q,q.nx])}
 return list}
// always in the shop while there is something left to buy, so it never seems to have gone missing
const bulkHTML=()=>{const L=buyList();if(L.length)return `<p class="bulk"><button class="alt" id="bulk">Buy ${plural(L.length,'upgrade')} for ${cash(L.reduce((a,[,n])=>a+priceOf(n[1]),0))}</button><span>Cheapest first, keeping ${cash(reserve())} back.</span></p>`;
 return openKit().some(q=>q.ups[C.gear[q.id]|0])?`<p class="bulk"><button class="alt" disabled>Buy upgrades in bulk</button><span>Nothing fits yet. It keeps ${cash(reserve())} back.</span></p>`:''};
function bulkBuy(){for(const [q,nx] of buyList()){C.money-=priceOf(nx[1]);C.gear[q.id]++}playSound('bolt');saveC();keepScroll(kit)}

function autoOf(o){const p=o.pilot||{},focus=['weak','b','c','s','e','prone','kneel','stand','move','intel'],was={trg:'c',foc:'s',vis:'e',bal:'b',adp:'intel',hold:'stand',position:'kneel',ski:'move',disc:'weak'}[p.focus]||p.focus; // routines from before the drills were paired
 return {mods:Object.fromEntries(['focus','release','match'].map(id=>[id,o.mods?.[id]!==false])),pilot:{focus:focus.includes(was)?was:'weak',rest:[20,40,60,80].includes(p.rest)?p.rest:40}}}
