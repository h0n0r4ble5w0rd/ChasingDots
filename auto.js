// Late-game automation: add-ons for the auto sight rig, matches the rig can shoot, and a week planner that runs itself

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
const rigCan=ev=>!!ev&&!ev.lg&&!ev.top&&!(ev.kind==='team'&&ev.stage===2)&&modOn('match');
function rigMatch(ev){const sa=seasonAvg();if(!sa||!rigCan(ev)||C.money<ev.fee)return;
 openDlg(`<h2 id="dt">Let the rig shoot it?</h2><p>The ${esc(ev.name)} is shot from your ${sa.old?'recent':'season'} form of ${avgText(sa.v)}, with a little help from the rig. It tires you less than shooting it yourself, but you learn nothing from it.</p>${acts([['go',ev.fee?`Enter for ${cash(ev.fee)}`:'Enter'],['no','Back']])}`,'go');$('no').dataset.esc=1;
 on('no',hub);on('go',()=>charmTalk('before','Start the rig',()=>rigShoot(ev,sa)))}
function rigShoot(ev,sa){
 C.money-=ev.fee;C.life.fees+=ev.fee;M=setup(ev);M.auto=sa;M.sab={};const n=shotsFor(ev),tired=C.fresh<30;
 if(ev.lag)C.fresh=clamp(C.fresh-ev.lag,0,100);
 if(isBia()){M.mine=r1(sa.v*(ev.bouts+.8)*(.995+gauss()*.022+(tired?.02:0)));M.avg=M.mine/(ev.bouts+.8)}
 else{const form=sa.v+.04+gauss()*.1-(tired?.12:0)-(C.hard?.15:0)-(ev.land?.12*condK(ev.land):0);M.shots=Array.from({length:n},()=>oppShot({avg:clamp(form,6,10.65)}));M.mine=r1(sum(M.shots));M.avg=M.mine/n}
 M.table=order([...M.field.map(o=>({n:o.n,v:o.v,a:o.a,mate:o.mate})),{n:C.name,v:M.mine,me:1}]);
 let place=M.table.findIndex(q=>q.me)+1;
 if(ev.final&&!isBia()&&place<=8){ // the elimination final, run shot by shot
  let fin=M.table.slice(0,8).map(q=>({name:q.n,me:q.me,avg:q.me?clamp(M.avg,6,10.65):clamp(q.a+cls().shift-.04*ev.press,6,10.75),v:0,last:0}));const out=[];
  for(let s=1;fin.length>1;s++){for(const q of fin){q.last=oppShot(q);q.v+=q.last}if(s>=2){fin.sort((a,b)=>a.v-b.v||a.last-b.last||Math.random()-.5);out.unshift(fin.shift())}}
  M.fin=fin;M.out=out;place=[...fin,...out].findIndex(q=>q.me)+1}
 finishEvent(ev.kind==='team'?0:place)}

/* ---------- The week planner ---------- */
const plannerOpen=()=>C.season>=3||autoOpen();
const PFOCUS=()=>[['weak','Whatever is weakest'],...ORDER.map(k=>[k,STAT[k]]),...Object.keys(SKILL).map(k=>[k,SKILL[k]]),...Object.keys(ADV).filter(unlocked).map(k=>[k,ADV[k]])];
const pilotMark=()=>.25+.3*clamp(soc('intel')/100,0,1); // a sharper head gets more from a routine
let PILOT=null;
function pilotWeek(){
 const P=C.pilot,cost=Math.max(0,-weekMoney())*3;
 if(C.fresh<P.rest){C.fresh=clamp(C.fresh+45,0,100);return 'Rest'}
 if(C.money<cost){C.money+=WAGE();C.fresh=clamp(C.fresh-tire(14),0,100);return 'Extra shifts'}
 let k=P.focus;if(k==='weak')k=weakest(1)[0];
 const m=pilotMark();C.fresh=clamp(C.fresh-tire(16),0,100);
 if(k in STAT){const g=gainOf(k,m);C.stats[k]=clamp(C.stats[k]+g,1,statCap());return `${STAT[k]} +${g.toFixed(1)}`}
 if(k in SKILL){const g=trainSkill(k,gainSkill(k,m));return `${SKILL[k]} +${g.toFixed(1)}`}
 const g=gainAdv(k,m);C.adv[k]=clamp(C.adv[k]+g,0,statCap());return `${ADV[k]} +${g.toFixed(1)}`}
const pilotBusy=()=>!!evAt(C.week)&&!(C.week in C.done);
function pilotStop(){return pilotBusy()?'You have a match this week.':C.week>=C.plan.length?'It’s the last week of the season.':C.offer?'A team wants an answer.':C.challenge&&C.challenge.left<=1?'A title challenge needs an answer.':''}
function pilotRun(){
 if(pilotStop())return;const start={money:C.money,week:C.week},was=snap();PILOT={log:[],notes:[]};
 while(PILOT.log.length<10&&!(PILOT.log.length&&pilotStop())){const w=C.week,did=pilotWeek();PILOT.log.push([w,did]);nextWeek(`Planner: ${did.toLowerCase()}.`);if(C.week===w)break}
 const {log,notes}=PILOT;PILOT=null;C.news=`The planner ran ${plural(log.length,'week')}.`;saveC();hub();
 const why=pilotStop();
 openDlg(`<h2 id="dt">${plural(log.length,'week')} later</h2>${why?`<p><b>${why}</b></p>`:''}<ul class="log">${log.map(([w,d])=>`<li><b>Week ${w}</b><span>${d}</span></li>`).join('')}</ul>${changesHTML(changes(was,{train:1}))}${notes.length?`<h3>Along the way</h3>${notes.map(t=>`<p>${t}</p>`).join('')}`:''}${acts([['go','Good']])}`,'go');on('go',hub)}
function pilotDlg(){
 const P=C.pilot,why=pilotStop(),sel=(attr,v,on_,label)=>`<button type="button" class="word" ${attr}="${v}" aria-pressed="${on_}">${label}</button>`;
 openDlg(`<h2 id="dt">Week planner</h2><p>Set a routine and it runs your open weeks until something needs you: a match, an offer, a title on the line or the end of the season. It practices at ${Math.round(pilotMark()*100)}% of a perfect drill, more as your Intel grows. It rests you when you’re tired and takes shifts when money runs short.</p>
 <fieldset><legend>Train</legend>${PFOCUS().map(([k,n])=>sel('data-pf',k,P.focus===k,n)).join('')}</fieldset>
 <fieldset><legend>Rest when freshness is under</legend>${[20,40,60,80].map(v=>sel('data-pr',v,P.rest===v,v)).join('')}</fieldset>
 ${why?`<p class="lock">${why}</p>`:''}<div class="acts"><button class="go" id="prun"${why?' disabled':''}>Run the weeks</button><button class="alt" id="no" data-esc="1">Back</button></div>`,'no',true);
 on('no',hub);on('prun',pilotRun);
 const set=f=>b=>b.onclick=()=>{audio();f(b);playSound('click');saveC();keepScroll(pilotDlg)};
 $('dlg').querySelectorAll('[data-pf]').forEach(set(b=>C.pilot.focus=b.dataset.pf));$('dlg').querySelectorAll('[data-pr]').forEach(set(b=>C.pilot.rest=+b.dataset.pr))}

/* ---------- Buying in bulk ---------- */
const reserve=()=>Math.max(200*(C.tier+1),Math.max(0,-weekMoney())*4);
function buyList(){const gear={...C.gear},list=[];let money=C.money-reserve();
 for(;;){const q=KIT.map(q=>({q,nx:q.ups[gear[q.id]|0]})).filter(o=>o.nx&&o.nx[1]<=money&&!lockOn(o.q,{...C,gear})).sort((a,b)=>a.nx[1]-b.nx[1])[0];if(!q)break;money-=q.nx[1];gear[q.q.id]++;list.push([q.q,q.nx])}
 return list}
const bulkHTML=()=>{if(!plannerOpen())return'';const L=buyList();return L.length?`<p class="bulk"><button class="alt" id="bulk">Buy ${plural(L.length,'upgrade')} for ${cash(L.reduce((a,[,n])=>a+n[1],0))}</button><span>Cheapest first, keeping ${cash(reserve())} back.</span></p>`:''};
function bulkBuy(){for(const [q,nx] of buyList()){C.money-=nx[1];C.gear[q.id]++}playSound('bolt');saveC();keepScroll(kit)}

function autoOf(o){const p=o.pilot||{},focus=['weak','b','c','s','e','trg','foc','vis','bal','adp','hold','position','ski'];
 return {mods:Object.fromEntries(['focus','release','match'].map(id=>[id,o.mods?.[id]!==false])),pilot:{focus:focus.includes(p.focus)?p.focus:'weak',rest:[20,40,60,80].includes(p.rest)?p.rest:40}}}
