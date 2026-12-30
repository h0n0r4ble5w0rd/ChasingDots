// Late-game automation: add-ons for the auto sight rig, matches the rig can shoot, and a planner that fills your free days

/* ---------- Rig add-ons ---------- */
const lvlOf=id=>C.gear[id]|0,winsAll=()=>Object.values(C.wins).reduce((a,v)=>a+v,0);
const MODS=[
 {id:'focus',name:'Auto Focus',text:'The rig calls Focus for you when your heart climbs on a held breath.',need:[['Focus',()=>Math.floor(effStat('foc')),70]]},
 {id:'release',name:'Release assist',text:'Keep the squeeze pressed and the trigger waits until the shot would land near the middle.',need:[['Trigger',()=>Math.floor(effStat('trg')),60],['Vision',()=>Math.floor(effStat('vis')),55],['Sighting device level',()=>lvlOf('finder'),3]]},
 {id:'match',name:'Rig matches',text:'Let the rig shoot a tour, team or away match from your form. World championships and title rounds are still yours to shoot.',need:[['Match wins',winsAll,12],['Intel',()=>Math.floor(soc('intel')),80]]}];
const modOpen=id=>autoOpen()&&MODS.find(m=>m.id===id).need.every(([,have,n])=>have()>=n);
const modOn=id=>autoOn()&&C.mods[id]!==false&&modOpen(id);
const releaseTol=()=>lerp(.2,.12,skillU('vis')); // share of the card's half width
function modsHTML(){
 return `<h3>Rig add-ons</h3><p>Each needs auto sight-in open and switched on.</p><div class="mods">${MODS.map(m=>{const open=modOpen(m.id),on_=C.mods[m.id]!==false;return `<div class="${open?'':'off'}"><div><b>${m.name}</b><span>${m.text}</span><span class="req">${[!autoOpen()&&'Auto sight-in',...m.need.map(([n,have,x])=>`${n} ${Math.min(have(),x)} of ${x}`)].filter(Boolean).join(', ')}</span></div>${open?`<button type="button" class="word" data-mod="${m.id}" aria-pressed="${on_}">${on_?'On':'Off'}</button>`:'<em>Locked</em>'}</div>`}).join('')}</div>`}
const bindMods=()=>$('dlg').querySelectorAll('[data-mod]').forEach(b=>b.onclick=()=>{audio();C.mods[b.dataset.mod]=C.mods[b.dataset.mod]===false;playSound('click');saveC();keepScroll(setupDlg)});

/* ---------- The rig shoots a match ---------- */
const rigCan=ev=>!!ev&&hardLv()<2&&!ev.lg&&!ev.top&&!(ev.kind==='team'&&ev.stage>=2)&&modOn('match');
function rigMatch(ev){const sa=seasonAvg();if(!sa||!rigCan(ev)||C.money<ev.fee)return;
 openDlg(`<h2 id="dt">Let the rig shoot it?</h2><p>The ${esc(ev.name)} is shot from your ${sa.old?'recent':'season'} form of ${avgText(sa.v)}, with a little help from the rig. It tires you less than shooting it yourself, but you learn nothing from it.</p>${acts([['go',ev.fee?`Enter for ${cash(ev.fee)}`:'Enter'],['no','Back']])}`,'go');$('no').dataset.esc=1;
 on('no',hub);on('go',()=>charmTalk('before','Start the rig',()=>rigShoot(ev,sa)))}
function rigShoot(ev,sa){
 C.money-=ev.fee;C.life.fees+=ev.fee;M=setup(ev);M.auto=sa;M.sab={};const n=shotsFor(ev),tired=C.fresh<30;
 if(ev.lag)C.fresh=clamp(C.fresh-ev.lag,0,100);
 if(isBia()){M.mine=r1(sa.v*(ev.bouts+.8)*(.995+gauss()*.022+(tired?.02:0)));M.avg=M.mine/(ev.bouts+.8)}
 else{const form=fromCard(sa.v)+.04+gauss()*.1-(tired?.12:0)-.15*hardLv()-.06*(diffX()-1)-(ev.land?.12*condK(ev.land):0)+formShift(),card=oppCard(n,()=>clamp(form,6,10.65));M.shots=card.q;M.mine=card.v;M.exact=card.x;M.ins=card.ins;M.avg=M.mine/n}
 M.table=order([...M.field.map(o=>({n:o.n,v:o.v,x:o.x,ins:o.ins,a:o.a,mate:o.mate})),{n:C.name,v:M.mine,x:M.exact,ins:M.ins,me:1}]);
 let place=M.table.findIndex(q=>q.me)+1;
 if(ev.final&&!isBia()&&place<=8){ // the elimination final, run shot by shot
  let fin=M.table.slice(0,8).map(q=>({name:q.n,me:q.me,avg:q.me?clamp(fromCard(M.avg),6,10.65):clamp(oppAvg(q.a)-.04*ev.press,5,10.75),v:0,x:0,last:0}));const out=[];
  for(let s=1;fin.length>1;s++){for(const q of fin){const hit=oppExact(q);q.last=onCard(hit,M.dp);q.v=r3(q.v+q.last);q.x=r3(q.x+hit);q.ins=(q.ins||0)+(hit>=INNER)}if(s>=2){fin.sort((a,b)=>a.v-b.v||countback(b,a)||a.last-b.last||Math.random()-.5);out.unshift(fin.shift())}}
  M.fin=fin;M.out=out;place=[...fin,...out].findIndex(q=>q.me)+1}
 finishEvent(ev.kind==='team'?0:place)}

/* ---------- The planner ---------- */
const plannerOpen=()=>C.season>=3||autoOpen();
const PFOCUS=()=>[['weak','Whatever is weakest'],...ORDER.map(k=>[k,`${STAT[k]} and ${SKILL[TASKS[k].skill]}`]),['intel','Range homework'],['disc','Discipline work']];
const pilotMark=()=>.25+.3*clamp(soc('intel')/100,0,1); // a sharper head gets more from a routine
const pilotStop=()=>!freeDays()?'There are no free days to fill.':C.offer?'A team wants an answer.':urgent();
function pilotPick(){
 const P=C.pilot,free=C.off?freeDays():gapDays(),cost=Math.max(0,-weekMoney())*3,rest={id:'rest',i:1};if(!free)return null;
 if(C.fresh<P.rest)return rest;
 if(C.money<cost&&free>=daysOf(actOf('work'),1))return {id:'work',i:1};
 const id=P.focus==='weak'?nextDrill()||weakest(1)[0]:P.focus,a=actOf(id),i=a&&[C.intensity,1,0].find(j=>daysOf(a,j)<=free);return !a||i==null?rest:{id,i}}
function pilotRun(){if(!pilotStop())runRoutine(pilotPick,{quality:pilotMark(),stop:()=>C.offer?'A team wants an answer.':urgent()})}
function pilotDlg(){
 const P=C.pilot,why=pilotStop(),sel=(attr,v,on_,label)=>`<button type="button" class="word" ${attr}="${v}" aria-pressed="${on_}">${label}</button>`;
 openDlg(`<h2 id="dt">Planner</h2><p>Set a routine and it fills your free days until something needs you: a competition, a team offer or a title on the line. It practices at ${Math.round(pilotMark()*100)}% of a perfect drill, more as your Intel grows. It rests you when you’re tired and takes shifts when money runs short.</p>
 <fieldset><legend>Train</legend>${PFOCUS().map(([k,n])=>sel('data-pf',k,P.focus===k,n)).join('')}</fieldset>
 <fieldset><legend>Intensity</legend>${INTENSITY.map((q,i)=>sel('data-pi',i,C.intensity===i,q.name)).join('')}</fieldset>
 <fieldset><legend>Rest when freshness is under</legend>${[20,40,60,80].map(v=>sel('data-pr',v,P.rest===v,v)).join('')}</fieldset>
 ${why?`<p class="lock">${why}</p>`:''}<div class="acts"><button class="go" id="prun"${why?' disabled':''}>Fill ${plural(freeDays(),'free day')}</button><button class="alt" id="no" data-esc="1">Back</button></div>`,'no',true);
 on('no',hub);on('prun',pilotRun);
 const set=f=>b=>b.onclick=()=>{audio();f(b);playSound('click');saveC();keepScroll(pilotDlg)};
 $('dlg').querySelectorAll('[data-pf]').forEach(set(b=>C.pilot.focus=b.dataset.pf));$('dlg').querySelectorAll('[data-pr]').forEach(set(b=>C.pilot.rest=+b.dataset.pr));$('dlg').querySelectorAll('[data-pi]').forEach(set(b=>C.intensity=+b.dataset.pi))}

/* ---------- Buying in bulk ---------- */
const reserve=()=>Math.max(200*(C.tier+1),Math.max(0,-weekMoney())*4);
function buyList(){const gear={...C.gear},list=[];let money=C.money-reserve();
 for(;;){const q=KIT.map(q=>({q,nx:q.ups[gear[q.id]|0]})).filter(o=>o.nx&&o.nx[1]<=money&&!lockOn(o.q,{...C,gear})).sort((a,b)=>a.nx[1]-b.nx[1])[0];if(!q)break;money-=q.nx[1];gear[q.q.id]++;list.push([q.q,q.nx])}
 return list}
const bulkHTML=()=>{if(!plannerOpen())return'';const L=buyList();return L.length?`<p class="bulk"><button class="alt" id="bulk">Buy ${plural(L.length,'upgrade')} for ${cash(L.reduce((a,[,n])=>a+n[1],0))}</button><span>Cheapest first, keeping ${cash(reserve())} back.</span></p>`:''};
function bulkBuy(){for(const [q,nx] of buyList()){C.money-=nx[1];C.gear[q.id]++}playSound('bolt');saveC();keepScroll(kit)}

function autoOf(o){const p=o.pilot||{},focus=['weak','b','c','s','e','intel','disc'],was={trg:'c',foc:'s',vis:'e',bal:'b',adp:'intel',hold:'disc',position:'disc',ski:'disc'}[p.focus]||p.focus; // routines from before the drills were paired
 return {mods:Object.fromEntries(['focus','release','match'].map(id=>[id,o.mods?.[id]!==false])),pilot:{focus:focus.includes(was)?was:'weak',rest:[20,40,60,80].includes(p.rest)?p.rest:40}}}
