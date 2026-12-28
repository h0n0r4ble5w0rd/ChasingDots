// Skills beyond the four proficiencies, the techniques they unlock, and the Focus you can call on in a match
const SKILL={trg:'Trigger',foc:'Focus',vis:'Vision',bal:'Balance',adp:'Adaptability'};
const SKILLNOTE={trg:'a quicker, cleaner break',foc:'calm you can call for on the line',vis:'reads wind, sharper hold',bal:'quiet between breaths',adp:'shrugs off travel and foreign ranges'};
const SKILLFROM={trg:'c',foc:'s',vis:'e',bal:'e',adp:'s'}; // which proficiency's coaching helps
const skillSeed=st=>({trg:clamp(st.c*.6,10,100),foc:clamp(st.s*.6,10,100),vis:clamp((st.c+st.e)*.28,10,100),bal:clamp(st.e*.6,10,100),adp:12});
for(const k in SKILL)FX[k]=['add',SKILL[k]];
// kit that sharpens a skill, up to this much at its last level
for(const [id,k,max] of [['trigger','trg',14],['journal','foc',10],['monitor','foc',8],['visor','vis',8],['glasses','vis',10],['board','bal',12],['boots','bal',6],['travel','adp',14],['meals','adp',6]]){
 const q=slotOf(id),n=q.ups.length;q.fx[k]=Array.from({length:n+1},(_,i)=>Math.round(max*i/n))}

const skillU=(k,q=C)=>clamp(effStat(k,q)/100,0,1),skillOver=(k,q=C)=>overLess(effStat(k,q),.4);
/* Techniques: a stat high enough teaches one, and you can only carry so many at once */
const TECH=[
 {id:'box',name:'Box breathing',stat:'b',need:45,text:'Pressure climbs 15% less',fx:F=>{F.nerve*=.85}},
 {id:'exhale',name:'Long exhale',stat:'b',need:75,text:'Held breath stays steady 20% longer',fx:F=>{F.window*=1.2}},
 {id:'bone',name:'Bone support',stat:'c',need:45,text:'10% less sway while holding',fx:F=>{F.held*=.9}},
 {id:'surprise',name:'Surprise break',stat:'trg',need:40,text:'35% less flinch as the shot goes',fx:F=>{F.flinch*=.65}},
 {id:'follow',name:'Follow through',stat:'trg',need:70,text:'Your position stays where you left it between shots',fx:F=>{F.npa*=.3}},
 {id:'rhythm',name:'Shooting rhythm',stat:'e',need:50,text:'Reload and settle 30% quicker',fx:F=>{F.bolt*=.7;F.settle*=.7}},
 {id:'iron',name:'Iron arms',stat:'e',need:75,text:'Arms tire 30% slower',fx:F=>{F.drain*=.7}},
 {id:'ice',name:'Ice',stat:'s',need:60,text:'A bad shot rattles you half as much',fx:F=>{F.jolt=.5}},
 {id:'closer',name:'Closer',stat:'s',need:85,text:'20% less pressure on your last three shots and in finals',fx:F=>{F.closer=.8}},
 {id:'reset',name:'Abort and reset',stat:'foc',need:45,text:'Letting a breath go costs you nothing',fx:F=>{F.nodebt=1}},
 {id:'wind',name:'Second wind',stat:'foc',need:70,text:'One more Focus in every match',fx:F=>{if(F.focus)F.focus={...F.focus,n:F.focus.n+1}}},
 {id:'mirage',name:'Mirage reading',stat:'vis',need:55,text:'Wind speed is read out for you outdoors',fx:F=>{F.read=2}},
 {id:'rooted',name:'Rooted stance',stat:'bal',need:55,text:'12% less sway between breaths, and less again standing',fx:F=>{F.wobble*=.88;F.stance=.9}},
 {id:'local',name:'Local nose',stat:'adp',need:45,text:'Foreign conditions count half',fx:F=>{F.local=.5}}];
const statName=k=>STAT[k]||SKILL[k],statNow=(k,q=C)=>effStat(k,q);
const techOpen=(t,q=C)=>statNow(t.stat,q)>=t.need;
const techSlots=(q=C)=>{const r=mean(ORDER,k=>q.stats[k]);return 2+(r>=60?1:0)+(r>=80?1:0)+(r>=100?1:0)};
const techOn=(q=C)=>(q.tech||[]).map(id=>TECH.find(t=>t.id===id)).filter(t=>t&&techOpen(t,q)).slice(0,techSlots(q));

/* What the skills and techniques do on the line */
function skilled(F,q=C){
 const t=skillU('trg',q),bal=skillU('bal',q),v=skillU('vis',q),foc=effStat('foc',q);
 const o={...F,flinch:F.flinch*lerp(1.14,.74,t)*skillOver('trg',q),squeeze:F.squeeze.map(x=>x*lerp(1.12,.8,t)),
  wobble:F.wobble*lerp(1.1,.84,bal)*skillOver('bal',q),held:F.held*lerp(1.06,.92,v)*skillOver('vis',q),npa:lerp(1.2,.55,bal),
  read:v>=.7?2:v>=.35?1:0,focus:{n:1+Math.floor(foc/35),len:3+foc/28,sway:lerp(.68,.46,clamp(foc/100,0,1))}};
 for(const x of techOn(q))x.fx(o);
 return o}

/* ---------- Drills ---------- */
const HONE={
 trg:{name:'Trigger drill',text:'Discs light one at a time on a shrinking clock. Start the squeeze early and let the shot surprise you.',
  drill:()=>({...A10,air:0,name:'Trigger drill',tins:'disc',order:1,n:7,per:[7,6.5,6,5.5,5,4.5,4],at:[[-2.2,0],[2.2,0],[0,1.6],[-2.2,-1.4],[2.2,1.4],[0,-1.6],[0,0]],span:[4.4,3.6]}),
  mark:r=>.75*r.plates.filter(q=>q.down).length/r.plates.length+.25*clamp(mean(r.shots,s=>s.spare||0)/3,0,1)},
 foc:{name:'Focus hold',text:'Keep the ring on the dot while your heart hammers. Call on Focus when you need it most.',pressure:.75,
  drill:()=>({...A10,air:0,name:'Focus hold',track:'dot',time:20,drift:.9,reach:1,n:1,career:1}),mark:r=>clamp(r.on/.84,0,1)},
 vis:{name:'Eye training',text:'Small discs set wide apart. Find each one, settle, and take it.',
  drill:()=>({...A10,air:0,field:10,name:'Eye training',tins:'disc',n:8,time:34,at:[[-7,2.6],[6.6,-2.4],[-3,-2.8],[4,2.8],[0,0],[-6,-1]],span:[9,5]}),
  mark:r=>{const d=r.plates.filter(q=>q.down).length;return .75*d/r.plates.length+.25*clamp(r.clock/14,0,1)}},
 bal:{name:'Balance board',text:'The floor moves under you and the dot drifts further. Stay with it.',
  drill:()=>({...A10,air:0,name:'Balance board',track:'dot',time:18,drift:1.25,reach:1.2,n:1,sway:()=>1.7}),mark:r=>clamp(r.on/.8,0,1)},
 adp:{name:'Odd conditions',text:'Straight from a hard run, on a strange mat, against the clock. Put the discs down anyway.',puff:.65,
  drill:()=>({...A10,air:0,field:7,name:'Odd conditions',tins:'disc',n:7,time:32,at:[[-4.4,1],[-2.2,-1],[0,1],[2.2,-1],[4.4,1]],span:[6,4]}),
  mark:r=>{const d=r.plates.filter(q=>q.down).length;return .75*d/r.plates.length+.25*clamp(r.clock/14,0,1)}}};
const gainSkill=(k,m)=>7.5*(.4+.6*m)*Math.max(0,1-C.skill[k]/(statCap()+5))*tier().coach*(C.fresh>=30?1:.6)*lift(SKILLFROM[k]);
const trainSkill=(k,g)=>{C.skill[k]=clamp(C.skill[k]+g,1,statCap());return g};
const skillBars=gain=>`<div class="stats skills">${Object.keys(SKILL).map(k=>`<div data-k="${k}"><b>${SKILL[k]}</b><i>${Math.round(effStat(k))}${gain?.[k]>.05?` <em>+${gain[k].toFixed(1)}</em>`:''}</i><span><u style="width:${Math.min(100,effStat(k))}%"></u></span><small>${SKILLNOTE[k]}</small></div>`).join('')}</div>`;
// matches teach a little of everything
function matchSkills(press,outdoor,away){const n={trg:.45,foc:.3+.5*press,vis:outdoor?.6:.3,bal:.35,adp:away?2:.1};for(const k in n)trainSkill(k,n[k]*Math.max(0,1-C.skill[k]/(statCap()+8)))}

function hone(k){const d=HONE[k];
 openDlg(`<h2 id="dt">${d.name}</h2><p class="said">Builds ${SKILL[k]}</p><p>${d.text}</p><p>Do it well for up to +${gainSkill(k,1).toFixed(1)}. Routine practice gets you +${gainSkill(k,.25).toFixed(1)}.</p>${keysHelp({nofire:['foc','bal'].includes(k)})}${acts([['go','Do the drill'],['auto','Routine practice'],['no','Back']])}`,'go');$('no').dataset.esc=1;
 const learn=m=>{const g=trainSkill(k,gainSkill(k,m));C.fresh=clamp(C.fresh-tire(16),0,100);return g};
 on('no',hub);on('auto',()=>{const g=learn(.25);endWeek(`Routine ${d.name.toLowerCase()}. ${SKILL[k]} +${g.toFixed(1)}.`)});
 on('go',()=>{const st=d.drill();st.venue=C.tier?'club':'hall';st.ring=ringNow();st.quit=()=>{shut();hub()};st.quitText='Leave the drill';
  st.done=r=>{const m=clamp(d.mark(r),0,1),g=learn(m);saveC();openDlg(`<h2 id="dt">${d.name}</h2><div class="res"><div><div class="big">${Math.round(m*100)}</div><div>out of 100</div></div><div>${skillBars({[k]:g})}</div></div>${acts([['go','On to next week']])}`,'go');on('go',()=>endWeek(`${SKILL[k]} +${g.toFixed(1)}.`))};
  st.opt={F:feel(),pressure:d.pressure||0,puff:d.puff||0,arms:60+.4*C.fresh};begin(st,st.opt);shut()})}
const honeHTML=()=>`<h3>Sharpen a skill</h3><div class="grid">${Object.keys(HONE).map(k=>`<button data-hone="${k}">${ic(k)}<b>${HONE[k].name}</b><span>${SKILL[k]} ${Math.round(C.skill[k])}, up to +${gainSkill(k,1).toFixed(1)}</span></button>`).join('')}</div>`;

/* ---------- The skills screen ---------- */
let skillTab=0;
function skillsDlg(tab=skillTab){
 skillTab=tab;const on_=techOn(),slots=techSlots();let body='';
 if(tab===0){const F=feel();
  body=`<h3>What each skill is doing now</h3><ul class="fxlist"><li>Trigger ${Math.round(effStat('trg'))}: the squeeze takes ${((F.squeeze[0]+F.squeeze[1])/2).toFixed(2)} s on average</li><li>Focus ${Math.round(effStat('foc'))}: ${plural(F.focus.n,'use')} a match, ${F.focus.len.toFixed(1)} s each, sway down ${Math.round((1-F.focus.sway)*100)}%</li><li>Vision ${Math.round(effStat('vis'))}: ${['wind is read from the flags alone outdoors. A rough speed comes at 35','a rough wind speed is read out outdoors. The exact one comes at 70','the exact wind speed is read out outdoors'][F.read]}</li><li>Balance ${Math.round(effStat('bal'))}: position wanders ${Math.round(F.npa*100)}% of normal between shots</li><li>Adaptability ${Math.round(effStat('adp'))}: foreign conditions and jet lag are ${Math.round(adaptCut()*100)}% smaller</li></ul>${skillBars()}<p>Drills for these are on your week. Matches add a little too, and away meets add the most Adaptability.</p>`}
 else body=`<h3>Techniques, ${on_.length} of ${slots} in use</h3><p>Raise a stat far enough and you learn a technique. You get another slot when your overall reaches 60, 80 and 100.</p><div class="cards">${TECH.map(t=>{const open=techOpen(t),used=on_.includes(t);return `<article class="card tech${used?' mine':''}${open?'':' locked'}"><div class="who"><h3>${t.name}</h3><span>${statName(t.stat)} ${t.need}${open?'':`, you have ${Math.floor(statNow(t.stat))}`}</span></div><p class="perk">${t.text}</p><footer><span>${used?'<b>In use</b>':open?'Learned':'Not yet'}</span>${open?`<button class="${used?'alt':'go'}" data-te="${t.id}" aria-label="${used?'Drop':'Use'} ${t.name}"${!used&&on_.length>=slots?' disabled':''}>${used?'Drop':'Use'}</button>`:''}</footer></article>`}).join('')}</div>`;
 openDlg(`<h2 id="dt">Skills</h2>${tabsHTML(['Skills','Techniques'],tab)}${body}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;on('no',hub);bindTabs(skillsDlg);
 $('dlg').querySelectorAll('[data-te]').forEach(b=>b.onclick=()=>{audio();const id=b.dataset.te,now=techOn().map(t=>t.id);C.tech=now.includes(id)?now.filter(x=>x!==id):[...now,id];playSound('click');saveC();keepScroll(skillsDlg)})}
// learned something new: fill an empty slot with it and say so
function newTechs(){const out=[];for(const t of TECH){if(!techOpen(t)||C.learned.includes(t.id))continue;C.learned.push(t.id);const free=techOn().length<techSlots();if(free)C.tech=[...techOn().map(x=>x.id),t.id];out.push(`You’ve learned ${t.name}. ${t.text}.${free?' It’s in use.':' Swap it in under Skills.'}`)}
 return out}
function skillsOf(o){const st=o.stats||{},seed=skillSeed(Object.fromEntries(['b','c','s','e'].map(k=>[k,num(st[k],1,MAXSTAT,20)]))),ids=L=>[...new Set((Array.isArray(L)?L:[]).filter(id=>TECH.some(t=>t.id===id)))];
 return {skill:Object.fromEntries(Object.keys(SKILL).map(k=>[k,num(o.skill?.[k],1,MAXSTAT,seed[k])])),tech:ids(o.tech).slice(0,6),learned:ids(o.learned)}}
ICON.trg=ICON.trigger;ICON.foc=ICON.c;ICON.vis='M2 12q10-12 20 0q-10 12-20 0M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6';ICON.bal='M12 4v13M5 8h14M5 8l-3 6h6zM19 8l-3 6h6zM7 20h10';ICON.adp=ICON.world;
