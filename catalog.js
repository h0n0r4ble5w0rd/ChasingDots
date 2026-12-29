// Static tables: the shop, the shooting classes and the teams
/* ---------- What gear can change ---------- */
const FX={ // kind x: a multiplier where less is better. up: more is better. add and pct: points. set: special
 sway:['x','sway'],flinch:['x','flinch at the break'],spread:['x','shot spread'],nerve:['x','pressure'],pulse:['x','pulse in the sights'],
 drain:['x','arm fatigue'],calm:['x','time to calm down at rest'],settle:['x','time to settle'],wind:['x','wind drift'],squeeze:['x','squeeze time'],
 breath:['x','breath movement'],tired:['x','freshness spent'],window:['up','longer steady breath'],recover:['up','faster arm recovery'],
 b:['add','Breathing'],c:['add','Control'],s:['add','Stress management'],e:['add','Efficiency'],ski:['add','Skiing'],fresh:['add','freshness a week'],
 intel:['add','Intel'],charm:['add','Charm'],train:['pct','training gains'],chem:['pct','chemistry gains'],prize:['pct','prize money'],rsp:['set'],psp:['set'],advice:['set']};

/* slot: id, shelf, name, what you start with, [upgrade, price], effects by level (level 0 first) */
const slot=(id,shelf,name,base,ups,fx)=>({id,shelf,name,base,ups,fx});
const KIT=[
 slot('rifle','Rifle','Rifle','Hand-me-down club rifle',[['Second-hand match rifle',420],['Precision match rifle',1900],['Custom-barreled rifle',4800],['Carbon match rifle',9500],['Factory-team rifle',19000],['Olympic-spec rifle',32000],['Hand-built one-off',55000]],
  {rsp:[.085,.045,.015,.006,.004,.002,.0015,.001],sway:[1,1,1,1,.96,.92,.9,.89]}),
 slot('trigger','Rifle','Trigger','Factory trigger',[['Tuned trigger',120],['Match trigger',480],['Electronic two-stage',1300],['Featherweight trigger',3000]],
  {flinch:[1,.85,.7,.62,.55],squeeze:[1,1,1,.92,.85]}),
 slot('stock','Rifle','Stock','Fixed stock',[['Adjustable cheekpiece',210],['Fully adjustable stock',880],['Carbon stock',2200],['Fitted custom stock',5200]],
  {settle:[1,.85,.7,.65,.6],sway:[1,1,.95,.93,.91]}),
 slot('sights','Rifle','Sights','Plain ring',[['Diopter sight',160],['Match diopter, clear ring',520],['Iris diopter with filters',1600],['Fitted optic set',4200],['Levelled competition optic',9000]],
  {sway:[1,.96,.92,.88,.83,.81],settle:[1,1,1,1,.9,.86]}),
 slot('barrel','Rifle','Barrel','Stock barrel',[['Lapped barrel',600],['Cryo-treated barrel',1800],['Barrel with tuner',5000]],
  {spread:[1,.92,.85,.78],wind:[1,.96,.92,.87]}),
 slot('butt','Rifle','Buttplate','Flat plate',[['Adjustable buttplate',130],['Hook buttplate',480],['Machined hook set',1400]],
  {settle:[1,.94,.89,.84],drain:[1,.97,.94,.91]}),
 slot('sling','Rifle','Sling','No sling',[['Web sling',40],['Leather sling',170],['Fitted cuff sling',620]],{sway:[1,.97,.95,.93]}),
 slot('pellets','Ammo','Pellets and rounds','Bulk tin',[['Match pellets',35],['Batch-tested pellets',160],['Head-size sorted pellets',420],['Barrel-matched lot',950],['Championship lot',2000]],
  {psp:[.05,.025,.01,.006,.002,.001]}),
 slot('cylinder','Ammo','Air cylinder','Borrowed cylinder',[['Fresh cylinder',90],['Regulated cylinder',340],['Matched regulator',1100]],
  {flinch:[1,.93,.87,.8],spread:[1,.97,.95,.93]}),
 slot('cleaning','Ammo','Care and testing','A rag',[['Cleaning rod set',35],['Full cleaning kit',150],['Chronograph and kit',520]],{spread:[1,.96,.93,.9]}),
 slot('jacket','Clothing','Jacket','Hoodie',[['Used canvas jacket',180],['Fitted match jacket',750],['Competition-cut jacket',1900],['Made-to-measure jacket',4500]],
  {sway:[1,.86,.74,.7,.67]}),
 slot('trousers','Clothing','Trousers','Jeans',[['Used canvas trousers',140],['Fitted match trousers',560],['Reinforced trousers',1400],['Made-to-measure trousers',3200]],
  {drain:[1,.86,.74,.69,.65]}),
 slot('boots','Clothing','Boots','Sneakers',[['Flat-soled boots',90],['Match boots',450],['Carbon-sole boots',1500]],{sway:[1,.94,.91,.89]}),
 slot('glove','Clothing','Glove','Bare hand',[['Padded glove',45],['Match glove',260],['Molded glove',900]],{pulse:[1,.67,.55,.46]}),
 slot('under','Clothing','Underlayer','T-shirt',[['Cotton underlayer',30],['Shooting sweater',140],['Warm technical layer',420]],{pulse:[1,.92,.85,.8],drain:[1,.98,.96,.94]}),
 slot('ears','Protection','Ear protection','None',[['Foam plugs',15],['Passive muffs',90],['Electronic muffs',380],['Custom-molded plugs',1100],['Active noise cancelling',2600]],
  {nerve:[1,.94,.89,.84,.78,.74]}),
 slot('visor','Protection','Visor','None',[['Visor and blinder',30],['Full blinder set',180],['Tinted match optics',600]],{nerve:[1,.9,.86,.83]}),
 slot('glasses','Protection','Shooting glasses','None',[['Clear safety glasses',25],['Shooting frame',220],['Prescription frame and lens',900]],{window:[1,1.04,1.07,1.1],c:[0,1,2,3]}),
 slot('cap','Protection','Headgear','Bare head',[['Shooting cap',30],['Side blinds',110],['Fitted headgear',380]],{s:[0,2,3,5]}),
 slot('stand','Resting','Rifle stand','None',[['Folding rifle stand',70],['Adjustable match stand',320],['Counterweighted stand',1100],['Self-balancing stand',2800]],
  {recover:[1,1.25,1.5,1.8,2.1]}),
 slot('seat','Resting','Seat','Standing around',[['Folding stool',55],['Range chair with back',260],['Recovery recliner',900],['Heated range chair',2200]],
  {calm:[1,.76,.56,.4,.34],drain:[1,1,.96,.91,.89]}),
 slot('care','Resting','Recovery','The couch',[['Stretching mat',60],['Physio plan',520],['Sports massage',1500],['Sleep and nutrition coach',3600],['Recovery team',8000]],
  {fresh:[0,4,9,14,20,26]}),
 slot('mat','Resting','Shooting mat','Bare floor',[['Foam mat',45],['Grip prone mat',180],['Contoured mat',600]],{calm:[1,.94,.88,.82],e:[0,1,2,3]}),
 slot('sleep','Resting','Sleep','Late-night TV',[['Blackout blinds',60],['Good mattress',450],['Sleep tracker and plan',1300]],{fresh:[0,2,4,6]}),
 slot('meals','Resting','Meals','Vending machine',[['Packed lunches',40],['Meal plan',300],['Team nutritionist',1600]],{tired:[1,.93,.87,.8]}),
 slot('finder','Practice','Sighting device','None',[['Personal sighting device',95],['Electronic aim trainer',680],['Video hold analysis',2600]],
  {advice:[0,1,2,2],train:[0,0,10,16]}),
 slot('home','Practice','Home range','None',[['Garage target frame',150],['Full 10 m home range',1400],['Electronic target lane',4800]],{train:[0,6,15,24]}),
 slot('gym','Practice','Gym','Stairs at home',[['Gym pass',120],['Core programme',500],['Strength coach',2200]],{e:[0,2,4,7],drain:[1,.96,.93,.9]}),
 slot('board','Practice','Balance work','Kitchen floor',[['Balance board',50],['Wobble platform',260],['Force plate',1900]],{c:[0,2,4,6]}),
 slot('book','Practice','Match log','Memory',[['Shot notebook',10],['Match log app',130],['Performance analyst',2600]],{train:[0,4,8,14]}),
 slot('breather','Mind','Breath training','Nothing',[['Breathing app',25],['Breathing trainer',150],['Respiration coach',1200]],{b:[0,2,4,7],window:[1,1.03,1.06,1.1]}),
 slot('monitor','Mind','Heart monitor','Two fingers on a wrist',[['Chest strap',60],['Heart-rate watch',250],['Biofeedback rig',1500]],{pulse:[1,.92,.84,.74],calm:[1,.95,.9,.84]}),
 slot('journal','Mind','Mental game','Nothing written',[['Match journal',15],['Visualisation course',300],['Mental performance plan',2400]],{s:[0,2,4,7],nerve:[1,.96,.92,.88]}),
 slot('skis','Skiing','Skis','Borrowed skis',[['Club skis',180],['Race skis',800],['Factory race pairs',3200]],{ski:[0,4,9,14]}),
 slot('poles','Skiing','Poles','Old poles',[['Aluminium poles',50],['Composite poles',220],['Carbon race poles',750]],{ski:[0,2,4,6]}),
 slot('wax','Skiing','Wax','Candle stub',[['Basic wax box',40],['Race wax set',260],['Wax technician',1800]],{ski:[0,2,4,7]}),
 slot('suit','Skiing','Ski suit','Sweatpants',[['Ski suit',90],['Race suit',400],['Custom speed suit',1400]],{ski:[0,1,3,4],drain:[1,.98,.96,.94]}),
 slot('teamkit','Team','Team kit','Odd shirts',[['Matching shirts',60],['Team warm-ups',300],['Team room fit-out',1200]],{chem:[0,10,20,35]}),
 slot('travel','Team','Travel','The bus',[['Shared van',150],['Travel case and van',700],['Hotel budget',2800]],{tired:[1,.95,.9,.85],chem:[0,5,10,15]}),
 slot('media','Team','Media','Nobody knows you',[['Patch jacket',80],['Personal web page',350],['Agent',3000]],{prize:[0,8,16,30]})];
/* ---------- Harder to finish: dearer levels, tier locks, and a last level that money alone can't buy ---------- */
const nice=v=>{const m=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.round(v/m)*m};
const tierFor=price=>price>=12000?3:price>=3000?2:price>=600?1:0;
// trophies: [how many you have, what the shop calls them]
const TROPHY={
 champ:[c=>c.champ,'world championship','world championships'],
 gold:[c=>c.medals[0],'gold medal','gold medals'],
 ar10:[c=>c.wins.ar10,'10 m match win','10 m match wins'],
 r50:[c=>c.wins.r50,'50 m match win','50 m match wins'],
 r300:[c=>c.wins.r300,'300 m match win','300 m match wins'],
 p3:[c=>c.wins.p3,'three positions win','three positions wins'],
 bia:[c=>c.wins.bia,'biathlon win','biathlon wins'],
 league:[c=>c.titles,'private league title','private league titles'],
 tour:[c=>c.tourTitles,'season tour title','season tour titles'],
 club:[c=>c.clubTitles,'club league title','club league titles'],
 postal:[c=>c.teamTitles.postal,'local series title','local series titles'],
 regional:[c=>c.teamTitles.regional,'regional team title','regional team titles'],
 national:[c=>c.teamTitles.national,'national team title','national team titles'],
 shot:[c=>c.high>=10.8?1:0,'shot of 10.8 or better','shots of 10.8 or better']};
// the last level of every slot: name, price, trophy, how many
const MASTER={
 rifle:['World champion’s rifle',90000,'champ',1],trigger:['Hair-fine world trigger',12000,'gold',25],stock:['Sculpted gold stock',16000,'p3',5],sights:['Master optic',20000,'r300',5],barrel:['Hand-lapped master barrel',17000,'r50',5],butt:['Cast-to-shoulder plate',7200,'p3',3],sling:['Hand-stitched world sling',5400,'r50',3],
 pellets:['Private factory run',11000,'league',3],cylinder:['Titanium cylinder',7200,'gold',15],cleaning:['Ballistics lab',5400,'ar10',8],
 jacket:['National squad jacket',17000,'national',1],trousers:['Tour winner’s trousers',12000,'tour',2],boots:['Gold-sole boots',6600,'gold',10],glove:['Cast-moulded glove',5400,'gold',8],under:['Champion’s base layer',4200,'gold',5],
 ears:['Gold studio muffs',8400,'gold',12],visor:['Champion’s visor',5400,'ar10',5],glasses:['Ten-nine lens set',7800,'shot',1],cap:['Title headgear',4800,'postal',1],
 stand:['Champion’s stand',9000,'gold',20],seat:['Winner’s lounge chair',8400,'league',2],care:['Private clinic',27000,'tour',1],mat:['Gold-stitched mat',4800,'p3',2],sleep:['Altitude sleep room',14000,'tour',2],meals:['Private chef',13000,'club',1],
 finder:['Motion-capture rig',16000,'shot',1],home:['Own 50 m range',36000,'tour',3],gym:['High-performance centre',18000,'bia',3],board:['Motion lab',13000,'gold',18],book:['Data science team',17000,'gold',30],
 breather:['Freediving coach',9600,'ar10',10],monitor:['Lab physiologist',12000,'champ',1],journal:['Champion’s mindset coach',14000,'regional',1],
 skis:['World cup race fleet',18000,'bia',5],poles:['Gold race poles',5400,'bia',1],wax:['Wax truck',14000,'bia',3],suit:['Wind-tunnel suit',11000,'bia',8],
 teamkit:['Club house of your own',24000,'national',1],travel:['Private team coach',27000,'club',2],media:['Global sponsor deal',36000,'champ',1]};
const grow=(key,L)=>{const a=L[L.length-2],b=L[L.length-1],kind=FX[key][0];
 if(a===b)return b;
 if(key==='rsp'||key==='psp')return +(b*.7).toFixed(5);
 if(kind==='x')return +(b*Math.pow(b/a,.8)).toFixed(3);
 if(kind==='up')return +(b+(b-a)*.8).toFixed(3);
 return b+Math.max(1,Math.round((b-a)*.8))};
for(const q of KIT){
 const F=q.id==='rifle'?[1.2,1.5,1.5,1.5,1.6,1.7,1.8]:[1.3,1.8,2.2,2.6,3,3];
 q.ups=q.ups.map(([n,v],i)=>[n,nice(v*F[i])]);
 const [name,price,trophy,need]=MASTER[q.id];q.ups.push([name,price]);q.master={trophy,need};
 for(const k of Object.keys(q.fx))q.fx[k]=[...q.fx[k],grow(k,q.fx[k])]}
// kit that also builds know-how or a following
const SOCFX={intel:{book:[0,2,5,8,12],finder:[0,3,6,9,14],journal:[0,1,2,4,6]},charm:{media:[0,4,8,12,18],teamkit:[0,2,3,5,8]}};
for(const k in SOCFX)for(const id in SOCFX[k])KIT.find(q=>q.id===id).fx[k]=SOCFX[k][id];
// what stands between you and the next level: null if only money does
function lockOn(q,c=C){const i=c.gear[q.id],nx=q.ups[i];if(!nx)return null;
 if(i===q.ups.length-1){const [have,one,many]=TROPHY[q.master.trophy],n=have(c),need=q.master.need;return n>=need?null:`Needs ${need>1?`${need} ${many}`:`a ${one}`}${need>1?`. You have ${n}`:''}`}
 const t=tierFor(nx[1]);return c.tier<t?`Sold to ${['independents','club shooters','national squad shooters','world circuit shooters'][t]} and up`:null}
const trophyText=q=>{const [,one,many]=TROPHY[q.master.trophy],n=q.master.need;return n>1?`${n} ${many}`:`a ${one}`};
const SHELVES=['Rifle','Ammo','Clothing','Protection','Resting','Practice','Mind','Skiing','Team'];

const GCOLOR={ar10:'#cf1f2b',r50:'#1c74b0',r300:'#14213d',p3:'#e8a913',bia:'#2f8f6b',rt:'#d4641c',ft:'#7b4f9e'};
const giftText=fx=>Object.entries(fx).map(([k,v])=>fxText(k,v)).filter(Boolean).join(', ');
function fxText(key,v){const [kind,label]=FX[key];
 if(kind==='x')return v<1?`${Math.round((1-v)*100)}% less ${label}`:'';
 if(kind==='up')return v>1?`${Math.round((v-1)*100)}% ${label}`:'';
 if(kind==='add')return v?`+${v} ${label}`:'';
 if(kind==='pct')return v?`+${v}% ${label}`:'';
 if(key==='advice')return v?v>1?'calls exact clicks':'shows which way to dial':'';
 return v<(key==='rsp'?.085:.05)?key==='rsp'?'tighter rifle':'fewer flyers':''}
const itemFx=(q,lv)=>Object.keys(q.fx).map(k=>fxText(k,q.fx[k][lv])).filter(Boolean).join(', ');
const levelName=(q,lv)=>lv?q.ups[lv-1][0]:q.base;
/* ---------- Milestone gear: nobody sells it. Each discipline hands out five pieces ---------- */
const MILES=[
 ['wins','Three match wins',(id,q)=>(q.wins?.[id]|0)>=3],
 ['peak','A best match at three stars',(id,q)=>peakRank(id,q)>=3],
 ['hard','A hardened match win',(id,q)=>(q.hwins?.[id]|0)>=1],
 ['world','A world title',(id,q)=>!!q.crowns?.[id]],
 ['extreme','An extreme match win',(id,q)=>(q.xwins?.[id]|0)>=1]];
const GIFTS={ // one per milestone, in the order above
 ar10:[['Winner’s pellet tin',{spread:.96}],['Molded grip',{flinch:.94}],['Hardened shooting glasses',{sway:.96}],['Gold thumb rest',{window:1.07}],['Long-lane sight tube',{breath:.9}]],
 r50:[['Range flags',{wind:.92}],['Bloop tube',{sway:.96}],['Wind logbook',{wind:.92}],['Tested ammunition lot',{spread:.94}],['Mirage band',{pulse:.9}]],
 r300:[['Rear sandbag',{settle:.9}],['Shooting mitt',{pulse:.92}],['Ballistics card',{wind:.92}],['Bedded action',{spread:.94}],['Recoil brake',{flinch:.93}]],
 p3:[['Kneeling roll',{recover:1.08}],['Palm rest',{drain:.92}],['Padded sling',{sway:.96}],['Stiffened jacket',{sway:.95}],['Quick-change kit',{tired:.92}]],
 bia:[['Race harness',{drain:.92}],['Snow clip',{ski:3}],['Heart-rate strap',{calm:.9}],['Stone-ground skis',{ski:5}],['Altitude tent',{nerve:.93}]],
 rt:[['Swing weight',{sway:.96}],['Lead sight ring',{settle:.9}],['Track timer',{window:1.06}],['Quick trigger shoe',{flinch:.94}],['Pivot stance mat',{drain:.92}]],
 ft:[['Range finder card',{wind:.92}],['Seated cushion',{sway:.96}],['Parallax wheel',{spread:.95}],['Bubble level',{flinch:.95}],['Windicator',{wind:.9}]]};
function earned(){let q;try{q=C}catch{return []}if(!q?.wins||!q.life)return [];const out=[];
 for(const id in GIFTS)GIFTS[id].forEach(([name,fx],i)=>{if(MILES[i][2](id,q))out.push({id,i,name,fx,key:`${id}-${MILES[i][0]}`})});return out}
function gearFx(key,gear=C.gear){const kind=FX[key][0],times=kind==='x'||kind==='up';let v=times?1:0;
 for(const q of KIT){const L=q.fx[key];if(!L)continue;const x=L[gear[q.id]|0];if(times)v*=x;else if(key==='advice')v=Math.max(v,x);else v+=x}
 for(const r of earned()){const x=r.fx[key];if(x!=null){if(times)v*=x;else v+=x}}return v}

/* ---------- Classes: the format you shoot every competition in until you change ---------- */
const CLASSES={
 ar10:{name:'10 m air rifle',short:'10 m',icon:'sights',shift:0,
  about:'Indoors, standing, on the 10 m card. Where everyone starts.'},
 r50:{name:'50 m rifle',short:'50 m',icon:'barrel',gate:['c',80],adv:'hold',shift:-.55,d:50,rs:.0125,wind:[1,2.5,.3],
  about:'Outdoors with a scope. The wind bends the shot and a steady hold matters. Matches build Hold.'},
 r300:{name:'300 m rifle',short:'300 m',icon:'peak',gate:['c',90],adv:'hold',shift:-.95,d:300,rs:.08,wind:[2,4.5,.6],
  about:'Long range. Dial 13 clicks up, read the flags and hold. Matches build Hold fastest.'},
 p3:{name:'Three positions',short:'3P',icon:'board',gate:['b',80],adv:'position',shift:-.45,
  about:'A third kneeling, then prone, then standing. Prone is the steadiest and standing decides it. Matches build Position.'},
 bia:{name:'Biathlon',short:'Biathlon',icon:'ski',gate:['e',70],adv:'ski',shift:0,
  about:'Ski loops against the clock, with five targets prone and five standing. Misses cost 25 seconds. Matches build Skiing.'},
 rt:{name:'10 m running target',short:'Running',icon:'run',gate:['s',65],adv:'hold',shift:-.5,
  about:'The target runs across the lane and back. Follow it, breathe, and squeeze without stopping. Matches build Hold.'},
 ft:{name:'Field target',short:'Field',icon:'field',gate:['e',55],adv:'hold',shift:-.6,d:40,rs:.01,wind:[.8,2,.3],
  about:'Outdoors, with a new range for every shot. Read it off the card, dial the clicks and watch the wind. Matches build Hold.'}};

/* ---------- Mastery and hardened versions ---------- */
const MASTERY=[3,8,15,25,40]; // match wins in one discipline for each level
const MAXSTAT=100+10*Object.keys(CLASSES).length*MASTERY.length+2*2*Object.keys(CLASSES).length*5+4*3+50; // wins, best-match and form stars, years off, experience
const rankOf=(id,q=C)=>MASTERY.filter(n=>q.wins[id]>=n).length;
const mastery=(q=C)=>Object.keys(CLASSES).reduce((a,id)=>a+rankOf(id,q),0);
const statCap=(q=C)=>100+10*mastery(q)+2*scoreRanks(q)+4*Math.min(3,q.offDone||0)+experience(q); // a full year off lifts the ceiling
// and so does every season you've been at it, so training still counts for something late on
const experience=q=>2*clamp((q.season|0)-1,0,25);
const heat=(q=C)=>Object.values(q.crowns||{}).filter(Boolean).length; // hardened versions unlocked
// an extreme version opens above the hardened one, after enough hardened match wins
const EXWINS=3,exOpen=(id,q=C)=>(q.hwins?.[id]|0)>=EXWINS;
// which version of a discipline you shoot isn't a choice: it follows what you've done in it
const hardLv=(q=C)=>exOpen(q.cls,q)?2:q.crowns?.[q.cls]?1:0,VERSION=['',', hardened',', extreme'];
/* The evolving ecosystem. The sport gets a step better every season, and every five to ten seasons a generation
   retires and some of that falls away. The same career always sees the same history */
function ecoOf(q=C){
 const season=q.season|0,r=rng(((q.nm?.s>>>0)||7)+911),gap=()=>5+Math.floor(r()*6);let v=0,next=1+gap(),dip=false,last=0;
 for(let s=2;s<=season;s++){dip=s===next;if(dip){v*=.75;next+=gap();last=s}else v+=1}
 return {level:+Math.min(20,v).toFixed(2),dip,last,next}}
// what prizes and buy-ins are multiplied by
const payX=(q=C)=>+(1+.25*heat(q)+.02*mastery(q)+[0,.25,.6][hardLv(q)]+.2*(q.scene||0)+.08*rankOf(q.cls,q)).toFixed(2);
// the difficulty multiplier also climbs with each step up the ladder. It lifts the field and shrinks what your stats are worth
const diffX=(q=C)=>{if(q.versus)return 1;const e=ecoOf(q);return +Math.max(1,payX(q)+.2*(q.tier||0)+[0,.1,.4][hardLv(q)]+.04*e.level-(e.dip?.2:0)).toFixed(2)};
const worth=(q=C)=>+clamp(1/(1+.22*(diffX(q)-1)),.6,1).toFixed(3); // the share of your stats that counts on the line
const edge=(q=C)=>Math.min(2.2,1+.35*(diffX(q)-1));             // how much timing matters
const lineStat=(k,q=C)=>effStat(k,q)*worth(q);
const STAKE=[10,20,60,150],round5=v=>Math.round(v/5)*5,pays=v=>round5(v*payX()*(1+.08*tu('desk')));
const buyIn=v=>{const f=payX()>1?Math.max(5,round5(v*payX()+STAKE[C.tier]*(payX()-1))):v,t=tu('travel');return f&&t?round5(f*(1-.2*t)):f};
// what a stat above 100 is worth: less of a bad thing, or more of a good one
const overLess=(v,k=.6)=>1/(1+Math.max(0,v-100)/100*k),overMore=(v,k=.35)=>1+Math.max(0,v-100)/100*k;
const toughen=(a,lv)=>a<10.75?a+(10.75-a)*(1-Math.pow(.95,lv)):a; // each level closes 5% of the gap to a near-perfect shooter
const HARD={ar10:'A third less time on every shot.',r50:'Stronger, gustier wind that nobody calls for you.',r300:'Stronger, gustier wind that nobody calls for you.',p3:'Shakier kneeling and standing, on a shorter clock.',bia:'Misses cost 40 seconds and you reach the range with your heart higher.',rt:'A faster target and less time on every shot.',ft:'Gustier wind that nobody calls for you, on a shorter clock.'};
const EXTREME={ar10:'15 m instead of 10, half the usual time on every shot, and no auto sight-in.',
 r50:'100 m instead of 50, half the usual time, fiercer wind, and no auto sight-in.',
 r300:'500 m instead of 300, half the usual time, fiercer wind, and no auto sight-in.',
 p3:'15 m instead of 10, half the usual time, and much shakier kneeling and standing.',
 bia:'Smaller targets, 40 seconds a bout, misses cost 55 seconds, and you arrive with your heart higher still.',
 rt:'The target runs almost twice as fast, on half the usual time, with no auto sight-in.',
 ft:'Ranges out to 75 meters, half the usual time and fiercer wind.'};
// what changes on the line at extreme: further away, on a target that gets smaller to the eye
const XRANGE={ar10:{d:15},p3:{d:15},r50:{d:100,rs:.019},r300:{d:500,rs:.11}};
const TIMEX=[1,2/3,1/2],FINALPER=[25,17,12];
// how much wider the field's scores spread on the extreme targets
const XSPREAD={ar10:.1,p3:.1,r50:.1,r300:.15,rt:.12,ft:.15};

/* ---------- The club table. Who's in it is drawn with the names, see clubs.js ---------- */
const CLUBS=[];
const TEAMROUNDS=[ // the road: a local series, then regionals, nationals and a cup between countries
 {name:'Local club series',key:'postal',champs:'local series champions',field:8,press:.35,need:4,goal:'Points add up over the rounds. The top four in the series go to the regionals.'},
 {name:'Regional team championship',key:'regional',champs:'regional champions',field:10,press:.55,need:3,goal:'The top three clubs go to the nationals.'},
 {name:'National team championship',key:'national',champs:'national champions',field:12,press:.72,need:3,goal:'The top three clubs go on to the Continental Club Cup.'},
 {name:'Continental Club Cup',key:'continental',champs:'Continental Cup winners',field:12,press:.85,need:1,goal:'The strongest clubs from other countries. There’s one winner.'}];
