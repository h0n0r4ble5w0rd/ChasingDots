// What stays locked until you've earned it, the short explainer each thing gets when it opens,
// and the time-played counter. Loaded before career.js, which needs extrasOf while it reads the save.
const ovrOf=q=>ORDER.reduce((a,k)=>a+(q.stats?.[k]||0),0)/ORDER.length;
// careers begun before 2.0 are Legends, and are retired to the Legacy page. The ones that follow them are Legacies
const legendTag=(q=C)=>q?.legend?' <em class="legend" title="A career from before 2.0">Legend</em>':q?.heir?' <em class="legend" title="Follows a retired Legend career">Legacy</em>':'';
// the six stages, as [tier, step]. tier is the money level the save has always kept
const STAGEAT=[[0,0],[0,1],[1,0],[2,0],[2,1],[3,0]];
const stageOf=(q=C)=>{const t=q.tier|0;return t<=0?(q.step?1:0):t===1?2:t===2?(q.step?4:3):5};
/* Stages overlap: how you began and what you're like can each open one thing from a later stage early */
const DOORS={story:{family:'teams',school:'rivals',neighbor:'sponsors',chose:'teams',spark:'travel'},trait:{lungs:'teams',hands:'teams',ice:'travel',engine:'travel',book:'rivals',people:'sponsors'}};
const DOORAT={teams:1,rivals:0,sponsors:0,travel:3}; // the stage each early door opens at
const DOORNAME={teams:'a club place',rivals:'rivals who follow you',sponsors:'sponsors',travel:'meets abroad'};
const doorsOf=q=>[...new Set([DOORS.story[q?.story],DOORS.trait[q?.trait]].filter(Boolean))];
const door=(id,q=C)=>!!q&&doorsOf(q).includes(id)&&stageOf(q)>=DOORAT[id];

/* `lock` pages can't be opened until `open` is true. The others only introduce themselves */
const LOCKS={
 sponsors:{lock:1,name:'Sponsors',open:q=>stageOf(q)>=1||door('sponsors',q)||!!q.medals?.some(Boolean)||!!q.sponsors?.length,
  need:'Finish on the podium in any match.',what:'Companies pay you each week to carry their name, some with a bonus for every podium.',
  intro:'Companies will now pay you to carry their name. Offers turn up on their own, or spend two days seeking them under People, then Sponsors. More Charm means more deals at once.',go:()=>sponsorDlg()},
 teams:{lock:1,name:'Teams',open:q=>stageOf(q)>=2||door('teams',q)||!!q.team,
  need:'Become a club shooter. Your home screen says what it takes.',what:'Shoot for a club, with a squad, a league and team championships.',
  intro:'Clubs will take you now. Your squad shoots in every competition with you, and the club climbs a team championship: a local series, regionals, nationals, then a cup between countries. Better chemistry means steadier nerves.',go:()=>teamsDlg(1)},
 rivals:{lock:1,name:'Rivals',open:q=>stageOf(q)>=1||door('rivals',q),
  need:'Become a county shooter. Your home screen says what it takes.',what:'Shooters in your discipline who follow your matches, challenge you, and sometimes interfere.',
  intro:'You’re worth noticing. Rivals follow the same matches, call you out for 1v1s, and a few will tamper with your kit. Charm wins them round. Intel helps you catch them.',go:()=>rivalsDlg()},
 world:{lock:1,name:'Scene and titles',open:q=>stageOf(q)>=2||!!q.belts?.length,
  need:'Become a club shooter. Your home screen says what it takes.',what:'Move house, step up to tougher competitive scenes and defend your titles.',
  intro:'You can now move house under World, then Scene and titles. Tougher scenes open later: harder matches in exchange for better team perks. Titles you win show up there, and people will come for them.',go:()=>worldDlg()},
 travel:{lock:1,name:'Away meets',open:q=>stageOf(q)>=4||door('travel',q)||!!q.intro?.travel,
  need:'Reach the continental circuit. Your home screen says what it takes.',what:'Fly to ranges around the world for prize money and passport stamps.',
  intro:'You can now shoot abroad. A trip is a real outlay, so pick the ones you can place in. Every range has its own conditions, and Adaptability takes the edge off them.',go:()=>travelDlg()},
 mpclubs:{name:'Founding a player club',open:q=>ovrOf(q)>=200,
  intro:'Your Overall has reached 200, so you can found a club that other players join. It’s under People, then Team, then Player clubs.',go:()=>teamsDlg(3)},
 titles:{name:'Title defences',open:q=>!!q.belts?.length,
  intro:'You hold a title. Shooters from anywhere can now challenge you for it. Defend it under World, then Scene and titles, before the challenge runs out.',go:()=>worldDlg(1)}};
const featureOpen=(id,q=C)=>!!q&&LOCKS[id].open(q);
const isLocked=id=>!!LOCKS[id]?.lock&&!featureOpen(id);
ICON.lock='M6 11V8a6 6 0 0 1 12 0v3h1.5v10h-15V11H6zm2.5 0h7V8a3.5 3.5 0 0 0-7 0v3z';

function lockedDlg(id){
 const f=LOCKS[id];
 openDlg(`<h2 id="dt">${f.name}</h2><div class="lockbox"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON.lock}"/></svg><div><p><b>Locked.</b> ${f.need}</p><p>${f.what}</p></div></div>${acts([['no','Back to the season']])}`,'no',true);
 $('no').dataset.esc=1;secBar(id);on('no',hub)}

/* One at a time, when you're next back in the club house */
function introCheck(){
 if(!C||C.kid!=null||C.off||!$('veil').hidden||C.tut?.on)return false;
 const id=Object.keys(LOCKS).find(k=>!C.intro[k]&&featureOpen(k));if(!id)return false;
 const f=LOCKS[id];C.intro[id]=1;saveC();playSound('cheer');
 openDlg(`<h2 id="dt">Now open: ${f.name}</h2><p>${f.intro}</p><div class="acts"><button class="go" id="go">Got it</button><button class="alt" id="alt1">Show me the way</button></div>`,'go');
 on('go',hub);on('alt1',()=>showFeature(id));return true}
// where a newly opened thing lives, found by pressing your own way there
const WHERE={sponsors:['people','sponsors'],teams:['people','teams'],rivals:['people','rivals'],world:['world','world'],travel:['world','travel'],mpclubs:['people','teams'],titles:['world','world']};
function showFeature(id){
 const [g,page]=WHERE[id],name=GROUPS[g].name,label=GROUPS[g].pages.find(q=>q[0]===page)[1];
 const there=()=>!!$('dlg').querySelector(`[data-sec="${page}"][aria-current]`);
 shut(); // the club house is already behind the pop-up. Drawing it again could open the next one over the walk
 tourStart([press(`#hnav [data-g="${g}"]`,`Finding ${LOCKS[id].name.toLowerCase()}`,`Press ${name}.`),
  {at:()=>there()?null:`#dlg [data-sec="${page}"]`,dlg:1,press:true,title:label,text:`Now press ${label}.`},
  {free:1,when:there,title:'Here it is',text:`Next time it’s under ${name}, then ${label}.`,next:'Got it'}])}

/* ---------- Time played, counted while the game is in front of you and you're using it ---------- */
const PLAYKEY='chasingdots.played',IDLE=300000;
let lastInput=Date.now(),lastTick=Date.now();
for(const n of ['pointerdown','pointermove','keydown','wheel','touchstart'])addEventListener(n,()=>lastInput=Date.now(),{passive:true,capture:true});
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
 const t=o.tut&&typeof o.tut==='object'?o.tut:{};
 // first: has trained at least once. ref: has been welcomed back to the current layout, or started on it
 const first=t.first===undefined?o.season>1||o.day>1:t.first,ref=t.ref===undefined?!!t.on||o.kid!=null:t.ref;
 return {secs,intro,inbox:(Array.isArray(o.inbox)?o.inbox:[]).slice(0,40).map(m=>({s:Math.round(num(m?.s,1,999,1)),d:Math.round(num(m?.d,1,999,1)),k:String(m?.k||'News').slice(0,20),t:String(m?.t||'').slice(0,400),r:m?.r?1:0})).filter(m=>m.t),reps:Object.fromEntries(['b','c','s','e','intel','charm','disc'].map(k=>[k,Math.round(num(o.reps?.[k],0,1e6,0))])),tut:{on:t.on?1:0,range:t.range?1:0,hub:t.hub?1:0,jr:t.jr?1:0,first:first?1:0,ref:ref?1:0,six:t.six?1:0}}}
