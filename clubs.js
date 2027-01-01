// Clubs: every part of the world has its own eight, named for its towns and drawn fresh for every career

// slot 0 is the local club. rank is how big a step up it is when a scout comes calling
const CLUBTYPE=[
 {kind:['Rifle Club','Shooting Club'],rank:0,mates:[4,-7],dues:0,rate:1,train:1,tier:1,need:0,note:'The local club. No dues, a mixed squad'},
 {kind:['Marksmen','Sport Shooters'],rank:1,mates:[0,-6],dues:0,rate:1.5,train:1,tier:1,need:0,note:'Close-knit. Chemistry builds half again as fast'},
 {kind:['Academy','Shooting School'],rank:1,mates:[-2,-3],dues:15,rate:1,train:1.35,tier:1,need:0,note:'Coached squad nights teach 35% more'},
 {kind:['University','College'],rank:2,mates:[5,1],dues:25,rate:1.1,train:1.25,tier:1,need:35,note:'Young and keen, with good training'},
 {kind:['Performance','Shooting Center'],rank:3,mates:[12,6],dues:45,rate:.7,train:1.15,tier:2,need:47,note:'Strong shooters, slow to warm to newcomers'},
 {kind:['Works factory team','Arms factory team'],rank:4,mates:[17,11],dues:-60,rate:.6,train:1.2,tier:2,need:64,note:'A factory team that pays you to shoot'},
 {kind:['National Center','Olympic Center'],rank:5,mates:[22,16],dues:90,rate:.7,train:1.5,tier:3,need:95,note:'The best coaching anywhere, at a price'},
 {kind:['Pro Rifle','Racing Rifle Team'],rank:6,mates:[26,20],dues:-150,rate:.5,train:1.25,tier:3,need:135,note:'Professionals, with top pay for those who keep up'}];
const CLUBCOLS=[['#1c74b0','#14213d'],['#cf1f2b','#a3172a'],['#2f7550','#225a3d'],['#7a4fb0','#543479'],['#2b3852','#4b5876'],['#e8a21c','#6b4a9c'],['#17a6b5','#0d727d'],['#d9536a','#2b3852']];
const ALLLANDS=()=>Object.keys(LANDS);
const hashText=s=>[...s].reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,7);
let CLUBSEED=0,CLUBGEN=1;const clubCache=new Map();
// newer worlds draw from more kinds of name, and some clubs go by a nickname
const MOREKIND=[['Gun Club','Target Club'],['Rifle Guild','Rangers'],['Shooting Institute','Sports School'],['Polytechnic','Institute of Sport'],['Precision Center','Sport Union'],['Optics works team','Engineering works team'],['High Performance Center','Sports Institute'],['Pro Marksmanship','Shooting Syndicate']];
const NICKS=['Kestrels','Herons','Foxes','Ravens','Stags','Otters','Falcons','Lynx','Wolves','Ibex','Swifts','Badgers','Owls','Anchors','Lanterns','Arrows'];
// the newest worlds have more again, and clubs named for a corner of town
const MORENICKS=['Cranes','Hornets','Pikes','Martens','Kites','Rooks','Hares','Wrens','Beacons','Comets','Flints','Tides','Bisons','Sparrows','Orioles','Embers'];
const CLUBSTREETS=['Old Mill','Harbour','Station Road','Hillside','Riverside','North Gate','Lakeside','Market','Foundry','Orchard','Bridge','Highfield'];

function landClubs(land){ // the same eight every time for one career, different in the next
 const key=`${CLUBSEED}:${CLUBGEN}:${land}`;let L=clubCache.get(key);if(L)return L;
 const r=rng((CLUBSEED^hashText(land))>>>0),towns=shuffled(townsOf(land),r);
 const kinds=i=>CLUBGEN>=2?[...CLUBTYPE[i].kind,...MOREKIND[i]]:CLUBTYPE[i].kind,nicks=shuffled(CLUBGEN>=3?[...NICKS,...MORENICKS]:NICKS,seeded(CLUBSEED,'nick',land)),corners=shuffled(CLUBSTREETS,seeded(CLUBSEED,'corner',land));
 L=CLUBTYPE.map((t,i)=>{const K=kinds(i),kind=K[Math.floor(r()*K.length)],town=towns[i%towns.length];
  let name;
  if(CLUBGEN<3)name=`${town} ${CLUBGEN===2&&i<2&&r()<.55?nicks[i]:kind}`;
  else{const v=r();name=i<4&&v<(i<2?.45:.25)?(r()<.4?`${nicks[i]} of ${town}`:`${town} ${nicks[i]}`):i<3&&v<.7&&kind.length<12?`${town} ${corners[i]} ${kind}`:`${town} ${kind}`}
  return {name,col:CLUBCOLS[i]}});
 clubCache.set(key,L);return L}
// the opposition in the club tables: your own region's clubs, then some from next door
function oppositionClubs(order){return [...landClubs(order[0]).map(c=>c.name),...order.slice(1,4).flatMap(id=>landClubs(id).slice(4,6).map(c=>c.name))]}

const subName=land=>REGIONS.flatMap(q=>q.subs).find(s=>landOf(s)===land)?.name||'';
const TRAVELDUES=[0,20,30,50]; // what shooting for a club a long way off costs you a week, until you're worth their fare
const clubAway=t=>t.land!==homeLand();
const travelDues=t=>typeof C!=='undefined'&&C&&clubAway(t)&&C.paid!==t.id&&rating()<t.need+40?TRAVELDUES[C.tier]:0;
function clubFrom(id,land,slot){const t=CLUBTYPE[slot],c=landClubs(land)[slot],q={...t,id,land,slot,name:c.name,col:c.col};
 Object.defineProperty(q,'dues',{enumerable:true,get:()=>t.dues+travelDues(q)});return q}
function clubOf(id){
 if(id==='mp'&&C?.mp)return {id,name:C.mp.name,col:CLUBCOLS[C.mp.col]||CLUBCOLS[0],land:homeLand(),slot:0,rank:4,mates:[0,0],dues:0,rate:1.2,train:1.15,tier:1,need:0,note:'A club run by players'};
 const m=/^([a-z]+):([1-7]|0)$/.exec(id||'');
 if(m&&LANDS[m[1]])return clubFrom(id,m[1],+m[2]);
 return clubFrom('home',C?.dd?landOf(ddRegion(C.dd.home)):homeLand(),0)}
// the eight clubs of one region, with your own local club under its usual id
const clubsIn=land=>CLUBTYPE.map((_,i)=>clubOf(i===0&&land===homeLand()?'home':`${land}:${i}`));
const validClub=(id,o)=>id==='home'||id==='mp'&&!!o.mp||/^[a-z]+:[0-7]$/.test(id||'')&&!!LANDS[String(id).split(':')[0]];

/* ---------- Saves ---------- */
const LEGACYID={northgate:1,lakeside:2,ironside:4,summit:5};
// a save from before clubs had their own names: same clubs, same points, new names
function migrateClubs(o,oldNames){
if(o.cg||o.season==null)return o;
 const reg=o.reg==null?null:REGIONS[clamp(o.reg|0,0,4)],land=reg?landOf(reg.subs[clamp(o.sub|0,0,3)]):'alps',ids=id=>id in LEGACYID?`${land}:${LEGACYID[id]}`:id;
 const nameFor=id=>id==='home'?landClubs(land)[0].name:/:/.test(id||'')?landClubs(land)[+id.split(':')[1]]?.name:null;
 const team=ids(o.team),club=o.team?nameFor(team)||o.club:o.club,map=new Map(),used=new Set();
 const give=(old,want)=>{if(map.has(old))return;const n=want&&!used.has(want)?want:CLUBS.find(x=>!used.has(x))||old;map.set(old,n);used.add(n)};
 if(o.club)give(o.club,club); // your own club keeps its points, then every other old name takes a new one of its own
 oldNames.forEach((n,i)=>give(n,i<4?landClubs(land)[Object.values(LEGACYID)[i]].name:CLUBS[i]));
 const rename=n=>map.get(n)??n;
 return {...o,team,club,offer:o.offer&&{...o.offer,id:ids(o.offer.id)},off:o.off&&{...o.off,team:ids(o.off.team)},
  tup:Object.fromEntries(Object.entries(o.tup||{}).map(([k,v])=>[ids(k),v])),
  belts:Array.isArray(o.belts)?o.belts.map(b=>b&&b.club&&b.club===o.club?{...b,club}:b):o.belts,
  cpts:Object.fromEntries(Object.entries(o.cpts||{}).map(([k,v])=>[rename(k),v])),
  champs:(Array.isArray(o.champs)?o.champs:[]).map(r=>({...r,L:(Array.isArray(r?.L)?r.L:[]).map(q=>[rename(q?.[0]),...(q||[]).slice(1)])}))}}
// the player club in a save: who was in it the last time the game heard
const SHARED=['scoach','trange','troom','pshop','desk','travel','lab','suite','planner'];
function mpOf(o){const m=o.mp;if(!m||typeof m.id!=='string'||!m.id)return null;
 return {id:m.id.slice(0,40),name:String(m.name||'Player club').slice(0,32),col:clamp(m.col|0,0,CLUBCOLS.length-1),
  list:(Array.isArray(m.list)?m.list:[]).slice(0,12).map(q=>({u:String(q?.u||'').slice(0,40),n:String(q?.n||'Shooter').slice(0,18),k:Math.round(num(q?.k,1,999,20))})),
  // the shared perks as last read: the levels the whole club has bought
  perks:Object.fromEntries(SHARED.map(id=>[id,Math.round(num(m.perks?.[id],0,4,0))]).filter(q=>q[1]))}}
