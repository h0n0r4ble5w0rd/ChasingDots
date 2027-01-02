// The career: childhood tryout, 100-day season, kit, matches, finals. Cold bore lives here as a mini game.
/* ---------- What a shooter is made of ---------- */
// eight proficiencies: four core ones, and one for each position, with movement for the skis and the running target
const STAT={b:'Breathing',c:'Control',s:'Stress management',e:'Efficiency',prone:'Prone',kneel:'Kneeling',stand:'Standing',move:'Movement'};
// two of the seven skills are about people: they stop at 100 and nothing on the line knocks them back
const SOCIAL={intel:1,charm:1};
const STATNOTE={b:'longer steady breath',c:'smaller sway, cleaner trigger',s:'slower heart in big moments',e:'settles faster, tires slower',
 prone:'steadier lying down',kneel:'steadier kneeling or sitting',stand:'steadier on your feet',move:'faster loops, smoother swing'};
// Six stages. The save keeps the money level (tier 0 to 3) and a step within it, so older careers keep their place
const LADDER=[
 {name:'Independent',mood:'morning',pay:10,coach:1,place:'place',need:0,what:'Tour matches, training days, the shop and your own kit.',ev:{
  3:{name:'Village hall open',n:6,field:12,avg:8.45,fee:10,prize:[60,35,20],press:.35,venue:'hall'},
  6:{name:'County league',n:6,field:14,avg:8.65,fee:15,prize:[90,55,30],press:.45,venue:'hall'},
  9:{name:'Harvest cup',n:6,field:16,avg:8.85,fee:25,prize:[150,90,50],press:.5,venue:'club'},
  12:{name:'County selection',n:6,field:18,avg:9.0,fee:35,prize:[240,140,80],press:.6,venue:'club',up:3}},
  goal:'Top 3 at the county selection earns a county place.'},
 {name:'County shooter',mood:'morning',pay:20,coach:1.1,place:'county place',need:0,what:'Sponsors, rivals and your first elimination finals.',ev:{
  3:{name:'Market town open',n:8,field:14,avg:9.1,fee:15,prize:[120,75,45],press:.4,venue:'hall'},
  6:{name:'County championship',n:8,field:16,avg:9.25,fee:20,prize:[180,110,65],press:.5,venue:'club'},
  9:{name:'County cup',n:8,field:18,avg:9.35,fee:30,prize:[260,160,90],press:.55,venue:'club',final:1},
  12:{name:'Regional qualifier',n:8,field:20,avg:9.45,fee:40,prize:[360,220,130],press:.65,venue:'club',final:1,up:3}},
  goal:'Top 3 at the regional qualifier earns a club place.'},
 {name:'Club shooter',mood:'noon',pay:40,coach:1.2,place:'club place',need:40,what:'A club and a squad, the team championship, moving house and titles.',ev:{
  3:{name:'Club shield',n:10,field:16,avg:9.5,fee:20,prize:[180,110,60],press:.45,venue:'club'},
  6:{name:'Lakeside cup',n:10,field:18,avg:9.6,fee:30,prize:[260,150,90],press:.55,venue:'club',final:1},
  9:{name:'Regional championship',n:10,field:20,avg:9.72,fee:40,prize:[380,220,130],press:.62,venue:'club',final:1},
  12:{name:'National qualifier',n:10,field:24,avg:9.82,fee:50,prize:[520,320,200],press:.72,venue:'arena',final:1,up:3}},
  goal:'Top 3 at the national qualifier earns a squad place.'},
 {name:'National squad',mood:'evening',pay:120,coach:1.4,place:'squad place',need:72,what:'Squad coaching, free entries and finals in the big arenas.',ev:{
  3:{name:'Winter grand prix',n:12,field:24,avg:9.84,fee:0,prize:[600,360,220],press:.6,venue:'arena',final:1},
  6:{name:'Nations match',n:12,field:24,avg:9.92,fee:0,prize:[800,480,300],press:.7,venue:'arena',final:1},
  9:{name:'Continental open',n:12,field:28,avg:9.98,fee:0,prize:[1100,650,400],press:.75,venue:'arena',final:1},
  12:{name:'National championship',n:12,field:28,avg:10.04,fee:0,prize:[1500,900,550],press:.82,venue:'arena',final:1,up:3}},
  goal:'Top 3 at the national championship earns a place on the continental circuit.'},
 {name:'Continental circuit',mood:'evening',pay:180,coach:1.5,place:'continental place',need:93,what:'Meets abroad, stronger fields and the last step before the world.',ev:{
  3:{name:'Continental cup, spring',n:16,field:28,avg:10.02,fee:0,prize:[1400,850,500],press:.72,venue:'arena',final:1},
  6:{name:'Continental cup, summer',n:16,field:30,avg:10.06,fee:0,prize:[1600,1000,600],press:.76,venue:'arena',final:1},
  9:{name:'Continental grand final',n:16,field:30,avg:10.1,fee:0,prize:[1900,1150,700],press:.8,venue:'world',final:1},
  12:{name:'Continental championship',n:16,field:32,avg:10.14,fee:0,prize:[2800,1700,950],press:.86,venue:'world',final:1,up:3}},
  goal:'Top 3 at the continental championship puts you on the world circuit.'},
 {name:'World circuit',mood:'glow',pay:260,coach:1.6,place:'place on the world circuit',need:117,what:'The world circuit and the world championship.',ev:{
  3:{name:'World circuit, first leg',n:20,field:32,avg:10.14,fee:0,prize:[2000,1200,700],press:.8,venue:'world',final:1},
  6:{name:'World circuit, second leg',n:20,field:32,avg:10.17,fee:0,prize:[2000,1200,700],press:.82,venue:'world',final:1},
  9:{name:'World circuit, last leg',n:20,field:32,avg:10.2,fee:0,prize:[2400,1400,800],press:.86,venue:'world',final:1},
  12:{name:'World championship',n:20,field:36,avg:10.26,fee:0,prize:[5000,3000,1800],press:1,venue:'world',final:1,top:1}},
  goal:'Win the world championship.'}];
/* Moving up: top 3 at the season's qualifier, or a whole season of good results on the tour. Keep missing and the
   selectors settle for a little less. Either way the move waits until your Overall is ready for the stage */
const UPPTS=24;
// ease: how much the field comes back to you while you keep missing
const nextStage=()=>LADDER[stageOf()+1];
const upNeed=(q=C)=>3+Math.min(6,q.miss|0),ease=(q=C)=>q.tier<3?.05*Math.min(6,q.miss|0):0,upReady=()=>rating()>=(nextStage()?.need||0);
function goalText(){
 const next=nextStage();if(!next)return LADDER[5].goal;
 const what=next.place;
 if(C.up||(C.tour.me|0)>=UPPTS)return upReady()?`You’ve earned your ${what}. It starts next season.`:`Your ${what} is earned. It starts once your Overall reaches ${next.need}.`;
 return `For a ${what}: top ${upNeed()} at the ${tier().ev[12].name.toLowerCase()}, or ${UPPTS} season tour points (you have ${C.tour.me|0}).${upReady()?'':` You’ll also need Overall ${next.need}.`}`}
const NAMES=[]; // drawn from the save's regions, see names.js
/* Coaches: need is the average proficiency they ask for, all lifts every drill, best lifts their specialty */
const COACHES=[
 {id:'walt',name:'Walt Perrin',role:'Retired village coach',need:0,pay:12,all:1.12,spec:'b',best:1.3,face:[1,4,2,0],perks:['fresh'],perk:'Tea and calm talk: +4 freshness every week'},
 {id:'odile',name:'Odile Marsh',role:'School team coach',need:40,pay:20,all:1.18,spec:'c',best:1.4,face:[3,0,3,1],perks:['notes'],perk:'Match notes: each match also lifts your weakest proficiency'},
 {id:'benno',name:'Benno Krail',role:'Club head coach',need:55,pay:40,all:1.28,spec:'e',best:1.5,face:[0,2,1,2],perks:['zero'],perk:'Checks your zero: your rifle arrives much closer to true'},
 {id:'sunniva',name:'Sunniva Holt',role:'Sports psychologist',need:70,pay:55,all:1.25,spec:'s',best:1.7,face:[0,3,4,1],perks:['calm'],perk:'Match routine: 22% less nerves'},
 {id:'imre',name:'Imre Vass',role:'Former national coach',need:82,pay:95,all:1.45,spec:'c',best:1.7,face:[2,4,5,0],perks:['call','extra'],perk:'Calls exact clicks from behind you, and wins you one more sighter'},
 {id:'ansa',name:'Ansa Kettil',role:'Team physio',need:93,pay:80,all:1.3,spec:'e',best:1.65,face:[5,1,3,2],perks:['body'],perk:'Looks after you: illness and injury are half as likely'},
 {id:'teo',name:'Teo Maran',role:'Timing coach',need:105,pay:120,all:1.4,spec:'b',best:1.75,face:[6,0,0,0],perks:['tempo'],perk:'Counts your rhythm: your sights settle 10% sooner'},
 {id:'lin',name:'Lin Seo',role:'World circuit coach',need:117,pay:180,all:1.65,spec:'s',best:1.9,face:[1,0,0,1],perks:['zero','calm','call','extra'],perk:'The full team: checks zero, calms nerves, calls clicks, extra sighter'},
 {id:'dagny',name:'Dagny Roe',role:'Range conditions coach',need:135,pay:150,all:1.45,spec:'c',best:1.8,face:[1,6,1,1],perks:['wind'],perk:'Reads the flags with you: wind pushes your shot 20% less'},
 {id:'bram',name:'Bram Oduya',role:'Performance mentor',need:155,pay:200,all:1.5,spec:'s',best:1.85,face:[3,4,5,2],perks:['belief'],perk:'Keeps your head up: a bad result costs half the confidence'}];
/* Regions: lv runs from 1, a gentle field, to 5, the toughest. It shifts opponents, prizes and practice */
const LEVEL=['','Gentle','Fair','Solid','Strong','Toughest'];
const REGIONS=[
 {name:'North America',subs:[
  {name:'Western Front',where:'Southwest Canada, US West Coast, Baja California',lv:2,note:'Long distances between clubs, so fields stay small'},
  {name:'Mountains and Plains',where:'Alberta, Colorado, Texas, northern Mexico',lv:4,note:'National team training in Colorado, a college power in Texas'},
  {name:'Lakes and Northeast',where:'Ontario, Quebec, US Midwest and Northeast',lv:3,note:'Steady college and junior programs'},
  {name:'Southern Range',where:'Appalachia, US Southeast, Mexican Gulf coast',lv:4,note:'College champions and the US Army marksmanship unit'}]},
 {name:'Latin America',subs:[
  {name:'Caribbean Basin',where:'Cuba, Puerto Rico, Dominican Republic, Guatemala',lv:1,note:'Olympic medals in pistol and shotgun, few rifle shooters'},
  {name:'Andes',where:'Colombia, Ecuador, Peru, Bolivia',lv:1,note:'Small rifle fields, room to grow'},
  {name:'Brazil',where:'Coast, interior and the south',lv:2,note:'An old pistol tradition with a thinner rifle field'},
  {name:'Southern Cone',where:'Argentina, Chile, Uruguay, Paraguay',lv:2,note:'Argentina sets the pace in rifle'}]},
 {name:'Europe',subs:[
  {name:'Nordic',where:'Norway, Sweden, Denmark, Finland',lv:4,note:'Shooting is a club sport here, and Norway leads it'},
  {name:'Alps and Rhine',where:'Germany, Switzerland, Austria, France',lv:5,note:'Village clubs everywhere and deep air rifle leagues'},
  {name:'Danube and East',where:'Hungary, Serbia, Croatia, Czechia, Poland',lv:5,note:'Generations of rifle champions'},
  {name:'Atlantic and Mediterranean',where:'Britain, Spain, Portugal, Italy',lv:3,note:'Italy is strong, the rest is mixed'}]},
 {name:'Africa and Middle East',subs:[
  {name:'North Africa',where:'Egypt, Tunisia, Algeria, Morocco',lv:2,note:'Egypt leads the continent'},
  {name:'Iran and the Gulf',where:'Iran, Kuwait, Qatar, Saudi Arabia',lv:3,note:'Iran is strong in air rifle, the Gulf prefers shotgun'},
  {name:'East and West Africa',where:'Kenya, Nigeria, Ghana, Senegal',lv:1,note:'Few ranges and small fields'},
  {name:'Southern Africa',where:'South Africa, Namibia, Botswana, Zimbabwe',lv:2,note:'Long-range tradition, smaller air rifle fields'}]},
 {name:'Asia-Pacific',subs:[
  {name:'East Asia',where:'China, South Korea, Japan, Mongolia',lv:5,note:'China and South Korea fill the world podiums'},
  {name:'South Asia',where:'India, Bangladesh, Pakistan, Sri Lanka',lv:5,note:'India has a huge, very deep air rifle field'},
  {name:'Southeast Asia',where:'Thailand, Vietnam, Singapore, Indonesia',lv:3,note:'Growing programs and regular regional games'},
  {name:'Oceania',where:'Australia, New Zealand, Pacific islands',lv:2,note:'Good clubs, few shooters'}]}];
/* Private leagues: each round takes two of your free days. purse and round are shares of the tier's second tour prize.
   A season offers a few of them, drawn from the world seed */
const LEAGUES=[
 {id:'hay',name:'Hayloft league',rounds:3,sight:1,secs:18,avg:-.15,press:.2,fee:.2,purse:[1,.6,.3],round:.15,rule:'One sighter, relaxed company'},
 {id:'quick',name:'Quickfire league',rounds:4,sight:3,secs:12,avg:-.05,press:.35,fee:.35,purse:[1.7,1,.5],round:.2,rule:'A third less time for every shot'},
 {id:'dawn',name:'Dawn patrol league',rounds:3,sight:2,secs:18,avg:-.08,press:.25,fee:.25,purse:[1.3,.8,.4],round:.16,rule:'Short and early, two sighters'},
 {id:'ladder',name:'Postal ladder',rounds:6,sight:3,secs:25,avg:-.03,press:.2,fee:.4,purse:[1.9,1.1,.6],round:.18,rule:'Six unhurried rounds, time to spare'},
 {id:'iron',name:'Iron arms league',rounds:4,sight:3,secs:18,more:4,avg:0,press:.35,fee:.45,purse:[2.2,1.3,.7],round:.24,rule:'Longer strings, your arms have to last'},
 {id:'cup',name:'Cup tie series',rounds:3,sight:3,secs:18,avg:0,press:.65,fee:.4,purse:[2.3,1.3,.7],round:.2,rule:'A loud crowd and high nerves'},
 {id:'harbour',name:'Harbour league',rounds:5,sight:3,secs:18,avg:.06,press:.35,fee:.5,purse:[2.6,1.5,.8],round:.24,rule:'A stronger field, a bigger purse'},
 {id:'lamp',name:'Lamplight invitational',rounds:5,sight:3,secs:18,avg:.12,press:.5,fee:.6,purse:[3.2,1.9,1.1],round:.3,rule:'Stronger shooters, big purse',inv:1},
 {id:'masters',name:'Masters invitational',rounds:4,sight:2,secs:16,avg:.17,press:.6,fee:.75,purse:[3.9,2.3,1.2],round:.34,rule:'The strongest private field there is',inv:1}];
/* A quiet season offers one to three, a steady one two to four and a busy one three to five. Once you've been invited,
   one of them is an invitational */
function leagueOffer(season=C.season){
 const R=seeded(worldSeed(),'leagues',season,C.dd?1:0),n=1+TEMPER.indexOf(temperOf(season))+Math.floor(R()*3),
  open=shuffled(LEAGUES.filter(d=>!d.inv),R),top=shuffled(LEAGUES.filter(d=>d.inv),R)[0];
 return C.inv?[...open.slice(0,Math.max(1,n-1)),top]:open.slice(0,n)}
const PTS=[10,8,6,5,4,3,2,1],SAVE='innerten.career';
// league rounds are as long as your stage's matches, a little shorter in the relaxed one
const leagueShots=d=>Math.max(6,tier().ev[3].n-(d.id==='hay'?2:0)+(d.more||0));

let C=null;
/* ---------- One session only teaches so much. Each day spent can add at most PERDAY to any one number;
 gains well under that count in full, bigger ones shrink as they close on it. A drill played poorly, or left
 to routine, has a lower limit, so playing it well still pays when everything else is maxed.
 There is no limit on a season ---------- */
const PERDAY=1.5,KNEE=.6,MARKED=['stats','skill'];
function sessionCap(days,m=1){return PERDAY*days*(C&&C.off?1.5:1)*(.6+.4*m)} // a year off has time for longer days
const limitFor=(k,days,m=1)=>sessionCap(days,m)*traitTrain(k)*coachRoom(k);
const taper=(g,cap)=>g<=cap*KNEE?g:cap-cap*(1-KNEE)*Math.exp(-(g-cap*KNEE)/(cap*(1-KNEE)));
const numbersNow=()=>Object.fromEntries(MARKED.map(g=>[g,{...C[g]}]));
function limitSession(before,days,m=1){
 for(const g of MARKED)for(const k in C[g]){const d=C[g][k]-before[g][k];if(d>0)C[g][k]=before[g][k]+taper(d,limitFor(k,days,m))}} // a trait or an upgraded coach moves the limit
// where every number stood as the season began, for the Stats page
const freshMark=q=>({season:q.season,off:q.off?1:0,stats:{...q.stats},skill:{...q.skill}});
function markSeason(){if(!C||C.kid!=null||!C.stats)return;const m=C.mark;if(!m||m.season!==C.season||m.off!==(C.off?1:0))C.mark=freshMark(C)}
function gained(g,k){markSeason();return C.mark&&C.kid==null?Math.max(0,C[g][k]-(C.mark[g][k]??C[g][k])):0}
function markOf(o,out){const m=o.mark;if(!m||m.season!==out.season||m.off!==(out.off?1:0))return freshMark(out);
 const base=freshMark(out);for(const g of MARKED)for(const k in base[g])base[g][k]=num(m[g]?.[k],0,MAXSTAT,base[g][k]);return base}
const saveC=()=>{if(C?.versus)return;markSeason();try{C&&localStorage.setItem(SAVE,JSON.stringify(C))}catch{}}; // never erases: with nothing loaded there's nothing to write
const num=(v,a,b,d=a)=>Number.isFinite(+v)&&v!==null?clamp(+v,a,b):d;
function lifeOf(o){const log=Array.isArray(o.log)?o.log:[],l=o.life||{};
 const recent=Object.fromEntries(Object.keys(CLASSES).map(id=>[id,(Array.isArray(l.recent?.[id])?l.recent[id]:log.filter(q=>q&&!q.auto&&(q.cls||'ar10')===id).map(q=>q.a)).map(Number).filter(v=>v>0).slice(-FORM_N)]));
 const mid=R=>R.length>=FORM_MIN?R.reduce((a,v)=>a+v,0)/R.length:0,top=Object.fromEntries(Object.keys(CLASSES).map(id=>[id,num(l.top?.[id],0,2000,mid(recent[id]))]));
 const tally=Object.fromEntries(Object.keys(CLASSES).map(id=>{const t=l.tally?.[id];
  if(t)return [id,{n:num(t.n,0,1e6,0),a:num(t.a,0,1e9,0),q:num(t.q,0,1e12,0),s:num(t.s,0,1e8,0),x:num(t.x,0,1e8,0),k:num(t.k,0,1e8,0),h:num(t.h,0,1e8,0)}];
  const V=log.filter(q=>q&&!q.auto&&(q.cls||'ar10')===id).map(q=>+q.a).filter(v=>v>0); // older saves only have their match log to go on
  return [id,{n:V.length,a:V.reduce((s,v)=>s+v,0),q:V.reduce((s,v)=>s+v*v,0),s:0,x:0,k:0,h:0}]}));
 return {recent,top,tally,matches:num(l.matches,0,1e6,log.length),signed:num(l.signed,0,1e6,0),prize:num(l.prize,0,1e9,0),fees:num(l.fees,0,1e9,0),best:Object.fromEntries(Object.keys(CLASSES).map(id=>{const V=[l.best?.[id],...log.filter(q=>q&&!q.auto&&(q.cls||'ar10')===id).map(q=>q.a)].map(Number).filter(v=>v>0);return [id,V.length?(isRace(id)?Math.min:Math.max)(...V):0]}))}}
// a season saved before there were optional dates gets the ones still ahead that fit around what's booked
function withFixtures(cal,day,done,season,seed){if(cal.some(optional))return cal;
 const clear=f=>{const [a,b]=spanFix(f);return f.d>day&&cal.every(e=>{const [x,y]=roomOf(e);return b<x||a>y})};
 return [...cal,...fixtures(season,seed).filter(clear).filter(f=>!(f.d in done))].sort(byDay)}
// the calendar, checked, or built from a save made when the season ran week by week
function timeOf(o,leagues,nm){
 const season=Math.round(num(o.season,1,9999)),seed=nm?.s>>>0;
 const int=(v,a,b)=>Math.round(num(v,a,b)),done=Object.fromEntries(Object.entries(o.done||{}).slice(0,100).map(([d,p])=>[int(d,1,200),int(p,0,99)]));
 const fits=(list)=>new Set(leagues.map(q=>q.id)).size===leagues.length&&leagues.every((q,i)=>LEAGUES.find(d=>d.id===q.id)?.rounds===list.filter(k=>k===-i-1).length)&&list.every(k=>TOURDAY[k]||FIX[k]||k>20&&k<25||k<0&&-k<=leagues.length);
 if(o.off){const week=int(o.off.week??0,0,12),day=Array.isArray(o.cal)?int(o.day,1,SEASON+1):Math.round((Math.max(1,week)-1)/12*SEASON)+1;return {day,cal:[],done:{},leagues:[]}}
 if(Array.isArray(o.cal)){const cal=o.cal.slice(0,80).map(e=>({d:int(e?.d,1,200),k:int(e?.k,-5,99)})).sort(byDay),list=cal.map(e=>e.k);
  if(fits(list)&&list.filter(k=>TOURDAY[k]).sort((a,b)=>a-b).join()==='3,6,9,12')return {cal:withFixtures(cal,int(o.day,1,200),done,season,seed),done,day:int(o.day,1,200),leagues}}
 else{const plan=(Array.isArray(o.plan)?o.plan:[]).slice(0,30).map(x=>int(x,-3,23)),list=plan.filter(Boolean);
  if(list.filter(k=>TOURDAY[k]).join()==='3,6,9,12'&&fits(list)){const t=calFromWeeks(plan,int(o.week,1,plan.length),done,season,seed);return {...t,cal:withFixtures(t.cal,t.day,t.done,season,seed),leagues}}}
 return {cal:baseCal(season,seed),done:{},day:1,leagues:[]}}
/* A save from before the eight-point wheel. Each position starts level with the core four, so Overall doesn't move,
   or higher where Hold, Position or Skiing had been trained past that. Intel and Charm become skills */
const OLDPOS={kneel:'position',stand:'hold',move:'ski'};
function positionsFrom(stats,adv){
 if(!stats||stats.prone!=null)return stats;
 const core=mean(CORE,k=>num(stats[k],1,MAXSTAT,20));
 return {...stats,...Object.fromEntries(POS.map(k=>[k,Math.max(core,num(adv?.[OLDPOS[k]],0,MAXSTAT,0))]))}}
const skillsFrom=(skill,soc)=>soc?{...soc,...skill}:skill;
function eightPoint(o){
 const both=q=>q&&{...q,stats:positionsFrom(q.stats,q.adv),skill:skillsFrom(q.skill,q.soc)};
 const out=both(o);
 if(out.mark)out.mark=both(out.mark);
 if(out.off?.start)out.off={...out.off,start:both(out.off.start)};
 return out}
function tidy(o){ // a save may come from a pasted code, so rebuild it field by field
 if(!o||typeof o!=='object'||typeof o.name!=='string')return null;
 const nm=namesOf(o);o=eightPoint(migrateClubs(o,OLDNAMES));const people=peopleOf(o);const k=o.look||{},s=o.stats||{},g=o.gear||{},int=(v,a,b)=>Math.round(num(v,a,b));
 let leagues=(Array.isArray(o.leagues)?o.leagues:[]).slice(0,5).map(q=>{const seven=(L,a,b,f)=>Array.from({length:7},(_,i)=>f(L?.[i],a,b));return {id:String(q?.id),who:seven(q?.who,0,NAMES.length-1,int),av:seven(q?.av,6,10.6,num),pts:seven(q?.pts,0,99,int),me:int(q?.me,0,99)}});
 const time=timeOf(o,leagues,nm);leagues=time.leagues;
 const out={v:1,legend:o.legend!==false,heir:o.heir?1:0,heard:(Array.isArray(o.heard)?o.heard:[]).slice(-30).map(x=>String(x).slice(0,8)),nm,cid:cidOf(o,nm),...mindOf(o),...juniorOf(o),...roadOf(o),...extrasOf(o),...people,...worldOf(o),...skillsOf(o),...awayOf(o),...autoOf(o),...yearOf(o),...ddOf(o),name:o.name.slice(0,18),look:lookOf(k),
  title:titleName(o.title)?o.title:'',fits:fitsOf(o),kid:o.kid==null?null:int(o.kid,0,4),marks:(Array.isArray(o.marks)?o.marks:[]).slice(0,4).map(x=>num(x,0,1)),
  age:int(o.age,16,99),season:int(o.season,1,9999),week:weekOf(time.day),day:time.day,cal:time.cal,done:time.done,intensity:int(o.intensity??1,0,2),leagues,reg:o.reg==null?null:int(o.reg,0,4),sub:int(o.sub,0,3),coach:COACHES.some(q=>q.id===o.coach)&&!(Array.isArray(o.staff)&&o.staff.includes(o.coach))?o.coach:null,staff:COACHES.map(q=>q.id).filter(id=>Array.isArray(o.staff)&&o.staff.includes(id)),life:lifeOf(o),inv:!!o.inv,titles:int(o.titles,0,999),tier:int(o.tier,0,3),step:o.step&&(o.tier|0)%2===0?1:0,money:int(o.money,0,Number.MAX_SAFE_INTEGER),fresh:int(o.fresh,0,100),
  stats:Object.fromEntries(Object.keys(STAT).map(i=>[i,num(s[i],1,MAXSTAT,20)])),gear:Object.fromEntries(ALLKIT.map(q=>[q.id,int(g[q.id],0,q.ups.length)])),prestige:int(o.prestige,0,PRESTIGEMAX),
  cb:Object.fromEntries(STAGES.map(q=>[q.id,int(o.cb?.[q.id],0,3)])),
  cg:1,mp:mpOf(o),paid:String(o.paid||'').slice(0,20),team:validClub(o.team,o)?o.team:null,bond:int(o.bond,0,12),chem:int(o.chem,0,100,40),
  cls:o.cls in CLASSES?o.cls:'ar10',wins:Object.fromEntries(Object.keys(CLASSES).map(id=>[id,o.wins?int(o.wins[id],0,9999):(Array.isArray(o.log)?o.log:[]).filter(q=>q&&q.p===1&&!q.auto&&(q.cls||'ar10')===id).length])),
  disc:{d50:int(o.disc?.d50,0,3),d300:int(o.disc?.d300,0,3),p3:int(o.disc?.p3,0,3)}, // medals from the old side events, kept in the save
  xtitles:Object.fromEntries(Object.keys(CLASSES).filter(id=>o.xtitles?.[id]).map(id=>[id,true])),
  crowns:Object.fromEntries(Object.keys(CLASSES).map(id=>[id,o.crowns?!!o.crowns[id]:(Array.isArray(o.log)?o.log:[]).some(q=>q&&q.e==='World championship'&&q.p===1&&(q.cls||'ar10')===id)])),hard:!!(o.hard&&o.crowns?.[o.cls]),extreme:!!(o.extreme&&o.hard&&o.crowns?.[o.cls]&&(o.hwins?.[o.cls]|0)>=EXWINS),
  hwins:Object.fromEntries(Object.keys(CLASSES).map(id=>[id,int(o.hwins?.[id],0,9999)])),xwins:Object.fromEntries(Object.keys(CLASSES).map(id=>[id,int(o.xwins?.[id],0,9999)])),picked:o.picked==null?(o.week>1||o.day>1?int(o.season,1,9999):0):int(o.picked,0,9999),
  seen:Object.fromEntries(['mfocus','mrelease','mmatch','plan','auto','sc1','sc2','sc3','dp1','dp2','dp3',...Object.keys(CLASSES).flatMap(id=>['u_'+id,'i_'+id,'l_'+id])].map(k=>[k,!!o.seen?.[k]])),home:o.home in PATHS?o.home:null,
  teamQ:int(o.teamQ??o.teamRound,0,4),teamOut:!!o.teamOut,teamTitles:{postal:int(o.teamTitles?.postal,0,999),regional:int(o.teamTitles?.regional,0,999),national:int(o.teamTitles?.national,0,999),continental:int(o.teamTitles?.continental,0,999)},
  tour:Object.fromEntries(Object.entries(o.tour||{}).filter(([k])=>k==='me'||NAMES[k]).map(([k,v])=>[k,int(v,0,999)])),
  cpts:Object.fromEntries(Object.entries(o.cpts||{}).slice(0,24).map(([k,v])=>[String(k).slice(0,40),int(v,0,999)])),
  prep:o.prep?1:0,champs:(Array.isArray(o.champs)?o.champs:[]).slice(0,4).map(r=>({t:int(r.t,0,3),c:r.c in CLASSES?r.c:'ar10',...(r.left>0&&{left:int(r.left,1,3)}),L:(Array.isArray(r.L)?r.L:[]).slice(0,12).map(q=>[String(q?.[0]).slice(0,40),num(q?.[1],0,99999,0),q?.[2]?1:0,...(q?.[3]!=null?[Math.round(num(q[3],0,999,0))]:[])])})),
  offer:o.offer&&validClub(o.offer.id,o)&&o.offer.id!=='mp'?{id:o.offer.id,bonus:int(o.offer.bonus,0,5000),left:int(o.offer.left,1,5)}:null,
  ...sponsorsOf(o),vouchers:int(o.vouchers,0,30),brk:!!o.brk,rested:int(o.rested,0,9999),ail:ailOf(o.ail),idle:int(o.idle,0,12,0),tpts:int(o.tpts,0,99,0),trained:int(o.trained,0,99,0),pick:Array.isArray(o.pick)?o.pick.slice(0,5).map(n=>String(n).slice(0,28)):[],
  hist:(Array.isArray(o.hist)?o.hist:[]).slice(-12).map(h=>({s:int(h.s,1,9999),tour:int(h.tour,0,99),club:int(h.club,0,99)})),
  aims:aimsOf(o),tourTitles:int(o.tourTitles,0,999),clubTitles:int(o.clubTitles,0,999),lastEvent:String(o.lastEvent||'').slice(0,12),bump:o.bump?1:0,hype:o.hype?1:0,
  club:String(o.club||'').slice(0,40),squad:(Array.isArray(o.squad)?o.squad:[]).slice(0,5).map(mateOf),
  medals:[0,1,2].map(i=>int(o.medals?.[i],0,999)),high:num(o.high,0,11),up:!!o.up,miss:int(o.miss??0,0,9),champ:int(o.champ,0,999),rival:int(o.rival,0,NAMES.length-1),
  log:(Array.isArray(o.log)?o.log:[]).slice(-60).map(q=>({s:int(q.s,1,9999),e:String(q.e).slice(0,40),p:int(q.p,0,99),a:num(q.a,0,2000,0),auto:q.auto?1:0,cls:q.cls in CLASSES?q.cls:({'50 m rifle':'r50','300 m rifle':'r300','Three positions':'p3'}[q.e]||'ar10'),tp:int(q.tp,0,99,0)})),news:String(o.news||'').slice(0,200)};
 if(!o.nm&&o.kid==null&&o.season!=null)renameOld(out);
 out.mark=markOf(o,out);
 return out}

/* Proficiency and kit become feel here */
function feel(q=C){const g=q.gear,G=k=>gearFx(k,g),wx=worth(q),raw=k=>clamp((q.stats[k]+G(k))*traitEdge(k,q),0,statCap(q))*wx*(1-ailCut(q)),u=k=>clamp(raw(k)/100,0,1),b=u('b'),c=u('c'),s=u('s'),e=u('e'),gw=G('sway');
 const oc=overLess(raw('c')),oe=raw('e'),sy=k=>synFx(k,q);
 const f=tuned({...F0,breath:lerp(.8,.4,b)*G('breath')*overLess(raw('b')),window:lerp(2.8,7,b)*G('window')*overMore(raw('b'))*(1+sy('window')),cycle:lerp(3.9,4.8,b),wobble:lerp(.5,.17,c)*gw*oc*sy('sway'),held:lerp(.5,.05,Math.pow(c,.72))*gw*oc*sy('sway'),flinch:lerp(.16,.008,Math.pow(c,.8))*G('flinch')*oc,
  spread:Math.hypot(G('rsp'),G('psp'))*G('spread'),nerve:lerp(1.1,.2,s)*overLess(raw('s'))*G('nerve')*coachEase('calm',.22,.02,q)*(q.team?1-CHEMNERVE*(q.chem-50)/50:1)*sy('nerve'),pulse:.05*G('pulse'),
  drain:lerp(3,1,e)*G('drain')*overLess(oe)*sy('drain'),recover:lerp(4,7,e)*G('recover')*overMore(oe),calm:2.5*G('calm')*sy('calm'),settle:lerp(1.4,.45,e)*G('settle')*overLess(oe)*sy('settle')*coachEase('tempo',.1,.02,q),wind:G('wind')*coachEase('wind',.2,.02,q),squeeze:[.38*G('squeeze'),.62*G('squeeze')],bolt:1.3},q);return skilled(f,q)}
const coldFeel=()=>{const f=feel(),u=k=>clamp(effStat(k)/100,0,1),ob=effStat('b'),oc=overLess(effStat('c'));return {...F0,breath:lerp(1.05,.65,u('b'))*overLess(ob),window:lerp(3.4,7.5,u('b'))*overMore(ob),wobble:lerp(.27,.12,u('c'))*oc,held:lerp(.13,.025,u('c'))*oc,nerve:f.nerve,pulse:.03,settle:f.settle*.6}};
const F_KID={...F0,breath:1,wobble:.34,held:.13,window:3.4,flinch:.04,spread:.05,settle:.6,nerve:.9,pulse:.05};

/* ---------- The four exercises. Kids do them with airsoft, adults at 10 m ---------- */
const Y={venue:'garden',sights:'open',d:8},A10={venue:'club',sights:'peep',air:1,d:10,rs:.0025,click:.05,field:4.6,span:[3.2,3.2]};
const mean=(L,f)=>L.length?L.reduce((a,s)=>a+f(s),0)/L.length:0;
const DRILL={
 b:{kid:{...Y,name:'Breathing',plate:1,rs:.00176,n:5},pro:{...A10,name:'Breathing drill',n:5},
  kidText:'Five shots at a paper plate on the fence. Watch how the sights sink when you breathe in. Wait until all the air is out, hold there, and squeeze.',
  proText:'Five shots. Half your mark is the score, half is how close to the bottom of the breath each one breaks.',
  mark:(r,kid)=>.5*clamp((mean(r.shots,exactOf)-(kid?6.5:8))/(kid?4:2.5),0,1)+.5*mean(r.shots,s=>s.held?(1-clamp(s.b/.6,0,1))*(s.over<0?1:.4):0)*(r.shots.length/5),
  say:['You fired while your chest was still moving. It gets easier.','You found the pause most of the time.','You waited for the bottom of every breath.']},
 c:{kid:{...Y,name:'Control',track:'balloon',time:14,drift:1.5,reach:1.25,n:1,span:[4.4,3.6]},pro:{...A10,air:0,name:'Control drill',track:'dot',time:14,drift:.8,reach:1.15,n:1},
  kidText:'No shooting this time. A balloon is tugging on its string. Keep your front sight on it for 14 seconds. The yellow bar fills while you stay on.',
  proText:'No shots. Keep the ring centered on the drifting dot for 14 seconds.',
  mark:r=>clamp(r.on/.9,0,1),
  say:['The balloon got away from you a lot.','You stayed with it for a good part.','You sat on that balloon like it was painted there.']},
 s:{kid:{...Y,name:'Stress management',tins:'tin',order:1,n:5,per:[8,6.5,5.5,4.8,4.2],at:[[-4.4,0],[2.2,0],[-2.2,0],[4.4,0],[0,0]],span:[6.4,4]},pro:{...A10,name:'Stress drill',n:5,per:[15,13,11.5,10.5,9.5]},press:1,
  kidText:'Your cousins are watching and counting down out loud. One BB for each can, in the order they light up, and every countdown is shorter.',
  proText:'Five shots with the volume up. Each one has a shorter clock than the last.',
  mark:(r,kid)=>kid?.7*mean(r.plates,q=>q.down?1:0)+.3*Math.min(1,r.shots.reduce((a,s)=>a+(s.score?s.spare/4:0),0)/5):clamp((mean(r.shots,exactOf)-6.5)/3.7,0,1),
  say:['The countdown got into your head. It does that to everyone.','You rushed a couple, but you kept your nerve.','They were yelling and you didn’t blink.']},
 e:{kid:{...Y,name:'Efficiency',tins:'tin',n:9,time:30,at:[[-5,0],[-3,0],[-1,0],[1,0],[3,0],[5,0]],span:[6.4,4]},pro:{...A10,air:0,field:7,name:'Efficiency drill',tins:'disc',n:7,time:28,at:[[-4.4,0],[-2.2,0],[0,0],[2.2,0],[4.4,0]],span:[6,4]},
  kidText:'Six cans, nine BBs, 30 seconds. Knock them all down with as few BBs and as little time as you can.',
  proText:'Five falling targets, seven pellets, 28 seconds. Spare pellets and spare time both count.',
  mark:r=>{const n=r.plates.length,d=r.plates.filter(q=>q.down).length,all=d===n;return .55*d/n+(all?.2*Math.min(1,(stage.n-r.shots.length)/(stage.n-n))+.25*clamp(r.clock/18,0,1):0)},
  say:['A lot of BBs for not many cans.','Most of them down, without much waste.','Quick, tidy, and you still had BBs in your pocket.']}};
// one for each position. stance is the row of STANCE it's shot in
DRILL.prone={stance:0,pro:{...A10,name:'Prone string',n:5},
 proText:'Five shots from the mat. The hold is at its steadiest here, so only a clean, unhurried string scores well.',
 mark:r=>clamp((mean(r.shots,exactOf)-9)/1.6,0,1)};
DRILL.kneel={stance:1,pro:{...A10,air:0,name:'Kneeling discs',tins:'disc',n:8,time:34,at:[[-4.4,1.6],[-2.2,-1.4],[0,1.2],[2.2,-1.6],[4.4,1.4]],span:[6,4.2]},
 proText:'From the knee, knock down discs set high and low, swinging your aim between them.',
 mark:r=>{const n=r.plates.length,d=r.plates.filter(q=>q.down).length;return .7*d/n+.3*clamp(r.clock/16,0,1)}};
DRILL.stand={stance:2,nofire:true,pro:{...A10,air:0,name:'Standing hold',track:'dot',time:20,drift:.6,reach:.9,n:1},
 proText:'No shots. Stand and keep the ring pinned to the dot for 20 seconds, longer and tighter than the control drill.',
 mark:r=>clamp(r.on/.88,0,1)};
DRILL.move={puff:.75,pro:{...A10,air:0,field:7,name:'Range under load',tins:'disc',unit:'round',n:8,time:40,at:[[-4.4,0],[-2.2,0],[0,0],[2.2,0],[4.4,0]],span:[6,4]},
 proText:'Hard intervals, then straight onto the mat with your heart still going. Put all five targets down.',
 mark:r=>{const d=r.plates.filter(q=>q.down).length;return .7*d/r.plates.length+.3*clamp(r.clock/20,0,1)}};
const CORE=['b','c','s','e'],POS=['prone','kneel','stand','move'],ORDER=[...CORE,...POS],grade=m=>m<.45?0:m<.78?1:2;
const statIcon=k=>POS.includes(k)?'p_'+k:k; // the gear already has an icon called stand
// core ones first, then the positions. A card from an older version only knows the core four
const bars=(st,gain)=>[['Core',CORE],['Position',POS]].map(([head,keys])=>{const L=keys.filter(k=>st[k]!=null);
 return L.length?`<p class="stathead">${head}</p><div class="stats pairs">${L.map(k=>`<div data-k="${k}"><b>${ic(statIcon(k))}${STAT[k]}</b><i>${Math.round(st[k])}${gain?.[k]>.05?` <em>+${gain[k].toFixed(1)}</em>`:''}</i><span><u style="width:${clamp(st[k],0,100)}%"></u></span><small>${STATNOTE[k]}</small></div>`).join('')}</div>`:''}).join('');

/* ---------- Title ---------- */
function title(){
 shut();stage=null;run=null;
 const away=lockedOut(); // a career that needs its own account signed in isn't shown
 mood=!away&&C&&C.kid==null?tier().mood:'morning';go('title');
 const on=!away&&C&&C.kid==null,med=Object.values(best).filter(b=>b&&b.m).length;
 $('tfig').innerHTML=on?figure(C.look,shown()):figure({skin:2,hair:0,top:0,cut:1},{rifle:3,sights:3,butt:2,jacket:2,trousers:2,boots:2,glove:2});
 const where=C&&!away?C.jr?`junior, age ${C.age}`:on?`age ${C.age}, ${tier().name.toLowerCase()}`:'age 10, in the back yard':'';
 // the move to a new address: everyone has to sign in again there, and only careers in an account come along
 $('tband').innerHTML=(liveSet()?`<button id="moving" data-a="moving"><b>Chasing Dots is moving to chasingthedots.xyz next week</b><span>Make an account if you haven’t, and check you know your username and password, or you could lose your career.</span></button>`:'')
  +`<button class="lead" data-a="cont"><b>Start Chasing</b><span>${away?(cloudKeep.user?`Continue as ${esc(cloudKeep.user)}`:'Sign in to keep playing'):C?`${esc(C.name)}${legendTag()}, ${where}. ${playTime(Math.floor((C.secs||0)/60))} played`:'Create your shooter and begin'}</span></button>`
  +`<button data-a="cold"><b>Test it out</b><span>Try the shooting on a mountain range${med?`, ${plural(med,'medal')} so far`:''}</span></button>`
  +`<div class="tmore">${legacyMine().length?'<button data-a="legacy">Legacy</button>':''}<button data-a="how">How to play</button><button data-a="set">Settings</button>${liveSet()?'<button data-a="acct">Account</button>':''}${C&&!away&&(cloudKeep.user||!liveSet())?'<button data-a="new">New career</button>':''}</div>`
  +(liveSet()?`<p id="acctline">${!C&&stored(SAVE)?'Your saved career couldn’t be read. It’s kept under Account':esc(cloudLine())}</p>`:'');
 patchLabel();chase();layout();retiredNews();
}
// straight into the game: your career if there is one, a new shooter if not
function enterGame(){if(!C)make();else if(C.kid==null)hub();else kidHub()}
$('tver').onclick=()=>{audio();notesDlg();patchLabel()};
$('tband').onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(!a)return;audio();if(a==='cont')startChasing();if(a==='cold'){cbCareer=false;menu()}if(a==='how')howToPlay();if(a==='moving')cloudDlg(!cloudKeep.user&&!cloudKeep.had);if(a==='set')settingsDlg();if(a==='legacy')legacyDlg();if(a==='acct')cloudDlg();
 if(a==='new'){if(C||stored(SAVE)){openDlg(`<h2 id="dt">Start over?</h2><p>This replaces ${C?esc(C.name)+'’s':'your saved'} career. A copy stays under Account.</p>${acts([['yes','Start a new career'],['no','Keep this one']])}`,'no');on('yes',make);on('no',title)}else make()}};
// careers this device has kept: ones that were replaced, and one that couldn't be read
function onDevice(){
 const now=C?JSON.stringify(C):'',L=readAside().map((raw,i)=>[peek(raw),i,raw]).filter(([o,,raw])=>o&&!(now&&sameAs(raw,now)));
 return (!C&&stored(SAVE)?`<label for="cbad">Your saved career couldn’t be read. It’s kept here: copy this and send it to the game’s owner</label><textarea id="cbad" readonly rows="3">${btoa(unescape(encodeURIComponent(stored(SAVE))))}</textarea>`:'')
  +(L.length?`<p>Careers replaced on this device</p><div class="acts">${L.map(([o,i])=>`<button class="alt" type="button" data-back="${i}">Bring back ${esc(String(o.name).slice(0,18))}, season ${o.season|0||1}</button>`).join('')}</div>`:'')}
function bringBack(i){let o=null;try{o=tidy(JSON.parse(readAside()[i]))}catch(e){console.error(e)}
 if(!o){const n=$('cnote')||$('cerr');if(n)n.textContent='That career can’t be read.';return}
 if(oldCareer(o)){if(legacyKeep(o,readAside()[i],{seen:1})){if(C)namesOf(C);legacyDlg(o.cid)}return}
 setAside();C=o;saveC();title()}
const bindOnDevice=()=>$('dlg').querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{audio();bringBack(+b.dataset.back)});

/* ---------- Making the kid ---------- */
let draft={...lookDef};
function make(){
 shut();stage=null;run=null;mood='morning';go('make');
 $('make').innerHTML=`<div class="figbox" id="mfig">${figure(draft,{},true)}</div><form class="paper big" id="mform"><h2>Who’s this?</h2><label for="mname">Name</label><input id="mname" maxlength="18" autocomplete="off" value="${esc(draft.name||'')}" placeholder="Robin">${faceSwatches(draft,true)}<div class="acts"><button class="go">Out to the back yard</button><button class="alt" type="button" id="mback">Back</button></div></form>`;
 $('mname').oninput=e=>draft.name=e.target.value;$('mback').onclick=title;
 $('mform').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;draft[b.dataset.k]=+b.dataset.i;$('mfig').innerHTML=figure(draft,{},true);$('mform').querySelectorAll(`[data-k=${b.dataset.k}]`).forEach(x=>x.setAttribute('aria-pressed',x===b))};
 $('mform').onsubmit=e=>{e.preventDefault();audio();const {name,...look}=draft;regionDlg(0,(reg,sub)=>{setAside();C=tidy({name:(name||'').trim()||'Robin',legend:false,heir:legacyMine().length?1:0,look,reg,sub,kid:0,intro:{_p:1},tut:{on:1,six:1},rival:Math.floor(Math.random()*PER),age:16});saveC();kidHub()},shut)};
 layout();
}

/* ---------- Home region ---------- */
function regionDlg(r,done,back){
 openDlg(`<h2 id="dt">Where do you shoot?</h2><p>Tougher places are harder and pay more.</p><p><button type="button" class="alt" id="rnd">Not sure? Pick for me</button></p><fieldset aria-label="Region">${REGIONS.map((q,i)=>`<button type="button" class="word" id="reg${i}" data-r="${i}" aria-pressed="${i===r}">${q.name}</button>`).join('')}</fieldset><div class="kit">${REGIONS[r].subs.map((q,i)=>`<div><div><b>${q.name}</b><span>${q.where}</span></div><div><b>${LEVEL[q.lv]} field, ${q.lv} of 5</b><span>${q.note}</span></div><button class="go" data-s="${i}" aria-label="Choose ${q.name}">Choose</button></div>`).join('')}</div>${back?'<div class="acts"><button class="alt" id="no" data-esc>Back</button></div>':''}`,'reg'+r,true);
 if(back)on('no',back);
 on('rnd',()=>{audio();const q=Math.floor(Math.random()*REGIONS.length);done(q,Math.floor(Math.random()*REGIONS[q].subs.length))});
 $('dlg').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>regionDlg(+b.dataset.r,done,back));
 $('dlg').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{audio();done(r,+b.dataset.s)})}

/* ---------- Age ten: four exercises in the back yard ---------- */
const START=m=>8+32*m;
function kidHub(){
 shut();stage=null;run=null;mood='morning';go('make');const i=C.kid,k=CORE[i],prev=CORE[i-1],fin=i>=4;
 const list=`<ol class="marks">${CORE.map((q,j)=>`<li class="${j<i?'did':j===i?'now':''}"><b>${STAT[q]}</b><span>${j<i?Math.round(START(C.marks[j])):j===i?'Now':''}</span></li>`).join('')}</ol>`;
 const said=prev?`<p class="said">“${DRILL[prev].say[grade(C.marks[i-1])]}”</p>`:'';
 if(!fin)$('make').innerHTML=`<div class="figbox">${figure(C.look,{},true)}</div><div class="paper big"><h2>${i?STAT[k]:'Age ten'}</h2>${i?said:`<p>Your aunt lines up cans on the back fence and hands you an airsoft rifle. Today shows what you’re good at.</p>`}${i?'':`<h3>First, ${STAT[k].toLowerCase()}</h3>`}<p>${DRILL[k].kidText}</p>${list}${keysHelp({nofire:k==='c'})}<div class="acts"><button class="go" id="kgo">Pick up the airsoft rifle</button><button class="alt" id="kback">Menu</button></div></div>`;
 else{const st=Object.fromEntries(CORE.map((q,j)=>[q,START(C.marks[j])])),top=CORE.slice().sort((a,b)=>st[b]-st[a]);
  $('make').innerHTML=`<div class="figbox">${figure(C.look,{})}</div><div class="paper big">${said}<h2>Six years later</h2><p>You’re 16, with a borrowed rifle and two junior seasons ahead.</p><p>Strongest: ${STAT[top[0]].toLowerCase()}. Needs work: ${STAT[top[3]].toLowerCase()}.</p>${bars(st)}<div class="acts"><button class="go" id="kgo">Start your junior years</button><button class="alt" id="kredo">Do the back yard again</button></div></div>`}
 on('kback',title);on('kredo',()=>{C.kid=0;C.marks=[];saveC();kidHub()});
 on('kgo',()=>{if(fin){CORE.forEach((q,j)=>{C.stats[q]=C.stats[TASKS[q].also]=START(C.marks[j])});Object.assign(C,{skill:skillSeed(C.stats),kid:null,mark:null,age:16,season:1,week:1,day:1,cal:baseCal(),done:{},tier:0,step:0,money:120,fresh:100,jr:jrFirst(),story:null,trait:null,news:'Your aunt: “Juniors first. Learn it properly while nobody’s counting.”'});saveC();storyScreen(()=>{C.jr.cr=storyOf().allow||20;saveC();jrHub()});return}
  const st={...DRILL[k].kid,coach:!!C.tut?.on,quit:kidHub,quitText:'Back to your aunt',done:r=>{C.marks[i]=clamp(DRILL[k].mark(r,true),0,1);C.kid=i+1;saveC();kidHub()}};st.opt={F:F_KID,pressure:DRILL[k].press||0};begin(st,st.opt);if(k==='s')say('Your cousins: “Five cans! Go!”',2.4)});
 layout();$('make').scrollTop=0;
 if(C.tut.on&&!C.tut.range)rangeTour();
}

/* ---------- The season ---------- */
const tier=()=>LADDER[stageOf()],ordinal=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const inShort=n=>n.toLocaleString('en-US',{notation:'compact',maximumFractionDigits:2}),cash=n=>'$'+(Math.abs(n)<1e9?n.toLocaleString('en-US'):inShort(n)),priceTimes=v=>v<1000?v.toFixed(2):inShort(v),share=x=>Math.max(5,Math.round(tier().ev[6].prize[0]*x/5)*5),defOf=g=>LEAGUES.find(d=>d.id===g.id);
for(const t of LADDER){t.pay=paid(t.pay);for(const e of Object.values(t.ev))e.prize=paidAll(e.prize)}
const homeSub=()=>C.reg==null?null:REGIONS[C.reg].subs[C.sub],coachNow=()=>COACHES.find(q=>q.id===C.coach);
const staffOf=(q=C)=>COACHES.filter(x=>x.id===q.coach||q.staff?.includes(x.id)); // coaches kept for good, plus the one on hire
const coachFee=q=>C.staff.includes(q.id)?Math.round(q.pay/2):q.pay,coachPay=()=>staffOf().reduce((a,q)=>a+coachFee(q),0),leadCoach=()=>coachNow()||staffOf().at(-1);
/* A coach kept for good can be upgraded: a bigger bonus, a higher session limit, stronger perks.
   One you can't pay stays on your side at half strength, without their perk */
const COACHMAX=5,UPCOST=[30,60,120,220,360]; // times their weekly pay
const coachLv=(q,c=C)=>c.staff?.includes(q.id)?Math.min(COACHMAX,c.coachLv?.[q.id]|0):0,unpaid=(q,c=C)=>!!c.unpaid?.includes(q.id);
const coachCost=q=>q.pay*UPCOST[coachLv(q)],coachPower=(q,c=C)=>unpaid(q,c)?.5:1;
const coachGain=(q,k)=>((q.spec===k?q.best:q.all)-1)*(1+.1*coachLv(q))*coachPower(q);
const coachLift=k=>{const r=staffOf().map(q=>coachGain(q,k)).sort((a,b)=>b-a);return r.length?1+r[0]+.25*r.slice(1).reduce((a,v)=>a+v,0):1};
// how much further one session can go: the best of your coaches, by level
const roomPct=(q,k)=>(q.spec===k?.04:.015)*coachLv(q)*coachPower(q);
const coachRoom=k=>{if(!(k in C.stats)&&!CRAFT.includes(k))return 1;const core=coreOf(SKILLFROM[k]||k);return 1+Math.max(0,...staffOf().map(q=>roomPct(q,core)))};
const canSight=()=>C.tier>1||!!leadCoach(); // the squad brings its own staff
// the level of the best paid coach who has a perk, or -1 with nobody to give it
const perkLv=(k,c=C)=>Math.max(-1,...staffOf(c).filter(q=>q.perks.includes(k)&&!unpaid(q,c)).map(q=>coachLv(q,c)));
const coachEase=(k,base,step,c=C)=>{const l=perkLv(k,c);return l<0?1:1-base-step*l};
const perk=k=>perkLv(k)>=0,ringNow=()=>Math.min(2,opticNow()),advNow=()=>Math.max(gearFx('advice'),perk('call')?2:0,intelAdvice());
/* Every range and every day leaves your zero a little out: sighters find it and your dials take it out. It's measured
   in rings. A better rifle and sights wander less, a knock adds to it, and a sharp head or a zeroing coach trims it */
const DRIFT=[1.1,.9,.75];
const zeroDrift=()=>(DRIFT[Math.min(2,C.gear.rifle)]-.03*Math.min(6,C.gear.sights)+(C.bump&&!perk('zero')?.8:0))*(perk('zero')?.6:1)*knockEase();
// one click moves a shot .2 of a ring indoors and .4 outdoors
function dayZero(){const by=zeroDrift()/(isOut()?.4:.2)*(.65+.35*Math.random()),a=Math.random()*2*Math.PI;
 return {x:Math.round(by*Math.cos(a)),y:Math.round(by*Math.sin(a))}}
const weakest=n=>ORDER.slice().sort((a,b)=>C.stats[a]-C.stats[b]||effStat(a)-effStat(b)).slice(0,n); // level ones: what kit leaves lowest
// what's left to learn: nothing under half a point counts
const capFor=k=>SOCIAL[k]?socCap():statCap(),roomFor=k=>Math.max(0,capFor(k)-(k in C.stats?C.stats[k]:C.skill[k]));
const full=k=>roomFor(k)<.5,taskFull=id=>full(id)&&full(TASKS[id].also)&&full(TASKS[id].skill);
// the drill worth suggesting: the weakest proficiency with room, else the task whose skill has some
const nextDrill=()=>weakest(ORDER.length).find(k=>!full(k))||ORDER.filter(k=>!full(TASKS[k].skill)).sort((a,b)=>C.skill[TASKS[a].skill]-C.skill[TASKS[b].skill])[0]||null;
const REACH=[1,.8,.4,0],shift=s=>s?(s.lv-3)*.12*REACH[C.tier]:0; // how much the local field matters at each tier
function evOf(p){ // home first, then around your region, then the other four regions
 const e=tier().ev[p];if(!e||C.reg==null)return e;
 const i=p/3-1,t=C.tier,far=t===3||C.scene>=2?REGIONS[(C.reg+1+i)%5]:null,s=far?far.subs[i]:REGIONS[C.reg].subs[t?(C.sub+i)%4:C.sub];
 // a level 1 venue is where these start from, and REACH is how far below the listed match that sits at your stage
 return {...e,name:meetName(e.name,p,landOf(s)),land:landOf(s),avg:e.avg-.24*REACH[t],edge:stepUp('field',s.lv),prize:e.prize.map(x=>round5(x*(1-.2*REACH[t])*(1+stepUp('prize',s.lv)))),host:far?`${s.name}, ${far.name}`:`${s.name}, ${LEVEL[s.lv].toLowerCase()} field`}}
const sceneEdge=()=>.12*(C.scene||0)+ddEdge();
const evAt=x=>{const e=baseEv(x);if(!e)return null;
 if(e.kind==='fix')return {...e,day:x.d,len:e.days,trip:0};
 const out={...e,avg:e.kind==='league'?e.avg:e.avg+sceneEdge(),fee:round5(buyIn(e.fee)*(C.dd?DD_FEE:1)),prize:e.prize.map(pays),day:x.d};out.len=lenOf(out);out.trip=tripOf(out);return out};
const baseEv=x=>{const p=x.k;
 if(p>30)return fixEv(x);
 if(p>20){const i=p-21,r=TEAMROUNDS[i],h=homeSub(),round=i?0:C.cal.filter(q=>q.k===21&&q.d<=x.d).length;return {kind:'team',stage:i,name:i?r.name:`Local series, round ${round}`,n:tier().ev[3].n,bouts:2,field:r.field,fee:0,prize:[],press:r.press+C.tier*.05,venue:tier().ev[3].venue,avg:[9.0,9.45,9.85,10.15][C.tier]+(h?(h.lv-3)*.08:0)+i*.1+Math.min(.25,.05*C.teamTitles.national)}} // champions get hunted
 if(!(p<0)){const e=evOf(p);return e&&{...e,kind:'tour',bouts:e.final?4:2}}
 const g=C.leagues[-p-1],d=defOf(g),r=C.cal.filter(q=>q.k===p&&q.d<=x.d).length;
 return {kind:'league',name:`${d.name}, round ${r}`,n:leagueShots(d),bouts:2,field:8,fee:0,prize:[share(d.round)],press:d.press+C.tier*.1,venue:tier().ev[3].venue,avg:mean(g.av,v=>v),lg:g,last:r===d.rounds,sight:d.sight<3?d.sight:undefined,secs:d.secs}};
const standing=g=>[...g.who.map((n,i)=>({n:NAMES[n],v:g.pts[i]})),{n:C.name,v:g.me,me:1}].sort((a,b)=>b.v-a.v||(a.me?-1:b.me?1:0));
const placeIn=g=>standing(g).findIndex(q=>q.me)+1,begun=g=>g.me+g.pts.reduce((a,b)=>a+b,0)>0;
const tableOf=g=>`<h3>${defOf(g).name} table</h3><ul class="log table">${standing(g).map((q,i)=>`<li${q.me?' class="me"':''}><b>${i+1}. ${esc(q.n)}</b><span>${plural(q.v,'point')}</span></li>`).join('')}</ul>`;
function scoreRound(ev,mine,opp){ // mine is null when you skipped or withdrew: no points for you
 const g=ev.lg,L=opp.map((v,i)=>({i,v}));if(mine!=null)L.push({me:1,v:mine});
 L.sort((a,b)=>b.v-a.v||(a.me?-1:b.me?1:0)).forEach((q,j)=>{const n=PTS[j]||0;if(q.me)g.me+=n;else g.pts[q.i]+=n});
 if(!ev.last)return '';
 const d=defOf(g),p=placeIn(g),pay=d.purse[p-1]?pays(share(d.purse[p-1])):0,opens=p<=3&&!C.inv;C.money+=pay;C.life.prize+=pay;if(p<=3)C.inv=true;if(p===1){C.titles++;award('league')}
 return `${p===1?`You won the ${d.name}`:`You finished ${ordinal(p)} in the ${d.name}`}${pay?` and took home ${cash(pay)}`:''}.${opens?' The invitationals will have you now.':''}`}
// days for a league's rounds, spread over what's left of the season. null if they won't fit
function leagueDays(n){
 const cal=C.cal.filter(e=>!optional(e)),days=[];let from=C.day+2;const span=SEASON-C.day;
 for(let j=0;j<n;j++){const d=findSlot(cal,C.day+(j+.6)*span/n,from,2,1);if(d==null)return null;days.push(d);cal.push({d,k:-9});from=d+3}
 return days}
const leagueFee=d=>round5(buyIn(share(d.fee))*(C.dd?DD_FEE:1));
function join(d){
 const fee=leagueFee(d),days=leagueDays(d.rounds);if(C.money<fee||!days||C.leagues.some(g=>g.id===d.id))return;
 const who=pickShooters(homeLand(),7,new Set([NAMES[C.rival]])),avg=tier().ev[6].avg+d.avg+shift(homeSub())+sceneEdge();
 C.money-=fee;C.life.fees+=fee;C.leagues.push({id:d.id,who,av:who.map(()=>clamp(avg+gauss()*.2,6,10.6)),pts:who.map(()=>0),me:0});
 const code=-C.leagues.length;C.cal=[...days.reduce((L,d)=>makeRoom(L,d,2),C.cal),...days.map(x=>({d:x,k:code}))].sort(byDay);saveC()}
// what the season offers, and anything you've already joined
const leaguesShown=()=>{const L=leagueOffer();return LEAGUES.filter(d=>L.includes(d)||C.leagues.some(g=>g.id===d.id))};
function privateHTML(){
 return `<p>Points every round. A skipped round scores nothing.${canSight()?'':' Without a coach you get two sighters.'}${payX()>1?` ${cash(round5(buyIn(0)*(C.dd?DD_FEE:1)))} a round.`:''}</p><p>You have ${cash(C.money)}.${C.titles?` You have won ${plural(C.titles,'private league')}.`:''}</p>${C.inv?'':'<p class="nextlock">Finish top 3 in a private league to be invited to a bigger one.</p>'}<p class="mpfine">On offer this season. The list changes every year.</p><div class="kit">${leaguesShown().map(d=>{const g=C.leagues.find(q=>q.id===d.id),fee=leagueFee(d),full=!g&&!leagueDays(d.rounds),no=full||C.money<fee;
  return `<div${d.inv?' data-piece="lamp"':''}><div><b>${d.name}</b><span>${d.rounds} rounds of ${leagueShots(d)} shots</span></div><div><b>${d.rule}</b><span>${full?'Not enough of the season left to fit it in':`Winner takes ${cash(pays(share(d.purse[0])))}, each round pays ${cash(pays(share(d.round)))}`}</span></div>${g?`<b>${begun(g)?ordinal(placeIn(g)):'Joined'}</b>`:`<button class="${no?'alt':'go'}" data-l="${d.id}" aria-label="Join the ${d.name} for ${cash(fee)}"${no?' disabled':''}>${cash(fee)}</button>`}</div>`}).join('')}</div>${C.leagues.filter(begun).map(tableOf).join('')}`}
const nearCap=(v,c)=>Math.max(.3,1-v/c); // harder near the ceiling, never nothing
// a coach who specializes in a core proficiency helps the position beside it too
const coreOf=k=>POS.includes(k)?TASKS[k].also:k;
const gainOf=(k,m)=>8*(.35+.65*m)*nearCap(C.stats[k],statCap()+8)*tier().coach*(C.fresh>=30?1:.55)*lift(coreOf(k))*traitTrain(k);
const lift=k=>{const h=homeSub();return coachLift(k)*(1+gearFx('train')/100)*(h?1+(h.lv-3)*.05:1)*(1+(C.staff.length?12:coachNow()?C.bond:0)*.01)*(1+CHEMTRAIN*chemX())*(1+synFx('train')/100)*offBoost()*(1+.06*tu('lab')+.08*tu('institute'))*(C.ail?.6:1)};
// what a coach's perk is worth at their level
function perkText(q){const l=coachLv(q);if(!l)return q.perk;
 const now={fresh:`Tea and calm talk: +${4+l} freshness every week`,notes:`Match notes: each match also lifts your weakest proficiency, ${20*l}% more`,calm:`Match routine: ${22+2*l}% less nerves`,
  body:`Looks after you: illness and injury are ${50+5*l}% less likely`,tempo:`Counts your rhythm: your sights settle ${10+2*l}% sooner`,wind:`Reads the flags with you: wind pushes your shot ${20+2*l}% less`,belief:`Keeps your head up: a bad result costs ${50+5*l}% less confidence`};
 return q.perks.length===1&&now[q.perks[0]]||q.perk}
function coachCard(q,i){
 const kept=C.staff.includes(q.id),mine=q.id===C.coach,no=C.money<q.pay,pc=x=>Math.round(x*100),lv=coachLv(q),short=unpaid(q),other=['b','c','s','e'].find(k=>k!==q.spec);
 const up=!kept?'':lv>=COACHMAX?'<b>Top level</b>':`<span data-piece="coachup"><button class="${C.money<coachCost(q)?'alt':'go'}" data-up="${q.id}" aria-label="Upgrade ${q.name} to level ${lv+1} for ${cash(coachCost(q))}"${C.money<coachCost(q)?' disabled':''}>Upgrade ${cash(coachCost(q))}</button></span>`;
 return `<article data-piece="coach_${q.id}" class="card${mine||kept?' mine':''}">${portrait(q.face)}<div class="who"><h3>${q.name}</h3><span>${q.role}</span></div><p class="perk">${perkText(q)}</p><p class="nums">${STAT[q.spec]} +${pc(coachGain(q,q.spec))}%, other drills +${pc(coachGain(q,other))}%</p>
 ${kept?`<p class="nums"><b>Level ${lv} of ${COACHMAX}</b>${lv?`. One session can add ${pc(roomPct(q,q.spec))}% more ${STAT[q.spec]}, ${+(roomPct(q,other)*100).toFixed(1)}% more elsewhere`:''}</p>`:''}${short?'<p class="nums warn"><b>Unpaid: half strength and no perk until you can pay</b></p>':''}${mine?`<p class="nums"><b>Bond ${C.bond} of 12</b></p>`:''}<footer><span>${cash(coachFee(q))} a week</span>${kept?up:mine?`<span style="display:flex;flex-wrap:wrap;gap:6px">${C.bond>=12?`<button class="go" data-keep aria-label="Keep ${q.name} for good at ${cash(Math.round(q.pay/2))} a week">Keep at ${cash(Math.round(q.pay/2))}</button>`:''}<button class="alt" data-c="-1" aria-label="Let ${q.name} go">Let go</button></span>`:`<button class="${no?'alt':'go'}" data-c="${i}" aria-label="Hire ${q.name} for ${cash(q.pay)} a week"${no?' disabled':''}>Hire</button>`}</footer></article>`}
function upgradeCoach(id){const q=COACHES.find(x=>x.id===id);if(!q||!C.staff.includes(id)||coachLv(q)>=COACHMAX||C.money<coachCost(q))return;C.money-=coachCost(q);C.coachLv={...C.coachLv,[id]:coachLv(q)+1}}
function coachDlg(){
 const avg=rating();
 openDlg(`<h2 id="dt">Coaches</h2><p>Coaches boost your drills${C.tier<2?' and get you more sighters':''}, more the longer you stay. Paid weekly. At bond 12 you can keep one for half price, then upgrade them. A kept coach you can’t pay stays on at half strength.</p><p>You have ${cash(C.money)}. Your proficiencies average ${Math.floor(avg)}.</p>${(q=>q?`<p class="nextlock">Next coach: ${q.name}, at an average of ${q.need}.</p>`:'')(COACHES.find(q=>avg<q.need&&q.id!==C.coach&&!C.staff.includes(q.id)))}<div class="cards">${COACHES.map((q,i)=>avg<q.need&&q.id!==C.coach&&!C.staff.includes(q.id)?'':coachCard(q,i)).join('')}</div>${synergyHTML()}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('coach');
 on('no',hub);$('dlg').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{audio();const q=COACHES[b.dataset.c];if(q){if(C.money<q.pay)return;C.money-=q.pay}const had=synergies().map(o=>synKey(o.p));C.coach=q?q.id:null;C.bond=0;playSound('bolt');saveC();
  const fresh=q?synergies().filter(o=>!had.includes(synKey(o.p))):[];
  if(!fresh.length){keepScroll(coachDlg);return}
  playSound('cheer');openDlg(`<h2 id="dt">They work well together</h2><p>${q.name} brings out more in what you already have.</p><div class="syn">${fresh.map(o=>`<div class="full"><b>${o.p[2]}</b><span>${coachName(o.p[0])} and ${coachName(o.p[1])}${o.str<1?', at half strength':''}</span><span>${synText(o.p[3],o.str)}</span></div>`).join('')}</div>${acts([['go','Good']])}`,'go');on('go',coachDlg)});
 $('dlg').querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{audio();upgradeCoach(b.dataset.up);playSound('cheer');saveC();keepScroll(coachDlg)});
 $('dlg').querySelectorAll('[data-keep]').forEach(b=>b.onclick=()=>{audio();C.staff=COACHES.map(q=>q.id).filter(id=>id===C.coach||C.staff.includes(id));C.coach=null;C.bond=0;playSound('cheer');saveC();keepScroll(coachDlg)})}
let shelf=0,justBought=null,roomSide=0;
function drawRoom(){
 $('hroom').dataset.show=roomSide;
 $('hroom').innerHTML=`<div class="roomtabs">${['Range bay','Your room','Workshop'].map((t,i)=>`<button data-side="${i}" aria-pressed="${i===roomSide}">${t}</button>`).join('')}</div>${bayScene(C.look,shown(),justBought)}${denScene(C.gear,justBought)}${workScene(C.gear,justBought)}`;
 justBought=null;
 $('hroom').querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{roomSide=+b.dataset.side;$('hroom').dataset.show=roomSide;$('hroom').querySelectorAll('[data-side]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $('hroom').querySelectorAll('[data-s]').forEach(el=>{const go=()=>{audio();openSlot(el.dataset.s)};el.onclick=go;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}})}
function openSlot(id){shelf=SHELVES.indexOf(slotOf(id).shelf);kit();const card=$('dlg').querySelector(`[data-card="${id}"]`);if(card){card.classList.add('look');card.scrollIntoView({block:'center'})}}
const ownedOf=L=>[L.reduce((a,q)=>a+C.gear[q.id],0),L.reduce((a,q)=>a+q.ups.length,0)];
function shopCard(q){
 const lv=C.gear[q.id]|0,max=q.ups.length,nx=q.ups[lv],now=itemFx(q,lv),lock=lockOn(q),price=nx?priceOf(nx[1]):0,can=nx&&!lock&&C.money>=price,see=nx&&!lock;
 return `<article class="card item${nx?'':' mine'}${q.sig?' sig':''}" data-card="${q.id}"><div class="who"><h3>${q.name}</h3><span>${levelName(q,lv)}</span></div>
 <div class="swap">${gearPic(q.id,lv,C.gear)}${see?`<i aria-hidden="true">›</i>${gearPic(q.id,lv+1,C.gear)}`:''}</div>
 <div class="pips" aria-label="Level ${lv} of ${max}">${Array.from({length:max},(_,j)=>`<u class="${j<lv?'on':''}${j===max-1?' top':''}"></u>`).join('')}</div><p class="nums">${now?`Now: ${now}`:'Now: no effect'}</p>
 ${see?`<p class="perk"><b>${nx[0]}</b> ${itemFx(q,lv+1).replace(/^./,c=>c.toUpperCase())}</p><footer><span>${cash(price)}</span>${freeable(q)?`<button class="go" data-v="${q.id}" aria-label="Use a free upgrade on ${nx[0]}">Free</button>`:''}<button class="${can?'go':'alt'}" data-b="${q.id}" aria-label="Buy ${nx[0]} for ${cash(price)}"${can?'':' disabled'}>Buy</button></footer>`:nx?`<p class="lock">${lock.replace(/^Sold to/,'Next level: sold to').replace(/^Needs/,'Next level needs')}.</p>`:'<p class="perk">Best there is.</p>'}</article>`}
// a free upgrade covers anything personal you could buy today, short of the trophy level
const freeable=q=>C.vouchers>0&&!q.sig&&q.shelf!=='Team'&&C.gear[q.id]<q.ups.length-1&&!lockOn(q);
// Skiing and Team stay out of sight until you could use them, unless you already own something there
const shelfOpen=s=>(s!=='Skiing'&&s!=='Team')||KIT.some(q=>q.shelf===s&&C.gear[q.id]>0)||(s==='Team'?featureOpen('teams'):classOpen('bia')||classOpen('sb'));
const openKit=()=>KIT.filter(q=>shelfOpen(q.shelf));
function kit(){
 if(!shelfOpen(SHELVES[shelf]))shelf=0;
 const [have,all]=ownedOf(openKit()),list=KIT.filter(q=>q.shelf===SHELVES[shelf]),set=SIG.find(q=>q.shelf===SHELVES[shelf]);
 openDlg(`<h2 id="dt">Shop</h2><p class="purse">You have <b>${cash(C.money)}</b></p>${C.vouchers?`<p class="free"><b>${plural(C.vouchers,'free upgrade')}</b> to spend on your own equipment. Trophy items and club buildings don’t count.</p>`:''}<div class="progress"><span>${have} of ${all} upgrades owned</span><div><u style="width:${100*have/all}%"></u></div></div>${prestigeHTML()}${bulkHTML()}${tabsHTML(SHELVES.map(s=>{if(!shelfOpen(s))return'';const [a,b]=ownedOf(KIT.filter(q=>q.shelf===s));return `${s} <small>${a}/${b}</small>`}),shelf)}<div class="cards">${list.map(shopCard).join('')}${sigOpen(set)?shopCard(set):''}</div>${sigOpen(set)?'':'<p class="sighint">Max everything on this shelf to open its signature set.</p>'}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('kit');
 on('no',hub);on('bulk',bulkBuy);on('prestige',prestigeAsk);bindTabs(i=>{shelf=i;kit()});
 $('dlg').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const q=slotOf(b.dataset.v);if(!q||!freeable(q))return;C.vouchers--;C.gear[q.id]++;justBought=q.id;roomSide=sideOf(q.id);playSound('cheer');saveC();keepScroll(kit)});
 $('dlg').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const q=slotOf(b.dataset.b),nx=q.ups[C.gear[q.id]|0];if(!nx||lockOn(q)||C.money<priceOf(nx[1]))return;C.money-=priceOf(nx[1]);C.gear[q.id]=(C.gear[q.id]|0)+1;justBought=q.id;roomSide=sideOf(q.id);playSound('bolt');saveC();keepScroll(kit)})}
// which of the three rooms a piece stands in
const sideOf=id=>onBench(id)?2:BAY.some(s=>s[0]===id)||RIFLEPARTS.includes(id)||id==='mat'?0:1;
/* ---------- Prestige: everything you sell back for a higher ceiling ---------- */
const prestigeReady=()=>(C.prestige|0)<PRESTIGEMAX&&openKit().every(q=>(C.gear[q.id]|0)>=q.ups.length);
function prestigeHTML(){const n=C.prestige|0,ready=prestigeReady();if(!n&&!ready)return'';
 return `<div class="prestige"><div><b>${n?`Prestige ${n}`:'Prestige'}</b><span>${n?`+${PRESTIGEADD*n} to your ceiling. Upgrades cost ×${priceTimes(priceUp())}.`:'Every shelf is full. Start them over for a higher ceiling.'}</span></div>${ready?`<button type="button" class="go" id="prestige">Prestige</button>`:''}</div>`}
function prestigeAsk(){if(!prestigeReady())return;const n=(C.prestige|0)+1;
 openDlg(`<h2 id="dt">Prestige ${n}?</h2><ul class="plain"><li>All eight proficiencies and all seven skills go up by ${PRESTIGEADD}, and so does your ceiling.</li><li>Every shop upgrade, signature set and team upgrade you own goes back to nothing, until you buy it again.</li><li>From then on they cost ${priceTimes(PRESTIGECOST**n)} times the first price.</li><li>Your money, trophies, coaches and team stay.</li></ul>${acts([['go','Prestige'],['no','Not now','alt']])}`,'no',true);
 on('no',kit);on('go',()=>{prestige();playSound('cheer');saveC();kit()})}
function prestige(){if(!prestigeReady())return;
 C.prestige=(C.prestige|0)+1;
 for(const k in C.stats)C.stats[k]=Math.min(statCap(),C.stats[k]+PRESTIGEADD);
 for(const k in C.skill)C.skill[k]=Math.min(SOCIAL[k]?socCap():statCap(),C.skill[k]+PRESTIGEADD);
 for(const q of ALLKIT)C.gear[q.id]=0;C.tup={};C.optic=null;justBought=null;fillSquad()}

const OFFER=['','The county has taken you into its development group. Companies and rivals know your name now.','Your home club has a locker with your name on it, and other teams will take you too. They pay $40 a week and their coach will run your training.','The national squad called. $120 a week, squad coaching, and no entry fees at standard difficulty.','You’re on the continental circuit. $180 a week, and ranges abroad are open to you.','You’re on the world circuit. $260 a week, and the best ranges there are.'];
function seasonEnd(){
 if(C.dd){ddEnd();return} // a second season ends its own way
 const L=C.log.filter(q=>q.s===C.season),last=stageOf(),earned=last<5&&(C.up||(C.tour.me|0)>=UPPTS),up=earned&&upReady();
 // only a season in which you shot the qualifier counts as a miss
 C.miss=earned||last>4?0:Math.min(9,(C.miss|0)+(L.some(q=>q.e===tier().ev[12].name)?1:0));
 const wrap=seasonWrap(),worn=wearDown(last);
 const moved=applyMove();C.season++;C.age=Math.min(99,C.age+1);winterMates();C.week=1;C.day=1;C.done={};C.cal=baseCal();C.leagues=[];C.fresh=100;C.up=earned&&!up;C.brk=true;if(up){[C.tier,C.step]=STAGEAT[last+1];C.miss=0;C.upAt=C.season}C.news=[up?OFFER[stageOf()]:`Season ${C.season}. ${goalText()}`,temperOf()!==TEMPER[1]?`${temperOf().name}. ${temperOf().note}`:'',ecoOf().dip?'A generation of top shooters has retired. Fields are noticeably softer this season, and it’s a good one to take your chance.':C.season===2?'The sport keeps moving on: every season, the field gets a little better.':'',moved].filter(Boolean).join(' ');ensureClub();saveC();
 go('hub');mood=tier().mood;layout();
 openDlg(`<h2 id="dt">Season ${C.season-1} is over</h2>${wrap}${wearText(worn)}${L.length?`<ul class="log">${L.map(q=>`<li><b>${esc(q.e)}</b><span>${q.p?ordinal(q.p):`Club ${ordinal(q.tp)}`}, ${isRace(q.cls)?raceTime(q.a)+' a loop':q.a.toFixed(2)+' a shot'}</span></li>`).join('')}</ul>`:'<p>You didn’t shoot a match this season.</p>'}${moved?`<p><b>${moved}</b></p>`:''}<p>${up?OFFER[stageOf()]:last===5?C.champ?`World champion, ${plural(C.champ,'time')} over. They’ll all be coming for you next year.`:'The title is still out there.':earned?`Your ${LADDER[last+1].place} is earned and waiting. The selectors want an Overall of ${LADDER[last+1].need} first.`:`You stay ${last?'at the same level':'independent'} for now. ${goalText()}`}</p>${up?`<div class="gift"><b>New at this stage</b><p>${tier().what}</p>${(L=>L.length?`<p>Unlocked early for you: ${andList(L)}.</p>`:'')(doorsOf(C).filter(id=>DOORAT[id]===stageOf()&&DOORAT[id]<LOCKS[id].at).map(id=>LOCKS[id].name))}</div>`:''}${acts([['go','Plan the break']])}`,'go',true);on('go',hub);
}

/* ---------- Squad sessions ---------- */
function newUnlocks(){const out=[],chk=(f,c,m)=>{if(c&&!C.seen[f]){C.seen[f]=true;out.push(m)}};
 for(const [id,c] of Object.entries(CLASSES))if(c.need)chk('u_'+id,classOpen(id),`${c.name} is open on the ${PATHS[c.path].name.toLowerCase()} path. You can pick it when next season starts, and read about it under Shooter, then Disciplines.`);
 for(const i of [1,2,3])chk('sc'+i,circuitOpen(i),`The ${CIRCUIT[i].name.toLowerCase()} is open to you: harder matches, better team perks and stronger club upgrades. Look under World.`);
 const dp=scaleOf(C);if(dp&&!C.seen['dp'+dp]){for(let i=1;i<=dp;i++)C.seen['dp'+i]=true;out.push(`${SCALES[dp][0]} scoring starts now: cards count in ${SCALES[dp][1]}, yours and everyone else’s. See How to play, then How shots are scored.`)}
 chk('auto',autoOpen(),'Auto sight-in is open. Your rig can now set and correct your sights in matches. Switch it on or off under Setup.');
 for(const m of MODS)chk('m'+m.id,modOpen(m.id),`Rig add-on open: ${m.name}. ${m.text}`);
 chk('plan',plannerOpen(),'The planner is open. Set a routine and it will fill your free days.');
 out.push(...newTechs());
 return out}
/* ---------- Cold bore, the mini game ---------- */
let cbCareer=false,freeD=300,freeW='light';
const NEED=[0,0,1,1,2,2,0],PAYOUT=paidAll([0,40,70,120]),AGAIN=paidAll([0,15,30,50]),CBSTAT={breathe:'b',dial:'c',flags:'e',steel:'s',cold:'s',match:'c'};
const openTo=i=>!cbCareer||C.tier>=NEED[i];
function menu(){
 shut();stage=null;run=null;mood=cbCareer?tier().mood:'morning';go('menu');
 $('cbtext').textContent=cbCareer?`Mountain weekends run on your own proficiencies. A first medal pays up to $${PAYOUT[3]}, and a stage takes two days.`:'A mountain rifle range, six stages, 100 to 600 meters. Breathe, read the wind, and squeeze.';
 $('stages').innerHTML=STAGES.map((s,i)=>{const b=cbCareer?null:best[s.id],m=cbCareer?C.cb[s.id]:b?.m;return `<button data-i="${i}"${openTo(i)?'':' disabled'}><b>${s.name}</b><span>${s.sub}</span><span class="best">${s.free?'Practice':!openTo(i)?`Opens as ${['','a club shooter','a squad shooter'][NEED[i]]}`:cbCareer?m?`<i class="medal m${m}"></i>${['','Bronze','Silver','Gold'][m]}`:'No medal yet':b?`${m?`<i class="medal m${m}"></i>`:''}Best ${s.steel?b.v+' of 6':(+b.v).toFixed(1)}`:'Not shot yet'}</span></button>`}).join('');
 const i=STAGES.findIndex((s,j)=>!s.free&&openTo(j)&&!(cbCareer?C.cb[s.id]:best[s.id]?.m)),n=STAGES[i<0?(cbCareer?0:5):i];$('start').textContent=i===0?'Start with the first stage':`Shoot ${n.name}`;$('start').onclick=()=>{audio();brief(n)};
 $('cbback').textContent=cbCareer?'Back to the season':'Main menu';$('cbback').onclick=()=>cbCareer?hub():title();layout();
}
$('stages').onclick=e=>{const b=e.target.closest('button');if(b){audio();brief(STAGES[b.dataset.i])}};
const coldOpt=()=>cbCareer?{F:coldFeel(),pressure:stage?.id==='cold'||stage?.id==='match'?.6:.35}:{};
function brief(st){
 const pick=st.free?`<div class="pick"><label>Distance<select id="fd">${CARD.map(r=>`<option value="${r[0]}"${r[0]===freeD?' selected':''}>${r[0]} m</option>`).join('')}</select></label><label>Wind<select id="fw">${Object.entries(WINDS).map(([k,v])=>`<option value="${k}"${k===freeW?' selected':''}>${v[0]}</option>`).join('')}</select></label></div>`:'';
 const set=()=>{if(st.free){st.d=freeD;st.rs=RS[freeD];st.wind=WINDS[freeW][1]}stage=st;st.opt=coldOpt();begin(st,st.opt)};set();
 openDlg(`<h2 id="dt">${st.name}</h2><p>${st.brief}</p>${pick}${keysHelp({zoom:1,dial:'Turrets'})}${acts([['go','Load and shoot'],['back','Back to stages']])}`,'go');$('back').dataset.esc=1;
 on('go',()=>{if(st.free){freeD=+$('fd').value;freeW=$('fw').value}set();shut()});on('back',menu);
}
function coldDone(){
 const st=stage;let val,big,line,note,g=null;
 if(st.steel){val=run.plates.filter(q=>q.down).length;big=`${val} of 6`;const used=run.shots.length;line=val===6?`All down with ${Math.ceil(run.clock)} seconds left.`:'';
  const left=run.plates.filter(q=>!q.down).map(q=>q.d).sort((a,b)=>a-b);note=val===6?`You used ${used} rounds. ${used===6?'Six for six.':'Next time, try it in six.'}`:`Still standing: ${left.join(', ').replace(/, (\d+)$/,' and $1')} m. ${run.clock?'You ran out of rounds, so slow down on the squeeze.':'You ran out of time. Holding high with the scope marks is quicker than dialing.'}`}
 else{val=Math.round(total()*10)/10;big=val.toFixed(1);const S=run.shots.filter(s=>!s.sighter);g=groupOf(S);line=`out of ${(st.n*10.9).toFixed(1)}, or ${st.n*11} with every shot perfect`;note=coach(S,g)}
 const m=st.medals.filter(x=>val>=x).length,nx=STAGES[STAGES.indexOf(st)+1],next=st.medals[m];let extra='',rec=false,prev=null;
 if(cbCareer){const was=C.cb[st.id],pay=m>was?PAYOUT[m]:AGAIN[m],k=CBSTAT[st.id],gain=(1+1.4*m)*(1-C.stats[k]/(statCap()+8));C.money+=pay;C.cb[st.id]=Math.max(was,m);C.stats[k]=clamp(C.stats[k]+gain,1,statCap());C.fresh=clamp(C.fresh-12,0,100);const zi=handSighted(run.shots.filter(s=>!s.sighter))?gainSoc('intel',1.2):0;saveC();extra=`<p>${pay?`$${pay} prize money, and `:''}${pay?STAT[k].toLowerCase():STAT[k]} up ${gain.toFixed(1)}.</p>${zi?`<p>You sighted in by hand and got it right. Intel +${zi.toFixed(1)}.</p>`:''}`}
 else{prev=best[st.id];rec=prev==null||val>prev.v;if(rec){best[st.id]={v:val,m};keep()}}
 openDlg(`<h2 id="dt">${st.name}</h2><div class="res"><canvas id="plot"></canvas><div><div class="big">${big}</div><div>${line}</div><div class="med">${m?`<i class="medal m${m}"></i>${['','Bronze','Silver','Gold'][m]}`:'No medal yet'}${rec&&prev?', new best':''}</div>${next!=null?`<div>${['Bronze','Silver','Gold'][m]} takes ${next}${st.steel?' plates':''}.</div>`:''}</div></div><p>${note}</p>${extra}${cbCareer?acts([['cbnext','Head home']]):m&&nx?acts([['next',`Next: ${nx.name}`],['again','Shoot again'],['back','Back to stages']]):acts([['again','Shoot again'],nx&&['next',`Next: ${nx.name}`],['back','Back to stages']])}`,cbCareer?'cbnext':m&&nx?'next':'again');
 drawMini($('plot'),g);on('again',()=>{begin(st,st.opt);shut()});on('next',()=>brief(nx));on('back',menu);on('cbnext',()=>passDays(2,m?`${['','Bronze','Silver','Gold'][m]} on the mountain.`:'The mountain won this time.'));
}

/* ---------- The saved career, read last, once everything it leans on exists ----------
   A career that's about to be replaced, or that can't be read, is set aside first so it can be brought back. */
const ASIDE='innerten.career.earlier';
const stored=k=>{try{return localStorage.getItem(k)}catch{return null}};
const readAside=()=>{try{const L=JSON.parse(stored(ASIDE));return Array.isArray(L)?L.filter(x=>typeof x==='string'):[]}catch{return []}};
const peek=raw=>{try{const o=JSON.parse(raw);return o&&typeof o.name==='string'?o:null}catch{return null}};
const sameAs=(a,b)=>a===b||!!(peek(a)&&peek(b)&&seedOf(peek(a))===seedOf(peek(b))&&peek(a).name===peek(b).name);
function setAside(){const raw=stored(SAVE);if(!raw||peek(raw)?.kid!=null)return; // a back-yard try isn't worth a slot
 try{localStorage.setItem(ASIDE,JSON.stringify([raw,...readAside().filter(x=>!sameAs(x,raw))].slice(0,3)))}catch{}}
function loadCareer(){const raw=stored(SAVE);if(!raw)return;
 try{C=tidy(JSON.parse(raw))}catch(e){console.error(e)}
 if(!C)return setAside();
 // a career from before 2.0 retires to Legacy and frees the slot, but only once its copy is safely kept
 if(oldCareer(C)){if(legacyKeep(C,raw)){try{localStorage.removeItem(SAVE)}catch{}C=null}}
 else if(C.legend)C.legend=false} // only tried the back yard: that one carries on as a new career
loadCareer();

/* ---------- Boot ---------- */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({at:scr==='hub'||scr==='play'&&C&&C.kid==null&&(stage?.venue||stage?.career||cbCareer)?'hub':scr==='make'&&C?.kid!=null||scr==='play'&&stage?.venue?'kid':scr==='menu'||scr==='play'?'menu':'title',cbCareer,freeD,freeW,draft}));
function boot(d){d=d||{};setSound(sound);if(d.freeD)freeD=d.freeD;if(d.freeW)freeW=d.freeW;if(d.draft)draft=d.draft;
 if(d.at==='hub'&&C&&C.kid==null)hub();else if(d.at==='kid'&&C&&C.kid!=null)kidHub();else if(d.at==='menu'){cbCareer=!!d.cbCareer&&!!C&&C.kid==null;menu()}else title();
 requestAnimationFrame(loop)}
hot?.ready?hot.ready(boot):boot(hot?.data);
document.fonts?.ready.then(()=>{if(run)drawMini()});
