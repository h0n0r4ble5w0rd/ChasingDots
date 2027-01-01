// Static tables: the shop, the shooting classes and the teams
/* ---------- What gear can change ---------- */
const FX={ // kind x: a multiplier where less is better. up: more is better. add and pct: points. set: special
 sway:['x','sway'],flinch:['x','flinch at the break'],spread:['x','shot spread'],nerve:['x','pressure'],pulse:['x','pulse in the sights'],
 drain:['x','arm fatigue'],calm:['x','time to calm down at rest'],settle:['x','time to settle'],wind:['x','wind drift'],squeeze:['x','squeeze time'],
 breath:['x','breath movement'],tired:['x','freshness spent'],window:['up','longer steady breath'],recover:['up','faster arm recovery'],
 b:['add','Breathing'],prone:['add','Prone'],kneel:['add','Kneeling'],stand:['add','Standing'],c:['add','Control'],s:['add','Stress management'],e:['add','Efficiency'],move:['add','Movement'],fresh:['add','freshness a week'],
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
 slot('skis','Skiing','Skis','Borrowed skis',[['Club skis',180],['Race skis',800],['Factory race pairs',3200]],{move:[0,4,9,14]}),
 slot('poles','Skiing','Poles','Old poles',[['Aluminium poles',50],['Composite poles',220],['Carbon race poles',750]],{move:[0,2,4,6]}),
 slot('wax','Skiing','Wax','Candle stub',[['Basic wax box',40],['Race wax set',260],['Wax technician',1800]],{move:[0,2,4,7]}),
 slot('suit','Skiing','Ski suit','Sweatpants',[['Ski suit',90],['Race suit',400],['Custom speed suit',1400]],{move:[0,1,3,4],drain:[1,.98,.96,.94]}),
 slot('teamkit','Team','Team kit','Odd shirts',[['Matching shirts',60],['Team warm-ups',300],['Team room fit-out',1200]],{chem:[0,10,20,35]}),
 slot('travel','Team','Travel','The bus',[['Shared van',150],['Travel case and van',700],['Hotel budget',2800]],{tired:[1,.95,.9,.85],chem:[0,5,10,15]}),
 slot('media','Team','Media','Nobody knows you',[['Patch jacket',80],['Personal web page',350],['Agent',3000]],{prize:[0,8,16,30]}),
 // a support for each of the four positions. `v2` keeps them out of what a first-game career is measured against
 {...slot('palm','Rifle','Hand stop and fore-end','Bare fore-end',[['Hand stop',60],['Rail and adjustable stop',320],['Anatomic fore-end',1500]],{prone:[0,2,4,7],drain:[1,.99,.98,.97]}),v2:true},
 {...slot('roll','Clothing','Kneeling roll','A rolled towel',[['Canvas kneeling roll',40],['Strapped match roll',210],['Air kneeling roll',900]],{kneel:[0,2,4,7],calm:[1,.99,.97,.95]}),v2:true},
 {...slot('stance','Practice','Stance trainer','Socks on lino',[['Marked stance mat',45],['Balance beam',290],['Pressure plates',2100]],{stand:[0,2,4,7],sway:[1,.99,.98,.97]}),v2:true},
 {...slot('mover','Practice','Moving target rig','A tin on a string',[['Clockwork trolley',70],['Motor running lane',380],['Curved track rig',2400]],{move:[0,2,4,7],settle:[1,.99,.98,.96]}),v2:true}];
/* ---------- Harder to finish: dearer levels, tier locks, and a last level that money alone can't buy ---------- */
const nice=v=>{const m=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-1));return Math.round(v/m)*m};
const tierFor=price=>price>=12000?3:price>=3000?2:price>=600?1:0;
// trophies: [how many you have, what the shop calls them]
const TROPHY={
 champ:[c=>c.champ,'world championship','world championships'],
 gold:[c=>c.medals[0],'gold medal','gold medals'],
 ar10:[c=>c.wins.ar10,'10 m match win','10 m match wins'],
 r50:[c=>c.wins.r50+c.wins.pr50,'50 m match win','50 m match wins'],
 r300:[c=>c.wins.r300+c.wins.lr,'long range match win','long range match wins'],
 p3:[c=>c.wins.p3+c.wins.rapid,'three positions or rapid fire win','three positions or rapid fire wins'],
 bia:[c=>c.wins.bia+c.wins.sb,'biathlon win','biathlon wins'],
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
 teamkit:['Club house of your own',24000,'national',1],travel:['Private team coach',27000,'club',2],media:['Global sponsor deal',36000,'champ',1],
 palm:['Gold-set fore-end',8400,'gold',10],roll:['Champion’s cork roll',6600,'p3',3],stance:['Balance capture frame',13000,'ar10',12],mover:['Moving-target hall',18000,'bia',3]};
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
/* ---------- Signature sets: a shelf's last three pieces, sold once everything else on it is at its best ---------- */
const SIGPRICE=[12000,24000,45000];
const sig=(shelf,name,ups,fx)=>({id:'sig_'+shelf.toLowerCase(),shelf,name,base:'Sealed case',ups:ups.map((n,i)=>[n,SIGPRICE[i]]),fx,sig:true});
const SIG=[
 sig('Rifle','Signature rifle',['Tuned bloop tube','Barrel damper set','One-of-one action'],{sway:[1,.98,.96,.93],flinch:[1,.98,.96,.93]}),
 sig('Ammo','Signature ammunition',['Cold-stored lots','Hand-weighed pellets','Your own pellet die'],{spread:[1,.97,.94,.9],wind:[1,.98,.96,.93]}),
 sig('Clothing','Signature clothing',['Cooling vest','Support harness','Cut-from-scan suit'],{drain:[1,.97,.94,.9],sway:[1,.99,.98,.96]}),
 sig('Protection','Signature eyes and ears',['Polarised shield','Adaptive lens','Silent studio headset'],{nerve:[1,.97,.94,.9],pulse:[1,.97,.94,.9]}),
 sig('Resting','Signature recovery',['Cold plunge','Red light room','Recovery pod'],{fresh:[0,2,4,7],tired:[1,.97,.94,.9]}),
 sig('Practice','Signature range',['Laser trainer','Sensor lab','Your own centre'],{train:[0,3,6,10],settle:[1,.98,.96,.93]}),
 sig('Mind','Signature mind',['Float tank','Feedback headset','Your own support staff'],{calm:[1,.97,.94,.9],intel:[0,2,4,7]}),
 sig('Skiing','Signature skiing',['Roller slope','Moulded boots','Snow machine'],{move:[0,2,4,7],tired:[1,.99,.98,.96]}),
 sig('Team','Signature club',['Club minibus','Trophy cabinet','Junior wing'],{chem:[0,8,16,30],charm:[0,2,4,7]})];
const ALLKIT=[...KIT,...SIG];
const shelfDone=(s,c=C)=>KIT.every(q=>q.shelf!==s||(c.gear[q.id]|0)>=q.ups.length);
const sigOpen=(q,c=C)=>(c.gear[q.id]|0)>0||shelfDone(q.shelf,c);
// each prestige puts a quarter on top of the price before it: 1.25, then 1.56, 1.95 and so on
const priceUp=(c=C)=>PRESTIGECOST**(c?.prestige|0);
const priceOf=(v,c=C)=>{const m=priceUp(c)*(1-.03*tu('kitdeal',c));return m===1?v:Math.round(v*m/5)*5};
// what stands between you and the next level: null if only money does
function lockOn(q,c=C){const i=c.gear[q.id]|0,nx=q.ups[i];if(!nx)return null;
 if(q.sig)return sigOpen(q,c)?null:'Needs everything else on this shelf at its best';
 if(i===q.ups.length-1){const [have,one,many]=TROPHY[q.master.trophy],n=have(c),need=q.master.need;return n>=need?null:`Needs ${need>1?`${need} ${many}`:`a ${one}`}${need>1?`. You have ${n}`:''}`}
 const t=tierFor(nx[1]);return c.tier<t?`Sold to ${['independents','club shooters','national squad shooters','world circuit shooters'][t]} and up`:null}
const trophyText=q=>{const [,one,many]=TROPHY[q.master.trophy],n=q.master.need;return n>1?`${n} ${many}`:`a ${one}`};
const SHELVES=['Rifle','Ammo','Clothing','Protection','Resting','Practice','Mind','Skiing','Team'];

const GCOLOR={Rifle:'#cf1f2b',Ammo:'#d4641c',Clothing:'#e8a913',Protection:'#2f8f6b',Resting:'#1c74b0',Practice:'#14213d',Mind:'#7b4f9e',Skiing:'#3aa6b9',Team:'#8c5a2b'};
const giftText=fx=>Object.entries(fx).map(([k,v])=>fxText(k,v)).filter(Boolean).join(', ');
function fxText(key,v){const [kind,label]=FX[key];
 if(kind==='x')return v<1?`${Math.round((1-v)*100)}% less ${label}`:'';
 if(kind==='up')return v>1?`${Math.round((v-1)*100)}% ${label}`:'';
 if(kind==='add')return v?`+${v} ${label}`:'';
 if(kind==='pct')return v?`+${v}% ${label}`:'';
 if(key==='advice')return v?v>1?'calls exact clicks':'shows which way to dial':'';
 return v<(key==='rsp'?.085:.05)?key==='rsp'?'tighter groups':'fewer flyers':''}
const itemFx=(q,lv)=>Object.keys(q.fx).map(k=>fxText(k,q.fx[k][lv])).filter(Boolean).join(', ');
const levelName=(q,lv)=>lv?q.ups[lv-1][0]:q.base;
/* ---------- Milestone gear: nobody sells it. Each shop shelf hands out three pieces as you fill it ---------- */
const MILES=[
 ['start','One upgrade on every piece',(items,q)=>items.every(k=>(q.gear[k.id]|0)>=1)],
 ['half','Every piece half way up',(items,q)=>items.every(k=>(q.gear[k.id]|0)>=Math.ceil(k.ups.length/2))],
 ['full','Every piece at its best',(items,q)=>items.every(k=>(q.gear[k.id]|0)>=k.ups.length)]];
const GIFTS={ // one per milestone, in the order above
 Rifle:[['Rifle sock',{settle:.94}],['Armorer’s gauge',{spread:.93}],['Maker’s signature action',{sway:.92,flinch:.92}]],
 Ammo:[['Winner’s ammunition tin',{spread:.95}],['Lot records',{spread:.93,wind:.94}],['Factory test slot',{spread:.9,wind:.9}]],
 Clothing:[['Kit bag',{drain:.94}],['Tailor’s fitting',{sway:.95}],['National squad blazer',{sway:.93,prize:6}]],
 Protection:[['Spare lens case',{pulse:.94}],['Custom ear molds',{nerve:.93}],['Full match eyewear',{nerve:.92,window:1.08}]],
 Resting:[['Travel pillow',{fresh:2}],['Recovery boots',{tired:.9}],['Physio on call',{tired:.9,fresh:3}]],
 Practice:[['Practice diary',{train:4}],['Home range lighting',{train:6}],['Training room',{train:10,e:2}]],
 Mind:[['Quiet corner',{calm:.9}],['Sports psychologist',{intel:4}],['Settled routine',{nerve:.91,calm:.88}]],
 Skiing:[['Glide tape',{move:3}],['Wax bench',{move:5}],['Service truck',{move:7,drain:.93}]],
 Team:[['Team scarf',{chem:6}],['Club banner',{chem:10}],['Press day',{prize:8,charm:5}]]};
function earned(){let q;try{q=C}catch{return []}if(!q?.gear)return [];const out=[];
 for(const shelf of SHELVES){const items=KIT.filter(k=>k.shelf===shelf);GIFTS[shelf].forEach(([name,fx],i)=>{if(MILES[i][2](items,q))out.push({id:shelf,i,name,fx,key:`${shelf}-${MILES[i][0]}`})})}return out}
function gearFx(key,gear=C.gear){const kind=FX[key][0],times=kind==='x'||kind==='up';let v=times?1:0;
 for(const q of ALLKIT){const L=q.fx[key];if(!L)continue;const x=L[gear[q.id]|0];if(times)v*=x;else if(key==='advice')v=Math.max(v,x);else v+=x}
 for(const r of earned()){const x=r.fx[key];if(x!=null){if(times)v*=x;else v+=x}}return v}

/* ---------- Disciplines: four paths of three. Each path starts with a format anyone can shoot,
   and the next two open one at a time, as you win in the one before and that path's proficiency grows ---------- */
const PATHS={
 indoor:{name:'Indoor',stat:'b',text:'Still air and a still body. It grows with your breathing.'},
 outdoor:{name:'Outdoor',stat:'c',text:'Wind and distance. It grows with your control.'},
 field:{name:'Field',stat:'e',text:'Read the ground and don’t waste time. It grows with your efficiency.'},
 action:{name:'Action',stat:'s',text:'Moving targets and a pounding heart. It grows with your stress management.'}};
const HOMEOFF=10; // the path you started on opens that much sooner
// kind decides how a match runs: air, pos (three positions), clock, out, field, run or bia (a race)
const CLASSES={
 ar10:{name:'10 m air rifle',short:'10 m',path:'indoor',kind:'air',icon:'sights',pos:['stand'],shift:0,
  about:'Indoors, standing, on the 10 m card. The purest test of a hold.',
  intro:['A string of shots at 10 m, standing, in a heated hall with no wind.','There is nothing to blame: every point lost is breathing, hold or trigger.']},
 p3:{name:'10 m three positions',short:'3P',path:'indoor',kind:'pos',icon:'board',need:45,pos:['prone','kneel','stand'],shift:-.45,
  about:'A third kneeling, then prone, then standing. Prone is the steadiest and standing decides it.',
  intro:['Three equal parts at 10 m: kneeling, prone and standing, with a breather and two sighters between them.','Bank your points prone, then hold on when you stand.']},
 rapid:{name:'10 m rapid fire',short:'Rapid',path:'indoor',kind:'clock',icon:'s',need:60,pos:['stand'],shift:-.45,per:[9,7.5,6],
  about:'The 10 m card with a clock on every record shot. Run it out and the shot scores nothing.',
  intro:['Standing at 10 m, with a few seconds for each record shot. Sighters aren’t timed.','Start the squeeze as you settle. Waiting for the perfect picture costs you the shot.']},
 pr50:{name:'50 m prone',short:'Prone',path:'outdoor',kind:'out',icon:'mat',stance:0,pos:['prone'],shift:-.25,d:50,rs:.0125,wind:[1,2.5,.3],
  about:'Outdoors, lying down, with a scope. The hold is steady, so the wind is the contest.',
  intro:['Prone at 50 m with a scope. Read the range card and dial before you fire.','Your hold is at its steadiest, which leaves the flags to watch. Wait for the wind you zeroed in.']},
 r50:{name:'50 m rifle',short:'50 m',path:'outdoor',kind:'out',icon:'barrel',need:47,pos:['stand'],shift:-.55,d:50,rs:.0125,wind:[1,2.5,.3],
  about:'Standing at 50 m. The same wind as prone, with a far livelier hold.',
  intro:['Standing at 50 m with a scope, out in the weather.','Dial for the distance, then time the shot for a calm moment in both the wind and your hold.']},
 r300:{name:'300 m rifle',short:'300 m',path:'outdoor',kind:'out',icon:'peak',need:64,pos:['stand'],shift:-.95,d:300,rs:.08,wind:[2,4.5,.6],
  about:'Long range. Dial 13 clicks up, read the flags and hold.',
  intro:['300 m with a full-bore rifle. The bullet drops a long way and the wind moves it further.','Check the range card for elevation, then hold off for each gust.']},
 ft:{name:'Field target',short:'Field',path:'field',kind:'field',icon:'field',pos:['kneel'],shift:-.6,d:40,rs:.01,wind:[.8,2,.3],
  about:'Outdoors, with a new range for every shot. Read it off the card, dial the clicks and watch the wind.',
  intro:['An air rifle outdoors. Every shot is at a different distance.','Read the distance, dial the clicks from the card, then deal with the wind.']},
 hft:{name:'Hunter field target',short:'Hunter',path:'field',kind:'field',icon:'bal',need:47,pos:['kneel'],shift:-.75,stance:1,per:[24,20,16],ranges:[25,30,35,40,45],d:35,rs:.01,wind:[.8,2,.3],
  about:'Field target from the knee, with a clock running on every target.',
  intro:['Kneeling in the woods, a new distance each time, and a clock on each target.','Dial quickly. A slow, perfect correction that runs out of time scores nothing.']},
 lr:{name:'600 m long range',short:'600 m',path:'field',kind:'out',icon:'world',need:64,pos:['prone'],shift:-1.15,d:600,rs:.22,wind:[1.2,2.8,.35],stance:0,
  about:'Prone at 600 m. A small push of wind is a long way off center.',
  intro:['Prone at 600 m. The elevation is large and the flags matter more than anything.','Use the sighters to learn the day, and don’t chase one bad shot with the dials.']},
 rt:{name:'10 m running target',short:'Running',path:'action',kind:'run',icon:'run',pos:['stand','move'],shift:-.5,
  about:'The target runs across the lane and back. Follow it, breathe, and squeeze without stopping.',
  intro:['A card that runs back and forth across a 10 m lane.','Swing with it and squeeze while you move. Stopping to aim leaves the target gone.']},
 sb:{name:'Summer biathlon',short:'Summer bia',path:'action',kind:'bia',foot:true,icon:'run',need:47,pos:['prone','stand','move'],shift:0,
  about:'Running loops against the clock, with five targets prone and five standing. Misses cost 25 seconds.',
  intro:['Run a loop, shoot five targets, and run again. Fastest total wins.','Push the loop and you arrive with your heart racing. Every miss adds time.']},
 bia:{name:'Biathlon',short:'Biathlon',path:'action',kind:'bia',icon:'ski',need:64,pos:['prone','stand','move'],shift:0,
  about:'Ski loops against the clock, with five targets prone and five standing. Misses cost 25 seconds.',
  intro:['Ski a loop, shoot five targets, and ski again, out in the snow.','Pacing is everything: the speed you arrive with is the heart rate you shoot with.']}};
const isRace=id=>CLASSES[id]?.kind==='bia';
const needFor=(id,q=C)=>{const c=CLASSES[id];return c.need?c.need-(q.home===c.path?HOMEOFF:0):0};
// a path is a straight line, in the order above: each discipline follows the one before it
const prevOf=id=>{const L=Object.keys(CLASSES).filter(k=>CLASSES[k].path===CLASSES[id].path);return L[L.indexOf(id)-1]||null};

/* ---------- Mastery and hardened versions ---------- */
// The ceiling on a proficiency or skill before mastery and the rest, and what each prestige adds to it
const BASECAP=85,PRESTIGEMAX=99,PRESTIGEADD=3,PRESTIGECOST=1.25;
const socCap=(q=C)=>100+PRESTIGEADD*(q?.prestige|0); // Intel and Charm don't count toward Overall, so they keep their 100
const MASTERY=[3,8,15,25,40]; // match wins in one discipline for each level
// more disciplines give more ways to reach the ceiling, not a higher one: it counts seven of them
const CAPCLASSES=7;
const MAXSTAT=BASECAP+10*CAPCLASSES*MASTERY.length+2*2*CAPCLASSES*5+4*3+50+PRESTIGEMAX*PRESTIGEADD; // wins, best-match and form stars, years off, experience
const rankOf=(id,q=C)=>MASTERY.filter(n=>q.wins[id]>=n).length;
const mastery=(q=C)=>Object.keys(CLASSES).reduce((a,id)=>a+rankOf(id,q),0);
const statCap=(q=C)=>BASECAP+PRESTIGEADD*(q.prestige|0)+10*Math.min(mastery(q),CAPCLASSES*MASTERY.length)+2*Math.min(scoreRanks(q),CAPCLASSES*10)+4*Math.min(3,q.offDone||0)+experience(q); // a full year off lifts the ceiling
// and so does every season you've been at it, so training still counts for something late on
const experience=q=>2*clamp((q.season|0)-1,0,25);
const heat=(q=C)=>Math.min(CAPCLASSES,Object.values(q.crowns||{}).filter(Boolean).length); // hardened versions unlocked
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
// 2.0.0.5: everything earned was cut by a tenth. Prices, fees and wagers are unchanged
const PAYCUT=.9,paid=v=>Math.round(v*PAYCUT),paidAll=L=>L.map(paid);
const STAKE=[10,20,60,150],round5=v=>Math.round(v/5)*5,pays=v=>round5(v*payX()*(1+.08*tu('desk')+.1*tu('foundation')));
const buyIn=v=>{const f=payX()>1?Math.max(5,round5(v*payX()+STAKE[C.tier]*(payX()-1))):v,t=tu('travel');return f&&t?round5(f*(1-TRAVELCUT[t])):f};
// what a stat above 100 is worth: less of a bad thing, or more of a good one
const overLess=(v,k=.6)=>1/(1+Math.max(0,v-100)/100*k),overMore=(v,k=.35)=>1+Math.max(0,v-100)/100*k;
const toughen=(a,lv)=>a<10.75?a+(10.75-a)*(1-Math.pow(.95,lv)):a; // each level closes 5% of the gap to a near-perfect shooter
const HARD={ar10:'A third less time on every shot.',r50:'Stronger, gustier wind that nobody calls for you.',r300:'Stronger, gustier wind that nobody calls for you.',p3:'Shakier kneeling and standing, on a shorter clock.',bia:'Misses cost 40 seconds and you reach the range with your heart higher.',rt:'A faster target and less time on every shot.',ft:'Gustier wind that nobody calls for you, on a shorter clock.',rapid:'A second and a half less on every record shot.',pr50:'Stronger, gustier wind that nobody calls for you.',hft:'Less time on every target, and gustier wind that nobody calls for you.',lr:'Stronger, gustier wind that nobody calls for you.',sb:'Misses cost 40 seconds and you reach the range with your heart higher.'};
const EXTREME={ar10:'15 m instead of 10, half the usual time on every shot, and no auto sight-in.',
 r50:'100 m instead of 50, half the usual time, fiercer wind, and no auto sight-in.',
 r300:'500 m instead of 300, half the usual time, fiercer wind, and no auto sight-in.',
 p3:'15 m instead of 10, half the usual time, and much shakier kneeling and standing.',
 bia:'Smaller targets, 40 seconds a bout, misses cost 55 seconds, and you arrive with your heart higher still.',
 rt:'The target runs almost twice as fast, on half the usual time, with no auto sight-in.',
 ft:'Ranges out to 75 meters, half the usual time and fiercer wind.',
 rapid:'15 m, six seconds a shot, and no auto sight-in.',
 pr50:'100 m instead of 50, half the usual time, fiercer wind, and no auto sight-in.',
 hft:'Ranges out to 55 meters, a tight clock and fiercer wind.',
 lr:'Half the usual time, much fiercer wind, and no auto sight-in.',
 sb:'Smaller targets, 40 seconds a bout, misses cost 55 seconds, and you arrive with your heart higher still.'};
// what changes on the line at extreme: further away, on a target that gets smaller to the eye
const XRANGE={ar10:{d:15},p3:{d:15},rapid:{d:15},pr50:{d:100,rs:.019},r50:{d:100,rs:.019},r300:{d:500,rs:.11}};
const TIMEX=[1,2/3,1/2],FINALPER=[25,17,12];
// how much wider the field's scores spread on the extreme targets
const XSPREAD={ar10:.1,p3:.1,rapid:.1,pr50:.1,r50:.1,r300:.15,lr:.15,rt:.12,ft:.15,hft:.15};

/* ---------- The club table. Who's in it is drawn with the names, see clubs.js ---------- */
const CLUBS=[];
const TEAMROUNDS=[ // the road: a local series, then regionals, nationals and a cup between countries
 {name:'Local club series',key:'postal',champs:'local series champions',field:8,press:.35,need:4,goal:'Points add up over the rounds. The top four in the series go to the regionals.'},
 {name:'Regional team championship',key:'regional',champs:'regional champions',field:10,press:.55,need:3,goal:'The top three clubs go to the nationals.'},
 {name:'National team championship',key:'national',champs:'national champions',field:12,press:.72,need:3,goal:'The top three clubs go on to the Continental Club Cup.'},
 {name:'Continental Club Cup',key:'continental',champs:'Continental Cup winners',field:12,press:.85,need:1,goal:'The strongest clubs from other countries. There’s one winner.'}];
