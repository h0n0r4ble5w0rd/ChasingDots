// The career: childhood tryout, 100-day season, kit, matches, finals. Cold bore lives here as a mini game.
/* ---------- What a shooter is made of ---------- */
const STAT={b:'Breathing',c:'Control',s:'Stress management',e:'Efficiency'};
const STATNOTE={b:'longer steady breath',c:'smaller sway, cleaner trigger',s:'slower heart in big moments',e:'settles faster, tires slower'};
// Six stages. The save keeps the money level (tier 0 to 3) and a step within it, so older careers keep their place
const LADDER=[
 {name:'Independent',mood:'morning',pay:10,coach:1,place:'place',need:0,what:'Tour matches, training days, the shop and your own kit.',ev:{
  3:{name:'Village hall open',n:8,field:12,avg:8.5,fee:10,prize:[60,35,20],press:.35,venue:'hall'},
  6:{name:'County league',n:8,field:14,avg:8.75,fee:15,prize:[90,55,30],press:.45,venue:'hall'},
  9:{name:'Harvest cup',n:8,field:16,avg:8.95,fee:25,prize:[150,90,50],press:.5,venue:'club'},
  12:{name:'County selection',n:8,field:18,avg:9.08,fee:35,prize:[240,140,80],press:.6,venue:'club',up:3}},
  goal:'Top 3 at the county selection earns a county place.'},
 {name:'County shooter',mood:'morning',pay:20,coach:1.1,place:'county place',need:0,what:'Sponsors, rivals and your first elimination finals.',ev:{
  3:{name:'Market town open',n:8,field:14,avg:9.02,fee:15,prize:[120,75,45],press:.4,venue:'hall'},
  6:{name:'County championship',n:8,field:16,avg:9.15,fee:20,prize:[180,110,65],press:.5,venue:'club'},
  9:{name:'County cup',n:8,field:18,avg:9.25,fee:30,prize:[260,160,90],press:.55,venue:'club',final:1},
  12:{name:'Regional qualifier',n:8,field:20,avg:9.35,fee:40,prize:[360,220,130],press:.65,venue:'club',final:1,up:3}},
  goal:'Top 3 at the regional qualifier earns a club place.'},
 {name:'Club shooter',mood:'noon',pay:40,coach:1.2,place:'club place',need:40,what:'A club and a squad, the team championship, moving house and titles.',ev:{
  3:{name:'Club shield',n:8,field:16,avg:9.4,fee:20,prize:[180,110,60],press:.45,venue:'club'},
  6:{name:'Lakeside cup',n:8,field:18,avg:9.5,fee:30,prize:[260,150,90],press:.55,venue:'club',final:1},
  9:{name:'Regional championship',n:8,field:20,avg:9.6,fee:40,prize:[380,220,130],press:.62,venue:'club',final:1},
  12:{name:'National qualifier',n:8,field:24,avg:9.7,fee:50,prize:[520,320,200],press:.72,venue:'arena',final:1,up:3}},
  goal:'Top 3 at the national qualifier earns a squad place.'},
 {name:'National squad',mood:'evening',pay:120,coach:1.4,place:'squad place',need:85,what:'Squad coaching, free entries and finals in the big arenas.',ev:{
  3:{name:'Winter grand prix',n:8,field:24,avg:9.85,fee:0,prize:[600,360,220],press:.6,venue:'arena',final:1},
  6:{name:'Nations match',n:8,field:24,avg:9.93,fee:0,prize:[800,480,300],press:.7,venue:'arena',final:1},
  9:{name:'Continental open',n:8,field:28,avg:10,fee:0,prize:[1100,650,400],press:.75,venue:'arena',final:1},
  12:{name:'National championship',n:8,field:28,avg:10.05,fee:0,prize:[1500,900,550],press:.82,venue:'arena',final:1,up:3}},
  goal:'Top 3 at the national championship earns a place on the continental circuit.'},
 {name:'Continental circuit',mood:'evening',pay:180,coach:1.5,place:'continental place',need:108,what:'Meets abroad, stronger fields and the last step before the world.',ev:{
  3:{name:'Continental cup, spring',n:8,field:28,avg:10,fee:0,prize:[1400,850,500],press:.72,venue:'arena',final:1},
  6:{name:'Continental cup, summer',n:8,field:30,avg:10.03,fee:0,prize:[1600,1000,600],press:.76,venue:'arena',final:1},
  9:{name:'Continental grand final',n:8,field:30,avg:10.06,fee:0,prize:[1900,1150,700],press:.8,venue:'world',final:1},
  12:{name:'Continental championship',n:8,field:32,avg:10.09,fee:0,prize:[2800,1700,950],press:.86,venue:'world',final:1,up:3}},
  goal:'Top 3 at the continental championship puts you on the world circuit.'},
 {name:'World circuit',mood:'glow',pay:260,coach:1.6,place:'place on the world circuit',need:132,what:'The world circuit and the world championship.',ev:{
  3:{name:'World circuit, first leg',n:8,field:32,avg:10.05,fee:0,prize:[2000,1200,700],press:.8,venue:'world',final:1},
  6:{name:'World circuit, second leg',n:8,field:32,avg:10.07,fee:0,prize:[2000,1200,700],press:.82,venue:'world',final:1},
  9:{name:'World circuit, last leg',n:8,field:32,avg:10.1,fee:0,prize:[2400,1400,800],press:.86,venue:'world',final:1},
  12:{name:'World championship',n:8,field:36,avg:10.13,fee:0,prize:[5000,3000,1800],press:1,venue:'world',final:1,top:1}},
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
 {id:'odile',name:'Odile Marsh',role:'School team coach',need:30,pay:20,all:1.18,spec:'c',best:1.4,face:[3,0,3,1],perks:['notes'],perk:'Match notes: each match also lifts your weakest proficiency'},
 {id:'benno',name:'Benno Krail',role:'Club head coach',need:42,pay:40,all:1.28,spec:'e',best:1.5,face:[0,2,1,2],perks:['zero'],perk:'Checks your zero: your rifle never arrives knocked off'},
 {id:'sunniva',name:'Sunniva Holt',role:'Sports psychologist',need:48,pay:55,all:1.25,spec:'s',best:1.7,face:[0,3,4,1],perks:['calm'],perk:'Match routine: 22% less nerves'},
 {id:'imre',name:'Imre Vass',role:'Former national coach',need:60,pay:95,all:1.45,spec:'c',best:1.7,face:[2,4,5,0],perks:['call','extra'],perk:'Calls exact clicks from behind you, and wins you one more sighter'},
 {id:'lin',name:'Lin Seo',role:'World circuit coach',need:74,pay:180,all:1.65,spec:'s',best:1.9,face:[1,0,0,1],perks:['zero','calm','call','extra'],perk:'The full team: checks zero, calms nerves, calls clicks, extra sighter'}];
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
/* Private leagues: each round takes two of your free days. purse and round are shares of the tier's second tour prize */
const LEAGUES=[
 {id:'hay',name:'Hayloft league',rounds:3,n:8,sight:1,secs:18,avg:-.15,press:.2,fee:.2,purse:[1,.6,.3],round:.15,rule:'One sighter, relaxed company'},
 {id:'quick',name:'Quickfire league',rounds:4,n:8,sight:3,secs:12,avg:-.05,press:.35,fee:.35,purse:[1.7,1,.5],round:.2,rule:'A third less time for every shot'},
 {id:'lamp',name:'Lamplight invitational',rounds:5,n:8,sight:3,secs:18,avg:.12,press:.5,fee:.6,purse:[3.2,1.9,1.1],round:.3,rule:'Stronger shooters, biggest purse',inv:1}];
const PTS=[10,8,6,5,4,3,2,1],SAVE='innerten.career';
let C=null;
/* ---------- One session only teaches so much. Each day spent can add at most PERDAY to any one number;
 gains well under that count in full, bigger ones shrink as they close on it. A drill played poorly, or left
 to routine, has a lower limit, so playing it well still pays when everything else is maxed.
 There is no limit on a season ---------- */
const PERDAY=1.5,KNEE=.6,MARKED=['stats','skill','adv','soc'];
function sessionCap(days,m=1){return PERDAY*days*(C&&C.off?1.5:1)*(.6+.4*m)} // a year off has time for longer days
const taper=(g,cap)=>g<=cap*KNEE?g:cap-cap*(1-KNEE)*Math.exp(-(g-cap*KNEE)/(cap*(1-KNEE)));
const numbersNow=()=>Object.fromEntries(MARKED.map(g=>[g,{...C[g]}]));
function limitSession(before,days,m=1){const cap=sessionCap(days,m);
 for(const g of MARKED)for(const k in C[g]){const d=C[g][k]-before[g][k];if(d>0)C[g][k]=before[g][k]+taper(d,cap*traitTrain(k))}} // a trait raises or lowers the limit too
// where every number stood as the season began, for the Stats page
const freshMark=q=>({season:q.season,off:q.off?1:0,stats:{...q.stats},skill:{...q.skill},adv:{...q.adv},soc:{...q.soc}});
function markSeason(){if(!C||C.kid!=null||!C.stats)return;const m=C.mark;if(!m||m.season!==C.season||m.off!==(C.off?1:0))C.mark=freshMark(C)}
function gained(g,k){markSeason();return C.mark&&C.kid==null?Math.max(0,C[g][k]-(C.mark[g][k]??C[g][k])):0}
function markOf(o,out){const m=o.mark;if(!m||m.season!==out.season||m.off!==(out.off?1:0))return freshMark(out);
 const base=freshMark(out);for(const g of MARKED)for(const k in base[g])base[g][k]=num(m[g]?.[k],0,MAXSTAT,base[g][k]);return base}
const saveC=()=>{markSeason();try{C&&localStorage.setItem(SAVE,JSON.stringify(C))}catch{}}; // never erases: with nothing loaded there's nothing to write
const num=(v,a,b,d=a)=>Number.isFinite(+v)&&v!==null?clamp(+v,a,b):d;
function lifeOf(o){const log=Array.isArray(o.log)?o.log:[],l=o.life||{};
 const recent=Object.fromEntries(Object.keys(CLASSES).map(id=>[id,(Array.isArray(l.recent?.[id])?l.recent[id]:log.filter(q=>q&&!q.auto&&(q.cls||'ar10')===id).map(q=>q.a)).map(Number).filter(v=>v>0).slice(-FORM_N)]));
 const mid=R=>R.length>=FORM_MIN?R.reduce((a,v)=>a+v,0)/R.length:0,top=Object.fromEntries(Object.keys(CLASSES).map(id=>[id,num(l.top?.[id],0,2000,mid(recent[id]))]));
 const tally=Object.fromEntries(Object.keys(CLASSES).map(id=>{const t=l.tally?.[id];
  if(t)return [id,{n:num(t.n,0,1e6,0),a:num(t.a,0,1e9,0),q:num(t.q,0,1e12,0),s:num(t.s,0,1e8,0),x:num(t.x,0,1e8,0),k:num(t.k,0,1e8,0),h:num(t.h,0,1e8,0)}];
  const V=log.filter(q=>q&&!q.auto&&(q.cls||'ar10')===id).map(q=>+q.a).filter(v=>v>0); // older saves only have their match log to go on
  return [id,{n:V.length,a:V.reduce((s,v)=>s+v,0),q:V.reduce((s,v)=>s+v*v,0),s:0,x:0,k:0,h:0}]}));
 return {recent,top,tally,matches:num(l.matches,0,1e6,log.length),prize:num(l.prize,0,1e9,0),fees:num(l.fees,0,1e9,0),best:Object.fromEntries(Object.keys(CLASSES).map(id=>{const V=[l.best?.[id],...log.filter(q=>q&&!q.auto&&(q.cls||'ar10')===id).map(q=>q.a)].map(Number).filter(v=>v>0);return [id,V.length?(id==='bia'?Math.min:Math.max)(...V):0]}))}}
// a season saved before there were optional dates gets the ones still ahead that fit around what's booked
function withFixtures(cal,day,done,season,seed){if(cal.some(optional))return cal;
 const clear=f=>{const [a,b]=spanFix(f);return f.d>day&&cal.every(e=>{const [x,y]=roomOf(e);return b<x||a>y})};
 return [...cal,...fixtures(season,seed).filter(clear).filter(f=>!(f.d in done))].sort(byDay)}
// the calendar, checked, or built from a save made when the season ran week by week
function timeOf(o,leagues,nm){
 const season=Math.round(num(o.season,1,99)),seed=nm?.s>>>0;
 const int=(v,a,b)=>Math.round(num(v,a,b)),done=Object.fromEntries(Object.entries(o.done||{}).slice(0,100).map(([d,p])=>[int(d,1,200),int(p,0,99)]));
 const fits=(list)=>new Set(leagues.map(q=>q.id)).size===leagues.length&&leagues.every((q,i)=>LEAGUES.find(d=>d.id===q.id)?.rounds===list.filter(k=>k===-i-1).length)&&list.every(k=>TOURDAY[k]||FIX[k]||k>20&&k<25||k<0&&-k<=leagues.length);
 if(o.off){const week=int(o.off.week??0,0,12),day=Array.isArray(o.cal)?int(o.day,1,SEASON+1):Math.round((Math.max(1,week)-1)/12*SEASON)+1;return {day,cal:[],done:{},leagues:[]}}
 if(Array.isArray(o.cal)){const cal=o.cal.slice(0,80).map(e=>({d:int(e?.d,1,200),k:int(e?.k,-3,99)})).sort(byDay),list=cal.map(e=>e.k);
  if(fits(list)&&list.filter(k=>TOURDAY[k]).sort((a,b)=>a-b).join()==='3,6,9,12')return {cal:withFixtures(cal,int(o.day,1,200),done,season,seed),done,day:int(o.day,1,200),leagues}}
 else{const plan=(Array.isArray(o.plan)?o.plan:[]).slice(0,30).map(x=>int(x,-3,23)),list=plan.filter(Boolean);
  if(list.filter(k=>TOURDAY[k]).join()==='3,6,9,12'&&fits(list)){const t=calFromWeeks(plan,int(o.week,1,plan.length),done,season,seed);return {...t,cal:withFixtures(t.cal,t.day,t.done,season,seed),leagues}}}
 return {cal:baseCal(season,seed),done:{},day:1,leagues:[]}}
function tidy(o){ // a save may come from a pasted code, so rebuild it field by field
 if(!o||typeof o!=='object'||typeof o.name!=='string')return null;
 const nm=namesOf(o);o=migrateClubs(o,OLDNAMES);const people=peopleOf(o);const k=o.look||{},s=o.stats||{},g=o.gear||{},int=(v,a,b)=>Math.round(num(v,a,b));
 let leagues=(Array.isArray(o.leagues)?o.leagues:[]).slice(0,3).map(q=>{const seven=(L,a,b,f)=>Array.from({length:7},(_,i)=>f(L?.[i],a,b));return {id:String(q?.id),who:seven(q?.who,0,NAMES.length-1,int),av:seven(q?.av,6,10.6,num),pts:seven(q?.pts,0,99,int),me:int(q?.me,0,99)}});
 const time=timeOf(o,leagues,nm);leagues=time.leagues;
 const out={v:1,legend:o.legend!==false,heard:(Array.isArray(o.heard)?o.heard:[]).slice(-30).map(x=>String(x).slice(0,8)),nm,cid:cidOf(o,nm),...mindOf(o),...juniorOf(o),...extrasOf(o),...people,...worldOf(o),...skillsOf(o),...awayOf(o),...autoOf(o),...yearOf(o),name:o.name.slice(0,18),look:lookOf(k),
  kid:o.kid==null?null:int(o.kid,0,4),marks:(Array.isArray(o.marks)?o.marks:[]).slice(0,4).map(x=>num(x,0,1)),
  age:int(o.age,16,99),season:int(o.season,1,99),week:weekOf(time.day),day:time.day,cal:time.cal,done:time.done,intensity:int(o.intensity??1,0,2),leagues,reg:o.reg==null?null:int(o.reg,0,4),sub:int(o.sub,0,3),coach:COACHES.some(q=>q.id===o.coach)&&!(Array.isArray(o.staff)&&o.staff.includes(o.coach))?o.coach:null,staff:COACHES.map(q=>q.id).filter(id=>Array.isArray(o.staff)&&o.staff.includes(id)),life:lifeOf(o),inv:!!o.inv,titles:int(o.titles,0,999),tier:int(o.tier,0,3),step:o.step&&(o.tier|0)%2===0?1:0,money:int(o.money,0,1e12),fresh:int(o.fresh,0,100),
  stats:Object.fromEntries(Object.keys(STAT).map(i=>[i,num(s[i],1,MAXSTAT,20)])),gear:Object.fromEntries(KIT.map(q=>[q.id,int(g[q.id],0,q.ups.length)])),
  cb:Object.fromEntries(STAGES.map(q=>[q.id,int(o.cb?.[q.id],0,3)])),
  cg:1,mp:mpOf(o),paid:String(o.paid||'').slice(0,20),team:validClub(o.team,o)?o.team:null,bond:int(o.bond,0,12),chem:int(o.chem,0,100,40),
  cls:o.cls in CLASSES?o.cls:'ar10',wins:Object.fromEntries(Object.keys(CLASSES).map(id=>[id,o.wins?int(o.wins[id],0,9999):(Array.isArray(o.log)?o.log:[]).filter(q=>q&&q.p===1&&!q.auto&&(q.cls||'ar10')===id).length])),
  disc:{d50:int(o.disc?.d50,0,3),d300:int(o.disc?.d300,0,3),p3:int(o.disc?.p3,0,3)}, // medals from the old side events, kept in the save
  crowns:Object.fromEntries(Object.keys(CLASSES).map(id=>[id,o.crowns?!!o.crowns[id]:(Array.isArray(o.log)?o.log:[]).some(q=>q&&q.e==='World championship'&&q.p===1&&(q.cls||'ar10')===id)])),hard:!!(o.hard&&o.crowns?.[o.cls]),extreme:!!(o.extreme&&o.hard&&o.crowns?.[o.cls]&&(o.hwins?.[o.cls]|0)>=EXWINS),
  hwins:Object.fromEntries(Object.keys(CLASSES).map(id=>[id,int(o.hwins?.[id],0,9999)])),xwins:Object.fromEntries(Object.keys(CLASSES).map(id=>[id,int(o.xwins?.[id],0,9999)])),picked:o.picked==null?(o.week>1||o.day>1?int(o.season,1,99):0):int(o.picked,0,99),
  adv:{hold:num(o.adv?.hold,0,MAXSTAT,0),position:num(o.adv?.position,0,MAXSTAT,0),ski:num(o.adv?.ski,0,MAXSTAT,0)},seen:{mfocus:!!o.seen?.mfocus,mrelease:!!o.seen?.mrelease,mmatch:!!o.seen?.mmatch,plan:!!o.seen?.plan,d50:!!o.seen?.d50,d300:!!o.seen?.d300,p3:!!o.seen?.p3,bia:!!o.seen?.bia,rt:!!o.seen?.rt,ft:!!o.seen?.ft,auto:!!o.seen?.auto,sc1:!!o.seen?.sc1,sc2:!!o.seen?.sc2,sc3:!!o.seen?.sc3},
  teamQ:int(o.teamQ??o.teamRound,0,4),teamOut:!!o.teamOut,teamTitles:{postal:int(o.teamTitles?.postal,0,999),regional:int(o.teamTitles?.regional,0,999),national:int(o.teamTitles?.national,0,999),continental:int(o.teamTitles?.continental,0,999)},
  tour:Object.fromEntries(Object.entries(o.tour||{}).filter(([k])=>k==='me'||NAMES[k]).map(([k,v])=>[k,int(v,0,999)])),
  cpts:Object.fromEntries(Object.entries(o.cpts||{}).slice(0,24).map(([k,v])=>[String(k).slice(0,40),int(v,0,999)])),
  prep:o.prep?1:0,champs:(Array.isArray(o.champs)?o.champs:[]).slice(0,4).map(r=>({t:int(r.t,0,3),c:r.c in CLASSES?r.c:'ar10',L:(Array.isArray(r.L)?r.L:[]).slice(0,12).map(q=>[String(q?.[0]).slice(0,40),num(q?.[1],0,99999,0),q?.[2]?1:0])})),
  offer:o.offer&&validClub(o.offer.id,o)&&o.offer.id!=='mp'?{id:o.offer.id,bonus:int(o.offer.bonus,0,5000),left:int(o.offer.left,1,5)}:null,
  ...sponsorsOf(o),vouchers:int(o.vouchers,0,30),brk:!!o.brk,rested:int(o.rested,0,99),
  hist:(Array.isArray(o.hist)?o.hist:[]).slice(-12).map(h=>({s:int(h.s,1,99),tour:int(h.tour,0,99),club:int(h.club,0,99)})),
  tourTitles:int(o.tourTitles,0,999),clubTitles:int(o.clubTitles,0,999),lastEvent:String(o.lastEvent||'').slice(0,12),bump:o.bump?1:0,hype:o.hype?1:0,
  club:String(o.club||'').slice(0,40),squad:(Array.isArray(o.squad)?o.squad:[]).slice(0,5).map(mateOf),
  medals:[0,1,2].map(i=>int(o.medals?.[i],0,999)),high:num(o.high,0,10.9),up:!!o.up,miss:int(o.miss??0,0,9),champ:int(o.champ,0,99),rival:int(o.rival,0,NAMES.length-1),
  log:(Array.isArray(o.log)?o.log:[]).slice(-60).map(q=>({s:int(q.s,1,99),e:String(q.e).slice(0,40),p:int(q.p,0,99),a:num(q.a,0,2000,0),auto:q.auto?1:0,cls:q.cls in CLASSES?q.cls:({'50 m rifle':'r50','300 m rifle':'r300','Three positions':'p3'}[q.e]||'ar10'),tp:int(q.tp,0,99,0)})),news:String(o.news||'').slice(0,200)};
 if(!o.nm&&o.kid==null&&o.season!=null)renameOld(out);
 out.mark=markOf(o,out);
 return out}

/* Proficiency and kit become feel here */
function feel(q=C){const g=q.gear,G=k=>gearFx(k,g),wx=worth(q),raw=k=>clamp((q.stats[k]+G(k))*traitEdge(k,q),0,statCap(q))*wx,u=k=>clamp(raw(k)/100,0,1),b=u('b'),c=u('c'),s=u('s'),e=u('e'),gw=G('sway');
 const oc=overLess(raw('c')),oe=raw('e'),sy=k=>synFx(k,q);
 const f=tuned({...F0,breath:lerp(.8,.4,b)*G('breath')*overLess(raw('b')),window:lerp(2.8,7,b)*G('window')*overMore(raw('b'))*(1+sy('window')),cycle:lerp(3.9,4.8,b),wobble:lerp(.5,.17,c)*gw*oc*sy('sway'),held:lerp(.5,.05,Math.pow(c,.72))*gw*oc*sy('sway'),flinch:lerp(.16,.008,Math.pow(c,.8))*G('flinch')*oc,
  spread:Math.hypot(G('rsp'),G('psp'))*G('spread'),nerve:lerp(1.1,.2,s)*overLess(raw('s'))*G('nerve')*(staffOf(q).some(x=>x.perks.includes('calm'))?.78:1)*(q.team?1-.2*(q.chem-50)/50:1)*sy('nerve'),pulse:.05*G('pulse'),
  drain:lerp(3,1,e)*G('drain')*overLess(oe)*sy('drain'),recover:lerp(4,7,e)*G('recover')*overMore(oe),calm:2.5*G('calm')*sy('calm'),settle:lerp(1.4,.45,e)*G('settle')*overLess(oe)*sy('settle'),wind:G('wind'),squeeze:[.38*G('squeeze'),.62*G('squeeze')],bolt:1.3},q);return skilled(f,q)}
const coldFeel=()=>{const f=feel(),u=k=>clamp(effStat(k)/100,0,1),ob=effStat('b'),oc=overLess(effStat('c'));return {...F0,breath:lerp(1.05,.65,u('b'))*overLess(ob),window:lerp(3.4,7.5,u('b'))*overMore(ob),wobble:lerp(.27,.12,u('c'))*oc,held:lerp(.13,.025,u('c'))*oc,nerve:f.nerve,pulse:.03,settle:f.settle*.6}};
const F_KID={...F0,breath:1,wobble:.34,held:.13,window:3.4,flinch:.04,spread:.05,settle:.6,nerve:.9,pulse:.05};

/* ---------- The four exercises. Kids do them with airsoft, adults at 10 m ---------- */
const Y={venue:'garden',sights:'open',d:8},A10={venue:'club',sights:'peep',air:1,d:10,rs:.0025,click:.05,field:4.6,span:[3.2,3.2]};
const mean=(L,f)=>L.length?L.reduce((a,s)=>a+f(s),0)/L.length:0;
const DRILL={
 b:{kid:{...Y,name:'Breathing',plate:1,rs:.00176,n:5},pro:{...A10,name:'Breathing drill',n:5},
  kidText:'Five shots at a paper plate on the fence. Watch how the sights sink when you breathe in. Wait until all the air is out, hold there, and squeeze.',
  proText:'Five shots. Half your mark is the score, half is how close to the bottom of the breath each one breaks.',
  mark:(r,kid)=>.5*clamp((mean(r.shots,s=>s.score)-(kid?6.5:8))/(kid?4:2.5),0,1)+.5*mean(r.shots,s=>s.held?(1-clamp(s.b/.6,0,1))*(s.over<0?1:.4):0)*(r.shots.length/5),
  say:['You fired while your chest was still moving. It gets easier.','You found the pause most of the time.','You waited for the bottom of every breath.']},
 c:{kid:{...Y,name:'Control',track:'balloon',time:14,drift:1.5,reach:1.25,n:1,span:[4.4,3.6]},pro:{...A10,air:0,name:'Control drill',track:'dot',time:14,drift:.8,reach:1.15,n:1},
  kidText:'No shooting this time. A balloon is tugging on its string. Keep your front sight on it for 14 seconds. The yellow bar fills while you stay on.',
  proText:'No shots. Keep the ring centered on the drifting dot for 14 seconds.',
  mark:r=>clamp(r.on/.9,0,1),
  say:['The balloon got away from you a lot.','You stayed with it for a good part.','You sat on that balloon like it was painted there.']},
 s:{kid:{...Y,name:'Stress management',tins:'tin',order:1,n:5,per:[8,6.5,5.5,4.8,4.2],at:[[-4.4,0],[2.2,0],[-2.2,0],[4.4,0],[0,0]],span:[6.4,4]},pro:{...A10,name:'Stress drill',n:5,per:[15,13,11.5,10.5,9.5]},press:1,
  kidText:'Your cousins are watching and counting down out loud. One BB for each can, in the order they light up, and every countdown is shorter.',
  proText:'Five shots with the volume up. Each one has a shorter clock than the last.',
  mark:(r,kid)=>kid?.7*mean(r.plates,q=>q.down?1:0)+.3*Math.min(1,r.shots.reduce((a,s)=>a+(s.score?s.spare/4:0),0)/5):clamp((mean(r.shots,s=>s.score)-6.5)/3.7,0,1),
  say:['The countdown got into your head. It does that to everyone.','You rushed a couple, but you kept your nerve.','They were yelling and you didn’t blink.']},
 e:{kid:{...Y,name:'Efficiency',tins:'tin',n:9,time:30,at:[[-5,0],[-3,0],[-1,0],[1,0],[3,0],[5,0]],span:[6.4,4]},pro:{...A10,air:0,field:7,name:'Efficiency drill',tins:'disc',n:7,time:28,at:[[-4.4,0],[-2.2,0],[0,0],[2.2,0],[4.4,0]],span:[6,4]},
  kidText:'Six cans, nine BBs, 30 seconds. Knock them all down with as few BBs and as little time as you can.',
  proText:'Five falling targets, seven pellets, 28 seconds. Spare pellets and spare time both count.',
  mark:r=>{const n=r.plates.length,d=r.plates.filter(q=>q.down).length,all=d===n;return .55*d/n+(all?.2*Math.min(1,(stage.n-r.shots.length)/(stage.n-n))+.25*clamp(r.clock/18,0,1):0)},
  say:['A lot of BBs for not many cans.','Most of them down, without much waste.','Quick, tidy, and you still had BBs in your pocket.']}};
const ORDER=['b','c','s','e'],grade=m=>m<.45?0:m<.78?1:2;
const bars=(st,gain)=>`<div class="stats">${ORDER.map(k=>`<div data-k="${k}"><b>${ic(k)}${STAT[k]}</b><i>${Math.round(st[k])}${gain?.[k]>.05?` <em>+${gain[k].toFixed(1)}</em>`:''}</i><span><u style="width:${clamp(st[k],0,100)}%"></u></span><small>${STATNOTE[k]}</small></div>`).join('')}</div>`;

/* ---------- Title ---------- */
/* 2.0 goes live at midnight Pacific time going into January 1 */
const RELEASE=Date.UTC(2027,0,1,8);
// the head start the next career gets for this one: half for hours played (full at 12), half for Overall (full at 200)
function headStartNow(secs,overall){const p=(Math.min(1,secs/43200)+Math.min(1,overall/200))/2;return {stats:2+Math.floor(3*p+1e-9),money:200+50*Math.floor(20*p+1e-9)}}
function releaseIn(){const h=(RELEASE-Date.now())/36e5;return h<=0?'Arriving now':h<1?'In under an hour':h<36?`In ${plural(Math.ceil(h),'hour')}`:`In ${plural(Math.ceil(h/24),'day')}`}
function soonDlg(){
 const mine=!!C&&C.kid==null&&!lockedOut(),secs=mine?C.secs||0:0,overall=mine?Math.floor(rating()):0,gift=headStartNow(secs,overall);
 const here=new Date(RELEASE).toLocaleString(undefined,{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
 openDlg(`<h2 id="dt">2.0 is coming</h2><p>It goes live at midnight Pacific time, as December 31 ends. Where you are, that’s ${esc(here)}.</p>
  <h3>What happens to your career</h3><p>Careers started before then <b>retire as Legends</b>. Yours is kept for good on a Legacy page, with your results and your place on the leaderboard, and the slot is freed.</p>
  <h3>Your head start</h3><p>Your next shooter gets one for what this career has done: at least <b>+2 to every proficiency and $200</b>, and up to <b>+5 and $1,200</b> with 12 hours played and an Overall of 200 or more. It arrives <b>when your new shooter finishes the junior years</b>.</p>
  ${mine?`<p class="said">As things stand: ${playTime(Math.floor(secs/60))} played and Overall ${overall} earns <b>+${gift.stats} and $${gift.money.toLocaleString('en-US')}</b>.</p>`:''}
  <p>Hours and Overall both count, so keep playing until then. If you have more than one career, the best one counts.</p>
  <h3>What’s coming</h3><ul><li>Twelve disciplines in four paths</li><li>Longer matches that follow real shooting</li><li>Postal multiplayer with ratings and a monthly World Champion</li><li>A career map, injuries and deeper teams</li></ul>
  ${acts([['no','Got it']])}`,'no');
 $('no').dataset.esc=1;on('no',title)}
function title(){
 shut();stage=null;run=null;
 const away=lockedOut(); // a career that needs its own account signed in isn't shown
 mood=!away&&C&&C.kid==null?tier().mood:'morning';go('title');
 const on=!away&&C&&C.kid==null,med=Object.values(best).filter(b=>b&&b.m).length;
 $('tfig').innerHTML=on?figure(C.look,shown()):figure({skin:2,hair:0,top:0,cut:1},{rifle:3,sights:3,butt:2,jacket:2,trousers:2,boots:2,glove:2});
 const where=C&&!away?C.jr?`junior, age ${C.age}`:on?`age ${C.age}, ${tier().name.toLowerCase()}`:'age 10, in the back yard':'';
 $('tband').innerHTML=`<button id="soon" data-a="soon"><b>Version 2.0 arrives January 1</b><span>${releaseIn()}: ${C?'what it means for your career':'see what’s new'}</span></button>`
  +`<button class="lead" data-a="cont"><b>Start Chasing</b><span>${away?(cloudKeep.user?`Continue as ${esc(cloudKeep.user)}`:'Sign in to keep playing'):C?`${esc(C.name)}${legendTag()}, ${where}. ${playTime(Math.floor((C.secs||0)/60))} played`:'Create your shooter and begin'}</span></button>`
  +`<button data-a="cold"><b>Test it out</b><span>Try the shooting on a mountain range${med?`, ${plural(med,'medal')} so far`:''}</span></button>`
  +`<div class="tmore"><button data-a="how">How to play</button>${liveSet()?'<button data-a="acct">Account</button>':''}${C&&!away&&(cloudKeep.user||!liveSet())?'<button data-a="new">New career</button>':''}</div>`
  +(liveSet()?`<p id="acctline">${!C&&stored(SAVE)?'Your saved career couldn’t be read. It’s kept under Account':esc(cloudLine())}</p>`:'');
 patchLabel();chase();layout();
}
// straight into the game: your career if there is one, a new shooter if not
function enterGame(){if(!C)make();else if(C.kid==null)hub();else kidHub()}
$('tver').onclick=()=>{audio();notesDlg();patchLabel()};
$('tband').onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(!a)return;audio();if(a==='cont')startChasing();if(a==='cold'){cbCareer=false;menu()}if(a==='how')howToPlay();if(a==='soon')soonDlg();if(a==='acct')cloudDlg();
 if(a==='new'){if(C||stored(SAVE)){openDlg(`<h2 id="dt">Start over?</h2><p>${C?esc(C.name)+'’s':'Your saved'} career will be replaced as soon as the new shooter picks up the airsoft rifle. A copy stays on this device, under Account.</p>${acts([['yes','Start a new career'],['no','Keep this one']])}`,'no');on('yes',make);on('no',title)}else make()}};
// careers this device has kept: ones that were replaced, and one that couldn't be read
function onDevice(){
 const now=C?JSON.stringify(C):'',L=readAside().map((raw,i)=>[peek(raw),i,raw]).filter(([o,,raw])=>o&&!(now&&sameAs(raw,now)));
 return (!C&&stored(SAVE)?`<label for="cbad">Your saved career couldn’t be read. It’s kept here: copy this and send it to the game’s owner</label><textarea id="cbad" readonly rows="3">${btoa(unescape(encodeURIComponent(stored(SAVE))))}</textarea>`:'')
  +(L.length?`<p>Careers replaced on this device</p><div class="acts">${L.map(([o,i])=>`<button class="alt" type="button" data-back="${i}">Bring back ${esc(String(o.name).slice(0,18))}, season ${o.season|0||1}</button>`).join('')}</div>`:'')}
function bringBack(i){let o=null;try{o=tidy(JSON.parse(readAside()[i]))}catch(e){console.error(e)}
 if(!o){const n=$('cnote')||$('cerr');if(n)n.textContent='That career can’t be read.';return}
 setAside();C=o;saveC();title()}
const bindOnDevice=()=>$('dlg').querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{audio();bringBack(+b.dataset.back)});

/* ---------- Making the kid ---------- */
let draft={...lookDef};
function make(){
 shut();stage=null;run=null;mood='morning';go('make');
 $('make').innerHTML=`<div class="figbox" id="mfig">${figure(draft,{},true)}</div><form class="paper big" id="mform"><h2>Who’s this?</h2><label for="mname">Name</label><input id="mname" maxlength="18" autocomplete="off" value="${esc(draft.name||'')}" placeholder="Robin">${faceSwatches(draft,true)}<div class="acts"><button class="go">Out to the back yard</button><button class="alt" type="button" id="mback">Back</button></div></form>`;
 $('mname').oninput=e=>draft.name=e.target.value;$('mback').onclick=title;
 $('mform').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;draft[b.dataset.k]=+b.dataset.i;$('mfig').innerHTML=figure(draft,{},true);$('mform').querySelectorAll(`[data-k=${b.dataset.k}]`).forEach(x=>x.setAttribute('aria-pressed',x===b))};
 $('mform').onsubmit=e=>{e.preventDefault();audio();const {name,...look}=draft;regionDlg(0,(reg,sub)=>{setAside();C=tidy({name:(name||'').trim()||'Robin',look,reg,sub,kid:0,intro:{},tut:{on:1,six:1},rival:Math.floor(Math.random()*PER),age:16});saveC();kidHub()},shut)};
 layout();
}

/* ---------- Home region ---------- */
function regionDlg(r,done,back){
 openDlg(`<h2 id="dt">Where do you shoot?</h2><p>Home decides who you face on the way up. Tougher places have better shooters, but practice there teaches you more and prizes are bigger.</p><p><button type="button" class="alt" id="rnd">Not sure? Pick for me</button></p><fieldset aria-label="Region">${REGIONS.map((q,i)=>`<button type="button" class="word" id="reg${i}" data-r="${i}" aria-pressed="${i===r}">${q.name}</button>`).join('')}</fieldset><div class="kit">${REGIONS[r].subs.map((q,i)=>`<div><div><b>${q.name}</b><span>${q.where}</span></div><div><b>${LEVEL[q.lv]} field, ${q.lv} of 5</b><span>${q.note}</span></div><button class="go" data-s="${i}" aria-label="Choose ${q.name}">Choose</button></div>`).join('')}</div>${back?'<div class="acts"><button class="alt" id="no" data-esc>Back</button></div>':''}`,'reg'+r,true);
 if(back)on('no',back);
 on('rnd',()=>{audio();const q=Math.floor(Math.random()*REGIONS.length);done(q,Math.floor(Math.random()*REGIONS[q].subs.length))});
 $('dlg').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>regionDlg(+b.dataset.r,done,back));
 $('dlg').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{audio();done(r,+b.dataset.s)})}

/* ---------- Age ten: four exercises in the back yard ---------- */
const START=m=>8+32*m;
function kidHub(){
 shut();stage=null;run=null;mood='morning';go('make');const i=C.kid,k=ORDER[i],prev=ORDER[i-1],fin=i>=4;
 const list=`<ol class="marks">${ORDER.map((q,j)=>`<li class="${j<i?'did':j===i?'now':''}"><b>${STAT[q]}</b><span>${j<i?Math.round(START(C.marks[j])):j===i?'Now':''}</span></li>`).join('')}</ol>`;
 const said=prev?`<p class="said">“${DRILL[prev].say[grade(C.marks[i-1])]}”</p>`:'';
 if(!fin)$('make').innerHTML=`<div class="figbox">${figure(C.look,{},true)}</div><div class="paper big"><h2>${i?STAT[k]:'Age ten'}</h2>${i?said:`<p>Your aunt shot for her county once. This summer she lines up cans on the back fence, checks your safety glasses, and hands you an airsoft rifle. How you do today decides what you’re naturally good at.</p>`}${i?'':`<h3>First, ${STAT[k].toLowerCase()}</h3>`}<p>${DRILL[k].kidText}</p>${list}${keysHelp({nofire:k==='c'})}<div class="acts"><button class="go" id="kgo">Pick up the airsoft rifle</button><button class="alt" id="kback">Menu</button></div></div>`;
 else{const st=Object.fromEntries(ORDER.map((q,j)=>[q,START(C.marks[j])])),top=ORDER.slice().sort((a,b)=>st[b]-st[a]);
  $('make').innerHTML=`<div class="figbox">${figure(C.look,{})}</div><div class="paper big">${said}<h2>Six years later</h2><p>You’re 16. You’ve got a borrowed junior rifle, a hoodie and a tin of pellets, and two junior seasons before anyone calls you a grown-up.</p><p>What stayed with you from the back yard is your ${STAT[top[0]].toLowerCase()}. Your ${STAT[top[3]].toLowerCase()} needs the most work.</p>${bars(st)}<div class="acts"><button class="go" id="kgo">Start your junior years</button><button class="alt" id="kredo">Do the back yard again</button></div></div>`}
 on('kback',title);on('kredo',()=>{C.kid=0;C.marks=[];saveC();kidHub()});
 on('kgo',()=>{if(fin){ORDER.forEach((q,j)=>C.stats[q]=START(C.marks[j]));Object.assign(C,{skill:skillSeed(C.stats),kid:null,mark:null,age:16,season:1,week:1,day:1,cal:baseCal(),done:{},tier:0,step:0,money:120,fresh:100,jr:jrFirst(),story:null,trait:null,news:'Your aunt: “Juniors first. Learn it properly while nobody’s counting.”'});saveC();storyScreen(()=>{C.jr.cr=storyOf().allow||20;saveC();jrHub()});return}
  const st={...DRILL[k].kid,coach:!!C.tut?.on,quit:kidHub,quitText:'Back to your aunt',done:r=>{C.marks[i]=clamp(DRILL[k].mark(r,true),0,1);C.kid=i+1;saveC();kidHub()}};st.opt={F:F_KID,pressure:DRILL[k].press||0};begin(st,st.opt);if(k==='s')say('Your cousins: “Five cans! Go!”',2.4)});
 layout();$('make').scrollTop=0;
 if(C.tut.on&&!C.tut.range)rangeTour();
}

/* ---------- The season ---------- */
const tier=()=>LADDER[stageOf()],ordinal=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const cash=n=>'$'+n.toLocaleString('en-US'),share=x=>Math.max(5,Math.round(tier().ev[6].prize[0]*x/5)*5),defOf=g=>LEAGUES.find(d=>d.id===g.id);
const homeSub=()=>C.reg==null?null:REGIONS[C.reg].subs[C.sub],coachNow=()=>COACHES.find(q=>q.id===C.coach);
const staffOf=(q=C)=>COACHES.filter(x=>x.id===q.coach||q.staff?.includes(x.id)); // coaches kept for good, plus the one on hire
const coachFee=q=>C.staff.includes(q.id)?Math.round(q.pay/2):q.pay,coachPay=()=>staffOf().reduce((a,q)=>a+coachFee(q),0),leadCoach=()=>coachNow()||staffOf().at(-1);
const coachLift=k=>{const r=staffOf().map(q=>(q.spec===k?q.best:q.all)-1).sort((a,b)=>b-a);return r.length?1+r[0]+.25*r.slice(1).reduce((a,v)=>a+v,0):1};
const canSight=()=>C.tier>1||!!leadCoach(); // the squad brings its own staff
const perk=k=>staffOf().some(q=>q.perks.includes(k)),ringNow=()=>Math.min(2,opticNow()),advNow=()=>Math.max(gearFx('advice'),perk('call')?2:0,intelAdvice());
const knocked=()=>perk('zero')?0:[5,2][C.gear.rifle]||0;
const weakest=n=>ORDER.slice().sort((a,b)=>C.stats[a]-C.stats[b]).slice(0,n);
const REACH=[1,.8,.4,0],shift=s=>s?(s.lv-3)*.12*REACH[C.tier]:0; // how much the local field matters at each tier
function evOf(p){ // home first, then around your region, then the other four regions
 const e=tier().ev[p];if(!e||C.reg==null)return e;
 const i=p/3-1,t=C.tier,far=t===3||C.scene>=2?REGIONS[(C.reg+1+i)%5]:null,s=far?far.subs[i]:REGIONS[C.reg].subs[t?(C.sub+i)%4:C.sub];
 return {...e,land:landOf(s),avg:e.avg+shift(s),prize:e.prize.map(x=>Math.round(x*(1+(s.lv-3)*.1*REACH[t])/5)*5),host:far?`${s.name}, ${far.name}`:`${s.name}, ${LEVEL[s.lv].toLowerCase()} field`}}
const sceneEdge=()=>.12*(C.scene||0);
const evAt=x=>{const e=baseEv(x);if(!e)return null;
 if(e.kind==='fix')return {...e,day:x.d,len:e.days,trip:0};
 const out={...e,avg:e.kind==='league'?e.avg:e.avg+sceneEdge(),fee:buyIn(e.fee),prize:e.prize.map(pays),day:x.d};out.len=lenOf(out);out.trip=tripOf(out);return out};
const baseEv=x=>{const p=x.k;
 if(p>30)return fixEv(x);
 if(p>20){const i=p-21,r=TEAMROUNDS[i],h=homeSub(),round=i?0:C.cal.filter(q=>q.k===21&&q.d<=x.d).length;return {kind:'team',stage:i,name:i?r.name:`Local series, round ${round}`,n:10,bouts:2,field:r.field,fee:0,prize:[],press:r.press+C.tier*.05,venue:tier().ev[3].venue,avg:[8.9,9.2,9.6,9.9][C.tier]+(h?(h.lv-3)*.08:0)+i*.1+Math.min(.25,.05*C.teamTitles.national)}} // champions get hunted
 if(!(p<0)){const e=evOf(p);return e&&{...e,kind:'tour',bouts:e.final?4:2}}
 const g=C.leagues[-p-1],d=defOf(g),r=C.cal.filter(q=>q.k===p&&q.d<=x.d).length;
 return {kind:'league',name:`${d.name}, round ${r}`,n:d.n,bouts:2,field:8,fee:0,prize:[share(d.round)],press:d.press+C.tier*.1,venue:tier().ev[3].venue,avg:mean(g.av,v=>v),lg:g,last:r===d.rounds,sight:d.sight,secs:d.secs}};
const standing=g=>[...g.who.map((n,i)=>({n:NAMES[n],v:g.pts[i]})),{n:C.name,v:g.me,me:1}].sort((a,b)=>b.v-a.v||(a.me?-1:b.me?1:0));
const placeIn=g=>standing(g).findIndex(q=>q.me)+1,begun=g=>g.me+g.pts.reduce((a,b)=>a+b,0)>0;
const tableOf=g=>`<h3>${defOf(g).name} table</h3><ul class="log table">${standing(g).map((q,i)=>`<li${q.me?' class="me"':''}><b>${i+1}. ${esc(q.n)}</b><span>${plural(q.v,'point')}</span></li>`).join('')}</ul>`;
function scoreRound(ev,mine,opp){ // mine is null when you skipped or withdrew: no points for you
 const g=ev.lg,L=opp.map((v,i)=>({i,v}));if(mine!=null)L.push({me:1,v:mine});
 L.sort((a,b)=>b.v-a.v||(a.me?-1:b.me?1:0)).forEach((q,j)=>{const n=PTS[j]||0;if(q.me)g.me+=n;else g.pts[q.i]+=n});
 if(!ev.last)return '';
 const d=defOf(g),p=placeIn(g),pay=d.purse[p-1]?pays(share(d.purse[p-1])):0,opens=p<=3&&!C.inv;C.money+=pay;C.life.prize+=pay;if(p<=3)C.inv=true;if(p===1){C.titles++;award('league')}
 return `${p===1?`You won the ${d.name}`:`You finished ${ordinal(p)} in the ${d.name}`}${pay?` and took home ${cash(pay)}`:''}.${opens?' The Lamplight invitational will have you now.':''}`}
// days for a league's rounds, spread over what's left of the season. null if they won't fit
function leagueDays(n){
 const cal=C.cal.filter(e=>!optional(e)),days=[];let from=C.day+2;const span=SEASON-C.day;
 for(let j=0;j<n;j++){const d=findSlot(cal,C.day+(j+.6)*span/n,from,2,1);if(d==null)return null;days.push(d);cal.push({d,k:-9});from=d+3}
 return days}
function join(d){
 const fee=buyIn(share(d.fee)),days=leagueDays(d.rounds);if(C.money<fee||!days||C.leagues.some(g=>g.id===d.id))return;
 const who=pickShooters(homeLand(),7,new Set([NAMES[C.rival]])),avg=tier().ev[6].avg+d.avg+shift(homeSub())+sceneEdge();
 C.money-=fee;C.life.fees+=fee;C.leagues.push({id:d.id,who,av:who.map(()=>clamp(avg+gauss()*.2,6,10.6)),pts:who.map(()=>0),me:0});
 const code=-C.leagues.length;C.cal=[...days.reduce((L,d)=>makeRoom(L,d,2),C.cal),...days.map(x=>({d:x,k:code}))].sort(byDay);saveC()}
function privateHTML(){
 return `<p>Eight shooters, the same faces every round. A round takes two of your days, and one you skip scores nothing. Points go ${PTS.join(', ')}.${canSight()?'':' You get no sighters until you have a coach.'}${payX()>1?` Each round also has a ${cash(buyIn(0))} buy-in.`:''}</p><p>You have ${cash(C.money)}.${C.titles?` You have won ${plural(C.titles,'private league')}.`:''}</p><div class="kit">${LEAGUES.map((d,i)=>{const g=C.leagues.find(q=>q.id===d.id),fee=buyIn(share(d.fee)),lock=d.inv&&!C.inv,full=!g&&!leagueDays(d.rounds),no=lock||full||C.money<fee;
  return `<div><div><b>${d.name}</b><span>${d.rounds} rounds of ${d.n} shots</span></div><div><b>${d.rule}</b><span>${lock?'Finish top 3 in another private league to be invited':full?'Not enough of the season left to fit it in':`Winner takes ${cash(pays(share(d.purse[0])))}, each round pays ${cash(pays(share(d.round)))}`}</span></div>${g?`<b>${begun(g)?ordinal(placeIn(g)):'Joined'}</b>`:`<button class="${no?'alt':'go'}" data-l="${i}" aria-label="Join the ${d.name} for ${cash(fee)}"${no?' disabled':''}>${cash(fee)}</button>`}</div>`}).join('')}</div>${C.leagues.filter(begun).map(tableOf).join('')}`}
const gainOf=(k,m)=>8*(.35+.65*m)*(1-C.stats[k]/(statCap()+8))*tier().coach*(C.fresh>=30?1:.55)*lift(k)*traitTrain(k);
const lift=k=>{const h=homeSub();return coachLift(k)*(1+gearFx('train')/100)*(h?1+(h.lv-3)*.05:1)*(1+(C.staff.length?12:coachNow()?C.bond:0)*.01)*(1+.2*chemX())*(1+synFx('train')/100)*offBoost()*(1+.06*tu('lab'))};
function coachDlg(){
 const avg=mean(ORDER,k=>C.stats[k]),pc=x=>Math.round((x-1)*100);
 openDlg(`<h2 id="dt">Coaches</h2><p>A coach makes drills pay more${C.tier<2?', gets you sighters':''} and brings one skill of their own. Stay together and the bond adds up to 12% more. At a bond of 12 you can keep them for good at half the weekly fee, then hire another. Each drill takes your best coach’s bonus plus a quarter of the others’. You pay when you hire, then every seven days.</p><p>You have ${cash(C.money)}. Your proficiencies average ${Math.floor(avg)}.</p><div class="cards">${COACHES.map((q,i)=>{const kept=C.staff.includes(q.id),mine=q.id===C.coach,lock=avg<q.need&&!mine&&!kept,no=lock||C.money<q.pay;
  return `<article class="card${mine||kept?' mine':''}${lock?' locked':''}">${portrait(q.face)}<div class="who"><h3>${q.name}</h3><span>${q.role}</span></div><p class="perk">${q.perk}</p><p class="nums">${STAT[q.spec]} +${pc(q.best)}%, other drills +${pc(q.all)}%</p>${mine?`<p class="nums"><b>Bond ${C.bond} of 12</b></p>`:''}<footer><span>${lock?`Takes shooters averaging ${q.need}`:`${cash(coachFee(q))} a week`}</span>${kept?'<b>Yours for good</b>':mine?`<span style="display:flex;flex-wrap:wrap;gap:6px">${C.bond>=12?`<button class="go" data-keep aria-label="Keep ${q.name} for good at ${cash(Math.round(q.pay/2))} a week">Keep at ${cash(Math.round(q.pay/2))}</button>`:''}<button class="alt" data-c="-1" aria-label="Let ${q.name} go">Let go</button></span>`:`<button class="${no?'alt':'go'}" data-c="${i}" aria-label="Hire ${q.name} for ${cash(q.pay)} a week"${no?' disabled':''}>Hire</button>`}</footer></article>`}).join('')}</div>${synergyHTML()}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('coach');
 on('no',hub);$('dlg').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{audio();const q=COACHES[b.dataset.c];if(q){if(C.money<q.pay)return;C.money-=q.pay}const had=synergies().map(o=>synKey(o.p));C.coach=q?q.id:null;C.bond=0;playSound('bolt');saveC();
  const fresh=q?synergies().filter(o=>!had.includes(synKey(o.p))):[];
  if(!fresh.length){keepScroll(coachDlg);return}
  playSound('cheer');openDlg(`<h2 id="dt">They work well together</h2><p>${q.name} brings out more in what you already have.</p><div class="syn">${fresh.map(o=>`<div class="full"><b>${o.p[2]}</b><span>${coachName(o.p[0])} and ${coachName(o.p[1])}${o.str<1?', at half strength':''}</span><span>${synText(o.p[3],o.str)}</span></div>`).join('')}</div>${acts([['go','Good']])}`,'go');on('go',coachDlg)});
 $('dlg').querySelectorAll('[data-keep]').forEach(b=>b.onclick=()=>{audio();C.staff=COACHES.map(q=>q.id).filter(id=>id===C.coach||C.staff.includes(id));C.coach=null;C.bond=0;playSound('cheer');saveC();keepScroll(coachDlg)})}
let shelf=0,justBought=null,roomSide=0;
function drawRoom(){
 $('hroom').dataset.show=roomSide;
 $('hroom').innerHTML=`<div class="roomtabs">${['Range bay','Your room'].map((t,i)=>`<button data-side="${i}" aria-pressed="${i===roomSide}">${t}</button>`).join('')}</div>${bayScene(C.look,shown(),justBought)}${denScene(C.gear,justBought)}`;
 justBought=null;
 $('hroom').querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{roomSide=+b.dataset.side;$('hroom').dataset.show=roomSide;$('hroom').querySelectorAll('[data-side]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $('hroom').querySelectorAll('[data-s]').forEach(el=>{const go=()=>{audio();openSlot(el.dataset.s)};el.onclick=go;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}})}
function openSlot(id){shelf=SHELVES.indexOf(slotOf(id).shelf);kit();const card=$('dlg').querySelector(`[data-card="${id}"]`);if(card){card.classList.add('look');card.scrollIntoView({block:'center'})}}
const ownedOf=L=>[L.reduce((a,q)=>a+C.gear[q.id],0),L.reduce((a,q)=>a+q.ups.length,0)];
function shopCard(q){
 const lv=C.gear[q.id],max=q.ups.length,nx=q.ups[lv],now=itemFx(q,lv),lock=lockOn(q),can=nx&&!lock&&C.money>=nx[1];
 return `<article class="card item${nx?'':' mine'}" data-card="${q.id}"><div class="who"><h3>${q.name}</h3><span>${levelName(q,lv)}</span></div>
 <div class="swap">${gearPic(q.id,lv,C.gear)}${nx?`<i aria-hidden="true">›</i>${gearPic(q.id,lv+1,C.gear)}`:''}</div>
 <div class="pips" aria-label="Level ${lv} of ${max}">${Array.from({length:max},(_,j)=>`<u class="${j<lv?'on':''}${j===max-1?' top':''}"></u>`).join('')}</div><p class="nums">${now?`Now: ${now}`:'Now: no effect'}</p>
 ${nx?`<p class="perk"><b>${nx[0]}</b> ${itemFx(q,lv+1)}</p>${lock?`<p class="lock">${lock}</p>`:''}<footer><span>${cash(nx[1])}</span>${freeable(q)?`<button class="go" data-v="${q.id}" aria-label="Use a free upgrade on ${nx[0]}">Free</button>`:''}<button class="${can?'go':'alt'}" data-b="${q.id}" aria-label="Buy ${nx[0]} for ${cash(nx[1])}"${can?'':' disabled'}>${lock?'Locked':'Buy'}</button></footer>`:'<p class="perk">Best there is.</p>'}
 ${lv<max-1?`<p class="last">Last level: ${q.ups[max-1][0]}, for ${trophyText(q)}</p>`:''}</article>`}
// a free upgrade covers anything personal you could buy today, short of the trophy level
const freeable=q=>C.vouchers>0&&q.shelf!=='Team'&&C.gear[q.id]<q.ups.length-1&&!lockOn(q);
function kit(){
 const [have,all]=ownedOf(KIT),list=KIT.filter(q=>q.shelf===SHELVES[shelf]);
 openDlg(`<h2 id="dt">Shop</h2><p class="purse">You have <b>${cash(C.money)}</b></p>${C.vouchers?`<p class="free"><b>${plural(C.vouchers,'free upgrade')}</b> to spend on your own equipment. Trophy items and club buildings don’t count.</p>`:''}<div class="progress"><span>${have} of ${all} upgrades owned</span><div><u style="width:${100*have/all}%"></u></div></div>${bulkHTML()}${tabsHTML(SHELVES.map(s=>{const [a,b]=ownedOf(KIT.filter(q=>q.shelf===s));return `${s} <small>${a}/${b}</small>`}),shelf)}<div class="cards">${list.map(shopCard).join('')}</div>${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('kit');
 on('no',hub);on('bulk',bulkBuy);bindTabs(i=>{shelf=i;kit()});
 $('dlg').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const q=KIT.find(x=>x.id===b.dataset.v);if(!q||!freeable(q))return;C.vouchers--;C.gear[q.id]++;justBought=q.id;roomSide=BAY.some(s=>s===q.id)?0:roomSide;playSound('cheer');saveC();keepScroll(kit)});
 $('dlg').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const q=KIT.find(x=>x.id===b.dataset.b),nx=q.ups[C.gear[q.id]];if(!nx||lockOn(q)||C.money<nx[1])return;C.money-=nx[1];C.gear[q.id]++;justBought=q.id;roomSide=BAY.some(s=>s[0]===q.id)||RIFLEPARTS.includes(q.id)||q.id==='mat'?0:1;playSound('bolt');saveC();keepScroll(kit)})}

const OFFER=['','The county has taken you into its development group. Companies and rivals know your name now.','Your home club has a locker with your name on it, and other teams will take you too. They pay $40 a week and their coach will run your training.','The national squad called. $120 a week, squad coaching, and no entry fees at standard difficulty.','You’re on the continental circuit. $180 a week, and ranges abroad are open to you.','You’re on the world circuit. $260 a week, and the best ranges there are.'];
function seasonEnd(){
 const L=C.log.filter(q=>q.s===C.season),last=stageOf(),earned=last<5&&(C.up||(C.tour.me|0)>=UPPTS),up=earned&&upReady();
 // only a season in which you shot the qualifier counts as a miss
 C.miss=earned||last>4?0:Math.min(9,(C.miss|0)+(L.some(q=>q.e===tier().ev[12].name)?1:0));
 const wrap=seasonWrap();
 const moved=applyMove();C.season++;C.age++;(C.squad||[]).forEach(m=>m.k=clamp(m.k+3,30,98));C.week=1;C.day=1;C.done={};C.cal=baseCal();C.leagues=[];C.fresh=100;C.up=earned&&!up;C.brk=true;if(up){[C.tier,C.step]=STAGEAT[last+1];C.miss=0}C.news=[up?OFFER[stageOf()]:`Season ${C.season}. ${goalText()}`,temperOf()!==TEMPER[1]?`${temperOf().name}. ${temperOf().note}`:'',ecoOf().dip?'A generation of top shooters has retired. Fields are noticeably softer this season, and it’s a good one to take your chance.':C.season===2?'The sport keeps moving on: every season, the field gets a little better.':'',moved].filter(Boolean).join(' ');ensureClub();saveC();
 go('hub');mood=tier().mood;layout();
 openDlg(`<h2 id="dt">Season ${C.season-1} is over</h2>${wrap}${L.length?`<ul class="log">${L.map(q=>`<li><b>${esc(q.e)}</b><span>${q.p?ordinal(q.p):`Club ${ordinal(q.tp)}`}, ${q.cls==='bia'?raceTime(q.a)+' a loop':q.a.toFixed(2)+' a shot'}</span></li>`).join('')}</ul>`:'<p>You didn’t shoot a match this season.</p>'}${moved?`<p><b>${moved}</b></p>`:''}<p>${up?OFFER[stageOf()]:last===5?C.champ?`World champion, ${plural(C.champ,'time')} over. They’ll all be coming for you next year.`:'The title is still out there.':earned?`Your ${LADDER[last+1].place} is earned and waiting. The selectors want an Overall of ${LADDER[last+1].need} first.`:`You stay ${last?'at the same level':'independent'} for now. ${goalText()}`}</p>${up?`<div class="gift"><b>New at this stage</b><p>${tier().what}</p>${doorsOf(C).filter(id=>DOORAT[id]===stageOf()).map(id=>`<p>For you, ${DOORNAME[id]} opens early here.</p>`).join('')}</div>`:''}${acts([['go','Plan the break']])}`,'go',true);on('go',hub);
}

/* ---------- Advanced proficiencies and squad sessions ---------- */
const ADV={hold:'Hold',position:'Position',ski:'Skiing'},ADVNOTE={hold:'steadier at long range',position:'balanced across stances',ski:'faster loops in biathlon'};
const unlocked=k=>({hold:['r50','rt','ft'],position:['p3'],ski:['bia']}[k].some(classOpen));
const COMBO={
 hold:{name:'Hold work',sub:'Breathing + Control → Hold',gate:'hold',trains:['b','c'],
  text:'Keep the ring pinned to the dot for 20 seconds, longer and tighter than the control drill. This is the steady hold long range lives on.',
  drill:()=>({...A10,air:0,name:'Hold work',track:'dot',time:20,drift:.6,reach:.9,n:1}),mark:r=>clamp(r.on/.88,0,1)},
 position:{name:'Position work',sub:'Control + Efficiency → Position',gate:'position',trains:['c','e'],
  text:'Knock down discs set high and low, swinging your aim between them. This builds the balance three-position needs.',
  drill:()=>({...A10,air:0,name:'Position work',tins:'disc',n:8,time:34,at:[[-4.4,1.6],[-2.2,-1.4],[0,1.2],[2.2,-1.6],[4.4,1.4]],span:[6,4.2]}),
  mark:r=>{const n=r.plates.length,d=r.plates.filter(q=>q.down).length;return .7*d/n+.3*clamp(r.clock/16,0,1)}},
 ski:{name:'Ski intervals',sub:'Efficiency → Skiing',gate:'ski',trains:['e'],
  text:'Hard intervals, then straight onto the mat with your heart still going. Put all five targets down.',puff:.75,
  drill:()=>({...A10,air:0,field:7,name:'Range under load',tins:'disc',unit:'round',n:8,time:40,at:BIA_AT,span:[6,4]}),
  mark:r=>{const d=r.plates.filter(q=>q.down).length;return .7*d/r.plates.length+.3*clamp(r.clock/20,0,1)}}};
const gainAdv=(k,m)=>7*(.4+.6*m)*(1-C.adv[k]/(statCap()+5))*tier().coach*(C.fresh>=30?1:.6)*lift(COMBO[k].trains[0]);
const advBars=gain=>{const ks=Object.keys(ADV).filter(k=>C.adv[k]>0||unlocked(k));if(!ks.length)return'';
 return `<div class="stats adv">${ks.map(k=>`<div><b>${ADV[k]}</b><i>${Math.round(effStat(k))}${gain&&gain[k]>.05?` <em>+${gain[k].toFixed(1)}</em>`:''}</i><span><u style="width:${Math.min(100,effStat(k))}%"></u></span><small>${ADVNOTE[k]}</small></div>`).join('')}</div>`};
const chemBar=()=>!onTeam()?'':`<div class="fresh chem"><b>Team chemistry</b><i>${C.chem}</i><span><u style="width:${C.chem}%"></u></span><small>${chemX()>=0?'lifting':'dragging on'} your nerves and training</small></div>`;
function newUnlocks(){const out=[],chk=(f,c,m)=>{if(c&&!C.seen[f]){C.seen[f]=true;out.push(m)}};
 chk('d50',classOpen('r50'),'Your control is sharp enough for 50 m rifle. You can pick it when next season starts. Hold work is now under Proficiencies.');
 chk('d300',classOpen('r300'),'Your control now holds all the way to 300 m. The long range class is open to you from next season.');
 chk('p3',classOpen('p3'),'Your breathing is strong enough for three positions. You can pick it when next season starts. Position work is now under Proficiencies.');
  chk('rt',classOpen('rt'),'Your nerve is good enough for the running target. You can pick it when next season starts.');
 chk('ft',classOpen('ft'),'You’re steady and thrifty enough for field target. You can pick it when next season starts.');
 chk('bia',classOpen('bia'),'You’re fit enough for biathlon. You can pick it when next season starts. Train your skiing with Ski intervals.');
 for(const i of [1,2,3])chk('sc'+i,circuitOpen(i),`The ${CIRCUIT[i].name.toLowerCase()} is open to you: harder matches, better team perks and stronger club upgrades. Look under World.`);
 chk('auto',autoOpen(),'Auto sight-in is open. Your rig can now set and correct your sights in matches. Switch it on or off under Setup.');
 for(const m of MODS)chk('m'+m.id,modOpen(m.id),`Rig add-on open: ${m.name}. ${m.text}`);
 chk('plan',plannerOpen(),'The planner is open. Set a routine and it will fill your free days.');
 out.push(...newTechs());skiFloor();
 return out}
/* ---------- Cold bore, the mini game ---------- */
let cbCareer=false,freeD=300,freeW='light';
const NEED=[0,0,1,1,2,2,0],PAYOUT=[0,40,70,120],AGAIN=[0,15,30,50],CBSTAT={breathe:'b',dial:'c',flags:'e',steel:'s',cold:'s',match:'c'};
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
 else{val=Math.round(total()*10)/10;big=val.toFixed(1);const S=run.shots.filter(s=>!s.sighter);g=groupOf(S);line=`out of ${(st.n*10.9).toFixed(1)}`;note=coach(S,g)}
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
 if(!C)setAside()}
loadCareer();

/* ---------- Boot ---------- */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({at:scr==='hub'||scr==='play'&&C&&C.kid==null&&(stage?.venue||stage?.career||cbCareer)?'hub':scr==='make'&&C?.kid!=null||scr==='play'&&stage?.venue?'kid':scr==='menu'||scr==='play'?'menu':'title',cbCareer,freeD,freeW,draft}));
function boot(d){d=d||{};setSound(sound);if(d.freeD)freeD=d.freeD;if(d.freeW)freeW=d.freeW;if(d.draft)draft=d.draft;
 if(d.at==='hub'&&C&&C.kid==null)hub();else if(d.at==='kid'&&C&&C.kid!=null)kidHub();else if(d.at==='menu'){cbCareer=!!d.cbCareer&&!!C&&C.kid==null;menu()}else title();
 requestAnimationFrame(loop)}
hot?.ready?hot.ready(boot):boot(hot?.data);
document.fonts?.ready.then(()=>{if(run)drawMini()});
