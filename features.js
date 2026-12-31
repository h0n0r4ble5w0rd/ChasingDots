// What stays out of sight until you've earned it, the walk to each thing when it opens,
// and the time-played counter. Loaded before career.js, which needs extrasOf while it reads the save.
const ovrOf=q=>ORDER.reduce((a,k)=>a+(q.stats?.[k]||0),0)/ORDER.length; // Overall
// careers begun before 2.0 are Legends, and are retired to the Legacy page. The ones that follow them are Legacies
const legendTag=(q=C)=>q?.legend?' <em class="legend" title="A career from before 2.0">Legend</em>':q?.heir?' <em class="legend" title="Follows a retired Legend career">Legacy</em>':'';
// the six stages, as [tier, step]. tier is the money level the save has always kept
const STAGEAT=[[0,0],[0,1],[1,0],[2,0],[2,1],[3,0]];
const stageOf=(q=C)=>{const t=q.tier|0;return t<=0?(q.step?1:0):t===1?2:t===2?(q.step?4:3):5};
/* Stages overlap: how you began and what you're like can each open one thing from a later stage early */
const DOORS={story:{family:'teams',school:'rivals',neighbor:'sponsors',chose:'teams',spark:'travel'},trait:{lungs:'teams',hands:'teams',ice:'travel',engine:'travel',book:'rivals',people:'sponsors'}};
const DOORAT={teams:1,rivals:0,sponsors:0,travel:3}; // the stage each early door opens at
const doorsOf=q=>[...new Set([DOORS.story[q?.story],DOORS.trait[q?.trait]].filter(Boolean))];
const door=(id,q=C)=>!!q&&doorsOf(q).includes(id)&&stageOf(q)>=DOORAT[id];

/* Nothing shows until you've earned it. LOCKS are the pages; pieces() are the smaller things inside one.
   Each gets a short walk to it the first time it opens. `at` is the stage a page opens at, for everyone */
const LOCKS={
 sponsors:{lock:1,at:1,name:'Sponsors',open:q=>stageOf(q)>=1||door('sponsors',q)||!!q.medals?.some(Boolean)||!!q.sponsors?.length,or:'finish on a podium',
  intro:'Companies will now pay you to carry their name.',show:{at:'#dlg #seek',say:'This spends two days looking for a sponsor. Offers appear below, ready to sign.'},go:()=>sponsorDlg()},
 teams:{lock:1,at:2,name:'Team',open:q=>stageOf(q)>=2||door('teams',q)||!!q.team,
  intro:'Clubs will take you now. A squad shoots every competition with you.',show:{at:'#dlg .cards',say:'These clubs will take you. Press Join on one when you’re ready. The local club has no dues.'},go:()=>teamsDlg(1)},
 rivals:{lock:1,at:1,name:'Rivals',open:q=>stageOf(q)>=1||door('rivals',q),
  intro:'Other shooters follow your matches now. They challenge you, and some interfere.',show:{at:'#dlg .cards',say:'These are your rivals. Charm wins them round, and Intel helps you catch tampering.'},go:()=>rivalsDlg()},
 world:{lock:1,at:2,name:'Scene and titles',open:q=>stageOf(q)>=2||!!q.belts?.length,
  intro:'You can move house, step up to tougher scenes and defend your titles.',show:{at:'#dlg .cards',say:'This is where you compete. A tougher scene is harder and pays more.'},go:()=>worldDlg(0)},
 travel:{lock:1,at:4,name:'Away meets',open:q=>stageOf(q)>=4||door('travel',q)||!!q.intro?.travel,
  intro:'You can shoot abroad. A trip is a real outlay, so pick ones you can place in.',show:{at:'#dlg .cards',say:'Each card shows the cost, the days away and what it pays.'},go:()=>travelDlg()},
 double:{lock:1,at:4,name:'Double Duty',open:q=>featureOpen('travel',q),
  intro:'When a season ends you can skip the break and shoot a second one somewhere else, in another discipline. More to win, and it costs you.',show:{at:'#dlg .ddrules',say:'This is how it works. You’re offered it on the break screen, when a season ends.'},go:()=>ddPage()},
 mpclubs:{name:'Player clubs',open:q=>ovrOf(q)>=CLUB_AT||!!q.mp,
  intro:`Clubs run by other players will take you now. At Overall ${FOUND_AT} you can found your own, for $${FOUND_FEE.toLocaleString('en-US')}.`,show:{at:'#dlg [data-tab="3"]',press:'button',say:'Press Player clubs.'},go:()=>teamsDlg(3)},
 titles:{name:'Title defenses',open:q=>!!q.belts?.length,
  intro:'You hold a title. Shooters anywhere can challenge you for it, so defend it before the challenge runs out.',show:{at:'#dlg [data-tab="1"]',press:'button',say:'Press Titles. Challenges wait here.'},go:()=>worldDlg(1)}};
const featureOpen=(id,q=C)=>!!q&&LOCKS[id].open(q);
const isLocked=id=>!!LOCKS[id]?.lock&&!featureOpen(id);
ICON.lock='M6 11V8a6 6 0 0 1 12 0v3h1.5v10h-15V11H6zm2.5 0h7V8a3.5 3.5 0 0 0-7 0v3z';
// your story or trait can bring one forward
const opensAt=(id,q=C)=>Math.min(LOCKS[id].at,doorsOf(q).includes(id)?DOORAT[id]:9);
const needText=id=>`Earn your ${LADDER[opensAt(id)].place}${LOCKS[id].or?`, or ${LOCKS[id].or}`:''}.`;
const andList=L=>L.length>1?`${L.slice(0,-1).join(', ')} and ${L.at(-1)}`:L[0];
// one plain line: what comes next, and when
function nextUnlockText(){
 const shut_=Object.keys(LOCKS).filter(id=>isLocked(id));if(!shut_.length)return'';
 const at=Math.min(...shut_.map(id=>opensAt(id))),names=shut_.filter(id=>opensAt(id)===at).map(id=>LOCKS[id].name);
 return `Next unlock: ${andList(names)}, when you earn your ${LADDER[at].place}.`}

function lockedDlg(id){
 openDlg(`<h2 id="dt">${LOCKS[id].name}</h2><p class="lockbox"><b>Locked.</b> ${needText(id)}</p>${acts([['no','Back to the season']])}`,'no',true);
 $('no').dataset.esc=1;on('no',hub)}

/* ---------- The pieces inside a page ---------- */
const PAGEAT={shop:['gear','kit','the Shop'],upgrades:['team','teams','Team upgrades'],setup:['gear','setup','your Setup bench'],skills:['shooter','skills','Techniques'],class:['shooter','class','Disciplines'],coach:['people','coach','Coaches'],leagues:['world','leagues','Private leagues']};
const intelNow=()=>Math.floor(soc('intel'));
const SIGHTREADS=[[40,'Sight calls','After each shot you’re told which way your sights are off.'],[55,'An extra sighter','One more sighter, once you have sighters at all.'],[70,'Exact clicks','You’re told the exact clicks to dial.']];
function pieces(){
 const at=id=>`#dlg [data-piece="${id}"]`;
 return [
  ...TUNE.map(t=>({id:'tu_'+t.id,page:'setup',name:t.name,open:()=>intelNow()>=t.need,what:'A new dial on your Setup bench. Each way trades one thing for another.',
   at:at('tu_'+t.id),press:'button:not([disabled])',say:`Press ${t.opts[0]} or ${t.opts[2]}. ${t.about[0]}, or ${t.about[1].toLowerCase()}. ${t.opts[1]} puts it back.`})),
  {id:'optic',page:'setup',name:'Optic choice',open:()=>intelNow()>=OPTIC_AT&&C.gear.sights>0,what:'Choose which of your optics you look through. Your best one still counts.',at:at('optic'),press:'button',say:'Press any optic to look through it.'},
  ...SIGHTREADS.map(([n,name,what])=>({id:'read'+n,page:'setup',name,open:()=>intelNow()>=n,what,at:at('read'),say:`${what} It works by itself.`})),
  {id:'auto',page:'setup',name:'Auto sight-in',open:autoOpen,what:'Your rig sets the sights for you, and you skip sighting.',at:at('auto'),press:'button',say:'Press On or Off. You can change it here any time.'},
  ...MODS.map(m=>({id:'mod_'+m.id,page:'setup',name:m.name,open:()=>modOpen(m.id),what:m.text,at:at('mod_'+m.id),say:`${m.text} It’s on already. Its button turns it off.`})),
  ...TECH.map(t=>({id:'te_'+t.id,page:'skills',name:t.name,open:()=>techOpen(t),what:`${t.text}.`,at:at('te_'+t.id),say:`${t.text}. It goes into a free slot by itself, and its button swaps it in or out.`})),
  ...Object.entries(CLASSES).filter(([,c])=>c.need).map(([id,c])=>({id:'cls_'+id,page:'class',name:c.name,open:()=>classOpen(id),what:c.about,
   // its path folds away: open it, so the card can be lit
   at:()=>{document.querySelector(at('cls_'+id))?.closest('details')?.setAttribute('open','');return at('cls_'+id)},say:'About & try it lets you practice before you choose. You can switch as a season starts.'})),
  ...COACHES.filter(q=>q.need).map(q=>({id:'coach_'+q.id,page:'coach',name:q.name,open:()=>mean(ORDER,k=>C.stats[k])>=q.need,what:`${q.role}. ${q.perk}.`,at:at('coach_'+q.id),say:'Hire from this card when you’re ready. The pay is weekly.'})),
  {id:'coachup',page:'coach',name:'Coach upgrades',open:()=>C.staff.length>0,what:'A coach you’ve kept can be upgraded: a bigger bonus and a higher session limit.',at:at('coachup'),say:'Upgrade raises them a level. The card shows what they give now.'},
  {id:'pairs',page:'skills',name:'Technique pairs',open:()=>PAIRS.some(p=>[p[0],p[1]].every(id=>techOpen(TECH.find(t=>t.id===id)))),what:'Some techniques do more when you carry them together.',at:at('pairs'),say:'Equip both halves of a pair for its bonus.'},
  {id:'lamp',page:'leagues',name:'Invitationals',open:()=>!!C.inv,what:'You’re invited: stronger shooters and the biggest private purses. One is on offer each season.',at:at('lamp'),say:'The price on the right joins it.'},
  ...SIG.map(q=>({id:q.id,page:'shop',name:q.name,open:()=>sigOpen(q),what:`Three more pieces for your full ${q.shelf} shelf.`,
   at:`#dlg [data-tab="${SHELVES.indexOf(q.shelf)}"]`,press:'button',say:`Press ${q.shelf}. Its signature set is at the end of the shelf.`})),
  {id:'prestige',page:'shop',name:'Prestige',open:()=>prestigeReady(),what:`Every shelf is full. Prestige trades your upgrades for +${PRESTIGEADD} to every proficiency and skill, and they cost more to buy back.`,at:'#dlg .prestige',say:'The button asks before it does anything.'},
  ...TUP.filter(u=>u.final).map(u=>({id:'fin_'+u.br,page:'upgrades',name:u.name,open:()=>onTeam()&&C.team!=='mp'&&inSight(u),what:`${BRANCH[u.br]} is fully built. One last upgrade for it is on offer.`,
   at:'#dlg [data-tab="2"]',press:'button',say:`Press Upgrades. ${u.name} is under ${BRANCH[u.br]}.`}))]}

// presses the way there, then points at each new thing. Every step can be skipped
function walkTo(g,page,steps,title){
 const name=GROUPS[g].name,label=GROUPS[g].pages.find(q=>q[0]===page)[1];
 const there=()=>!$('veil').hidden&&$('dlg').dataset.page===page;
 shut(); // the club house is already behind the pop-up. Drawing it again could open the next one over the walk
 tourStart([press(`#hnav [data-g="${g}"]`,title,`Press ${name}.`),
  {at:()=>there()?null:`#dlg [data-sec="${page}"]`,dlg:1,press:true,title:label,text:`Now press ${label}.`},
  ...steps.map(p=>({at:p.at,dlg:1,press:p.press,title:p.name,text:p.say,next:p.press?undefined:'Got it'})),
  {free:1,when:there,title:'Here when you need it',text:g===page||GROUPS[g].pages.length<2?`It’s under ${name}.`:`It’s under ${name}, then ${label}.`,next:'Done'}])}
const showFeature=id=>{const f=LOCKS[id],[g,page]=WHERE[id];walkTo(g,page,[{...f.show,name:f.name}],`Where to find ${f.name}`)};
const WHERE={sponsors:['people','sponsors'],teams:['team','teams'],rivals:['people','rivals'],world:['world','world'],travel:['world','travel'],double:['world','double'],mpclubs:['team','teams'],titles:['world','world']};

/* One at a time, when you're next back in the club house */
function announce(title,body,show){
 playSound('cheer');saveC();
 openDlg(`<h2 id="dt">${title}</h2>${body}<div class="acts"><button class="go" id="go">Show me how</button><button class="alt" id="alt1">Skip</button></div>`,'go');
 on('go',show);on('alt1',hub);return true}
function introCheck(){
 if(!C||C.kid!=null||C.jr||C.off||guided||touring||!$('veil').hidden||C.tut?.on)return false;
 const id=Object.keys(LOCKS).find(k=>!C.intro[k]&&featureOpen(k));
 if(id){C.intro[id]=1;return announce(`Now open: ${LOCKS[id].name}`,`<p>${LOCKS[id].intro}</p>`,()=>showFeature(id))}
 // a career from before these had walks: what it already has isn't news
 if(!C.intro._p){for(const p of pieces())if(p.open())C.intro[p.id]=1;C.intro._p=1;saveC();return false}
 const fresh=pieces().filter(p=>!C.intro[p.id]&&p.open());if(!fresh.length)return false;
 const L=fresh.filter(p=>p.page===fresh[0].page),[g,page,where]=PAGEAT[L[0].page];
 for(const p of L)C.intro[p.id]=1;
 return announce(L.length>1?`New in ${where}`:`Now open: ${L[0].name}`,L.length>1?`<ul class="fxlist">${L.map(p=>`<li><b>${p.name}.</b> ${p.what}</li>`).join('')}</ul>`:`<p>${L[0].what}</p>`,()=>walkTo(g,page,L,L.length>1?'Where to find them':`Where to find ${L[0].name}`))}

/* ---------- Time played, counted while the game is in front of you and you're using it ---------- */
const PLAYKEY='chasingdots.played'; // IDLE and lastInput are in live.js
let lastTick=Date.now();
const seedOf=q=>q?.nm?.s??0;
function playTick(){
 const now=Date.now(),d=Math.min(15,(now-lastTick)/1000);lastTick=now;
 let c;try{c=C}catch{return}
 if(!c||document.visibilityState!=='visible'||now-lastInput>IDLE)return;
 c.secs=(c.secs||0)+d;
 // kept apart from the save too, so closing the tab between saves doesn't lose it
 try{localStorage.setItem(PLAYKEY,JSON.stringify([seedOf(c),Math.floor(c.secs)]))}catch{}}
setInterval(playTick,5000);
const playTime=m=>m>=60?`${Math.floor(m/60)} h ${m%60} min`:`${m} min`;

/* ---------- The save fields that belong here ---------- */
function extrasOf(o){
 let kept=0;try{const k=JSON.parse(localStorage.getItem(PLAYKEY));if(k&&k[0]===seedOf(o))kept=+k[1]||0}catch{}
 const secs=Math.round(clamp(Math.max(+o.secs||0,kept),0,1e8));
 // a career from before explainers existed has already met everything it has open
 const old=!o.intro||typeof o.intro!=='object',intro={};
 // squads had meets abroad before there were six stages: a career from then keeps them
 const abroad=o.legend===undefined&&(o.tier|0)>=2;
 for(const k in LOCKS)if((old?o.kid==null&&LOCKS[k].open(o):o.intro[k])||k==='travel'&&abroad)intro[k]=1;
 // and which of the pieces inside a page have had their walk
 if(!old)for(const [k,v] of Object.entries(o.intro).slice(0,200))if(v&&/^\w{1,24}$/.test(k))intro[k]=1;
 const t=o.tut&&typeof o.tut==='object'?o.tut:{};
 // first: has trained at least once. ref: has been welcomed back to the current layout, or started on it
 const first=t.first===undefined?o.season>1||o.day>1:t.first,ref=t.ref===undefined?!!t.on||o.kid!=null:t.ref;
 return {secs,intro,inbox:(Array.isArray(o.inbox)?o.inbox:[]).slice(0,40).map(m=>({s:Math.round(num(m?.s,1,999,1)),d:Math.round(num(m?.d,1,999,1)),k:String(m?.k||'News').slice(0,20),t:String(m?.t||'').slice(0,400),r:m?.r?1:0})).filter(m=>m.t),reps:Object.fromEntries(['b','c','s','e','intel','charm','disc'].map(k=>[k,Math.round(num(o.reps?.[k],0,1e6,0))])),tut:{on:t.on?1:0,range:t.range?1:0,hub:t.hub?1:0,jr:t.jr?1:0,first:first?1:0,ref:ref?1:0,six:t.six?1:0}}}
