// Skills beyond the four proficiencies, the techniques they unlock, and the Focus you can call on in a match
const SKILL={trg:'Trigger',foc:'Focus',vis:'Vision',bal:'Balance',adp:'Adaptability',intel:'Intel',charm:'Charm'};
const SKILLNOTE={trg:'a quicker, cleaner break',foc:'calm you can call for on the line',vis:'reads wind, sharper hold',bal:'quiet between breaths',adp:'shrugs off travel and foreign ranges',intel:'reads your sights, fine-tunes the kit',charm:'sponsors, squad and rivals'};
const SKILLFROM={trg:'c',foc:'s',vis:'e',bal:'e',adp:'s'}; // which proficiency's coaching helps
const CRAFT=Object.keys(SKILLFROM); // the five that are about the shooting itself. Intel and Charm are about people
const skillSeed=st=>({trg:clamp(st.c*.6,10,100),foc:clamp(st.s*.6,10,100),vis:clamp((st.c+st.e)*.28,10,100),bal:clamp(st.e*.6,10,100),adp:12,intel:20,charm:25});
for(const k in SKILL)FX[k]=['add',SKILL[k]];
// kit that sharpens a skill, up to this much at its last level
for(const [id,k,max] of [['trigger','trg',14],['journal','foc',10],['monitor','foc',8],['visor','vis',8],['glasses','vis',10],['board','bal',12],['boots','bal',6],['travel','adp',14],['meals','adp',6]]){
 const q=slotOf(id),n=q.ups.length;q.fx[k]=Array.from({length:n+1},(_,i)=>Math.round(max*i/n))}

const skillU=(k,q=C)=>clamp(lineStat(k,q)/100,0,1),skillOver=(k,q=C)=>overLess(lineStat(k,q),.4);
/* Techniques: a stat high enough teaches one, and you can only carry so many at once */
const TECH=[
 {id:'box',name:'Box breathing',stat:'b',need:45,text:'Pressure climbs 15% less',fx:F=>{F.nerve*=.85}},
 {id:'exhale',name:'Long exhale',stat:'b',need:64,text:'Held breath stays steady 20% longer',fx:F=>{F.window*=1.2}},
 {id:'bone',name:'Bone support',stat:'c',need:45,text:'10% less sway while holding',fx:F=>{F.held*=.9}},
 {id:'surprise',name:'Surprise break',stat:'trg',need:40,text:'35% less flinch as the shot goes',fx:F=>{F.flinch*=.65}},
 {id:'follow',name:'Follow through',stat:'trg',need:60,text:'Your position stays where you left it between shots',fx:F=>{F.npa*=.3}},
 {id:'rhythm',name:'Shooting rhythm',stat:'e',need:50,text:'Reload and settle 30% quicker',fx:F=>{F.bolt*=.7;F.settle*=.7}},
 {id:'iron',name:'Iron arms',stat:'e',need:64,text:'Arms tire 30% slower',fx:F=>{F.drain*=.7}},
 {id:'ice',name:'Ice',stat:'s',need:51,text:'A bad shot rattles you half as much',fx:F=>{F.jolt=.5}},
 {id:'closer',name:'Closer',stat:'s',need:72,text:'20% less pressure on your last three shots and in finals',fx:F=>{F.closer=.8}},
 {id:'reset',name:'Abort and reset',stat:'foc',need:45,text:'Letting a breath go costs you nothing',fx:F=>{F.nodebt=1}},
 {id:'wind',name:'Second wind',stat:'foc',need:60,text:'One more Focus in every match',fx:F=>{if(F.focus)F.focus={...F.focus,n:F.focus.n+1}}},
 {id:'mirage',name:'Mirage reading',stat:'vis',need:47,text:'Wind speed is read out for you outdoors',fx:F=>{F.read=2}},
 {id:'rooted',name:'Rooted stance',stat:'bal',need:47,text:'12% less sway between breaths, and less again standing',fx:F=>{F.wobble*=.88;F.stance=.9}},
 {id:'local',name:'Local nose',stat:'adp',need:45,text:'Foreign conditions count half',fx:F=>{F.local=.5}}];
/* Two techniques carried together give a little extra, on top of what each does alone */
const PAIRS=[
 ['bone','follow','Stone still','8% less sway while holding',F=>{F.held*=.92}],
 ['exhale','bone','Natural point','Held breath stays steady 10% longer again',F=>{F.window*=1.1}],
 ['surprise','follow','Clean break','20% less flinch again',F=>{F.flinch*=.8}],
 ['surprise','closer','Cold finish','8% less pressure',F=>{F.nerve*=.92}],
 ['bone','rooted','Planted','8% less sway between breaths',F=>{F.wobble*=.92}],
 ['wind','mirage','Patient read','Focus lasts 25% longer',F=>{if(F.focus)F.focus={...F.focus,len:F.focus.len*1.25}}],
 ['box','ice','Level head','Calm returns 20% quicker',F=>{F.calm*=.8}],
 ['rhythm','iron','Long haul','Arms recover 25% faster',F=>{F.recover*=1.25}],
 ['reset','rhythm','Unrushed','Sights settle 15% quicker',F=>{F.settle*=.85}],
 ['mirage','local','Travelled eye','Wind pushes your shot 15% less',F=>{F.wind=(F.wind??1)*.85}]];
const pairsOn=(q=C)=>{const on=techOn(q).map(t=>t.id);return PAIRS.filter(p=>on.includes(p[0])&&on.includes(p[1]))};
const statName=k=>STAT[k]||SKILL[k],statNow=(k,q=C)=>effStat(k,q);
const techOpen=(t,q=C)=>statNow(t.stat,q)>=t.need;
const techSlots=(q=C)=>{const r=mean(ORDER,k=>q.stats[k]);return 2+(r>=60?1:0)+(r>=80?1:0)+(r>=100?1:0)};
const techOn=(q=C)=>(q.tech||[]).map(id=>TECH.find(t=>t.id===id)).filter(t=>t&&techOpen(t,q)).slice(0,techSlots(q));

/* What the skills and techniques do on the line */
function skilled(F,q=C){
 const t=skillU('trg',q),bal=skillU('bal',q),v=skillU('vis',q),foc=lineStat('foc',q);
 const o={...F,flinch:F.flinch*lerp(1.14,.74,t)*skillOver('trg',q),squeeze:F.squeeze.map(x=>x*lerp(1.12,.8,t)),
  wobble:F.wobble*lerp(1.1,.84,bal)*skillOver('bal',q),held:F.held*lerp(1.06,.92,v)*skillOver('vis',q),npa:lerp(1.2,.55,bal),
  read:v>=.7?2:v>=.35?1:0,focus:{n:1+Math.floor(foc/35),len:3+foc/28,sway:lerp(.68,.46,clamp(foc/100,0,1))}};
 for(const x of techOn(q))x.fx(o);
 for(const p of pairsOn(q))p[4](o);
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
/* ---------- Training tasks ----------
   Each raises a proficiency, the one partnered with it and a skill, and most take turns between two exercises.
   A core drill leads with the core proficiency and a position drill with the position */
const TASKS={
 b:{also:'prone',skill:'bal',plays:['b','bal']},
 c:{also:'stand',skill:'trg',plays:['c','trg']},
 s:{also:'kneel',skill:'foc',plays:['s','foc']},
 e:{also:'move',skill:'vis',plays:['e','vis']},
 prone:{also:'b',skill:'vis',plays:['prone','vis']},
 kneel:{also:'s',skill:'bal',plays:['kneel','bal']},
 stand:{also:'c',skill:'trg',plays:['stand','trg']},
 move:{also:'e',skill:'adp',plays:['move','adp']},
 intel:{skill:'adp',plays:['flow','adp']},
 charm:{skill:'adp',plays:['flow']}};
const LEAD=.9,ALSO=.5; // what the two proficiencies in a drill are worth, against a drill for either alone
const PAIRED=.7; // and the skill beside them
const taskPlay=id=>{const L=TASKS[id].plays;return L[(C.reps?.[id]|0)%L.length]};
const taskDone=id=>{C.reps={...C.reps,[id]:(C.reps?.[id]|0)+1}};
// the exercise behind a task today: a proficiency drill, or the skill drill it takes turns with
function exercise(v){
 const venue=()=>C.tier?'club':'hall';
 if(v in DRILL){const d=DRILL[v],at=d.stance,pos=at!=null&&{stance:()=>STANCE[at],sway:()=>p3Sway(at)};
  return {name:d.pro.name,text:d.proText,nofire:!!d.nofire||v==='c',play:()=>({st:{...d.pro,...pos,venue:venue()},opt:{F:feel(),pressure:d.press||0,puff:d.puff||0}}),mark:r=>d.mark(r,false)}}
 const d=HONE[v];return {name:d.name,text:d.text,nofire:v==='foc'||v==='bal',play:()=>({st:{...d.drill(),venue:venue()},opt:{F:feel(),pressure:d.pressure||0,puff:d.puff||0}}),mark:d.mark}}
const gainSkill=(k,m)=>7.5*(.4+.6*m)*nearCap(C.skill[k],statCap()+5)*tier().coach*(C.fresh>=30?1:.6)*lift(SKILLFROM[k]);
const trainSkill=(k,g)=>{C.skill[k]=clamp(C.skill[k]+g,1,capFor(k));return g};
// matches teach a little of everything
function matchSkills(press,outdoor,away){const n={trg:.45,foc:.3+.5*press,vis:outdoor?.6:.3,bal:.35,adp:away?2:.1};for(const k in n)trainSkill(k,n[k]*matchRoom(C.skill[k]))}

/* ---------- What the skills do (under Records), and the techniques you carry (under Shooter) ---------- */
function skillsNow(){const F=feel();
 return `<h3>What each skill is doing now</h3><ul class="fxlist"><li>Trigger ${Math.round(effStat('trg'))}: the squeeze takes ${((F.squeeze[0]+F.squeeze[1])/2).toFixed(2)} s on average</li><li>Focus ${Math.round(effStat('foc'))}: ${plural(F.focus.n,'use')} a match, ${F.focus.len.toFixed(1)} s each, sway down ${Math.round((1-F.focus.sway)*100)}%</li><li>Vision ${Math.round(effStat('vis'))}: ${['wind is read from the flags alone outdoors. A rough speed comes at 35','a rough wind speed is read out outdoors. The exact one comes at 70','the exact wind speed is read out outdoors'][F.read]}</li><li>Balance ${Math.round(effStat('bal'))}: position wanders ${Math.round(F.npa*100)}% of normal between shots</li><li>Adaptability ${Math.round(effStat('adp'))}: foreign conditions and jet lag are ${Math.round(adaptCut()*100)}% smaller</li><li>Intel ${Math.floor(effStat('intel'))}: opens dials on your Setup bench and sight calls, and helps you catch tampering</li><li>Charm ${Math.floor(effStat('charm'))}: brings sponsors, and keeps squad and rivals on side</li></ul><h3>Where each position counts</h3><ul class="fxlist">${POS.map(k=>`<li>${STAT[k]} ${Math.round(effStat(k))}: ${k==='move'?`a ski or running loop takes you ${raceTime(loopTime(effStat('move')))}, and it steadies the running target`:`steadies you in ${andList(Object.values(CLASSES).filter(c=>c.pos.includes(k)).map(c=>c.name.toLowerCase()))}`}</li>`).join('')}</ul><p>Train these on the main screen.</p>`}
const techName=id=>TECH.find(t=>t.id===id).name;
// pairs you have both halves of, in use or not; then the ones waiting on a single technique
function pairsHTML(){const has=id=>techOpen(TECH.find(t=>t.id===id)),on=pairsOn(),
  L=PAIRS.filter(p=>has(p[0])&&has(p[1])).sort((a,b)=>on.includes(b)-on.includes(a)),next=PAIRS.filter(p=>has(p[0])!==has(p[1])).slice(0,3);
 if(!L.length&&!next.length)return '';
 return `<div data-piece="pairs"><h3>Pairs</h3><p>Carry both halves of a pair for its bonus. ${plural(on.length,'pair')} in use.</p>${L.length?`<div class="syn">${L.map(p=>`<div class="${on.includes(p)?'full':''}"><b>${p[2]}</b><span>${techName(p[0])} and ${techName(p[1])}</span><span>${p[3]}</span><em>${on.includes(p)?'In use':'Not paired'}</em></div>`).join('')}</div>`:''}${next.length?`<ul class="fxlist">${next.map(p=>{const [have,need]=has(p[0])?[p[0],p[1]]:[p[1],p[0]];return `<li class="off">Learn ${techName(need)} to pair it with ${techName(have)}: ${p[2]}</li>`}).join('')}</ul>`:''}</div>`}
function skillsDlg(){
 const on_=techOn(),slots=techSlots(),far=t=>t.need-statNow(t.stat),next=TECH.filter(t=>!techOpen(t)).sort((a,b)=>far(a)-far(b))[0];
 openDlg(`<h2 id="dt">Techniques</h2><p>${on_.length} of ${slots} in use. More slots open at Overall 60, 80 and 100.</p>${next?`<p class="nextlock">Next: ${next.name.toLowerCase()} at ${statName(next.stat)} ${next.need}. You have ${Math.floor(statNow(next.stat))}.</p>`:''}<div class="cards">${TECH.filter(t=>techOpen(t)).map(t=>{const used=on_.includes(t);return `<article data-piece="te_${t.id}" class="card tech${used?' mine':''}"><div class="who"><h3>${t.name}</h3><span>${statName(t.stat)} ${t.need}</span></div><p class="perk">${t.text}</p><footer><span>${used?'<b>In use</b>':'Learned'}</span><button class="${used?'alt':'go'}" data-te="${t.id}" aria-label="${used?'Drop':'Use'} ${t.name}"${!used&&on_.length>=slots?' disabled':''}>${used?'Drop':'Use'}</button></footer></article>`}).join('')}</div>${pairsHTML()}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('skills');on('no',hub);
 $('dlg').querySelectorAll('[data-te]').forEach(b=>b.onclick=()=>{audio();const id=b.dataset.te,now=techOn().map(t=>t.id);C.tech=now.includes(id)?now.filter(x=>x!==id):[...now,id];playSound('click');saveC();keepScroll(skillsDlg)})}
// learned something new: fill an empty slot with it and say so
function newTechs(){const out=[];for(const t of TECH){if(!techOpen(t)||C.learned.includes(t.id))continue;C.learned.push(t.id);const free=techOn().length<techSlots();if(free)C.tech=[...techOn().map(x=>x.id),t.id];out.push(`You’ve learned ${t.name}. ${t.text}.${free?' It’s in use.':' Swap it in under Shooter, then Techniques.'}`)}
 return out}
function skillsOf(o){const st=o.stats||{},seed=skillSeed(Object.fromEntries(['b','c','s','e'].map(k=>[k,num(st[k],1,MAXSTAT,20)]))),ids=L=>[...new Set((Array.isArray(L)?L:[]).filter(id=>TECH.some(t=>t.id===id)))];
 // careers already under way start with a little of both Intel and Charm
 const seen=o.kid==null?Math.round(num(o.season,1,99,1))-1:0,start={intel:Math.min(45,20+3*seen),charm:Math.min(45,25+3*seen)};
 return {skill:Object.fromEntries(Object.keys(SKILL).map(k=>[k,SOCIAL[k]?num(o.skill?.[k],0,100+PRESTIGEMAX*PRESTIGEADD,start[k]):num(o.skill?.[k],1,MAXSTAT,seed[k])])),tech:ids(o.tech).slice(0,6),learned:ids(o.learned)}}
ICON.trg=ICON.trigger;ICON.foc=ICON.c;ICON.vis='M2 12q10-12 20 0q-10 12-20 0M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6';ICON.bal='M12 4v13M5 8h14M5 8l-3 6h6zM19 8l-3 6h6zM7 20h10';ICON.adp=ICON.world;
