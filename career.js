// The career: childhood tryout, weekly season, kit, matches, finals. Cold bore lives here as a mini game.
/* ---------- What a shooter is made of ---------- */
const STAT={b:'Breathing',c:'Control',s:'Stress management',e:'Efficiency'};
const STATNOTE={b:'longer steady breath',c:'smaller sway, cleaner trigger',s:'slower heart in big moments',e:'settles faster, tires slower'};
const TIERS=[
 {name:'Independent',mood:'morning',pay:0,coach:1,ev:{
  3:{name:'Village hall open',n:8,field:12,avg:8.55,fee:10,prize:[60,35,20],press:.35,venue:'hall'},
  6:{name:'County league',n:8,field:14,avg:8.85,fee:15,prize:[90,55,30],press:.45,venue:'hall'},
  9:{name:'Harvest cup',n:8,field:16,avg:9.05,fee:25,prize:[150,90,50],press:.5,venue:'club',final:1},
  12:{name:'Regional qualifier',n:8,field:18,avg:9.2,fee:35,prize:[240,140,80],press:.62,venue:'club',final:1,up:3}},
  goal:'Top 3 at the regional qualifier earns a club place.'},
 {name:'Club shooter',mood:'noon',pay:40,coach:1.2,ev:{
  3:{name:'Club shield',n:8,field:16,avg:9.4,fee:20,prize:[180,110,60],press:.45,venue:'club'},
  6:{name:'Lakeside cup',n:8,field:18,avg:9.5,fee:30,prize:[260,150,90],press:.55,venue:'club',final:1},
  9:{name:'Regional championship',n:8,field:20,avg:9.6,fee:40,prize:[380,220,130],press:.62,venue:'club',final:1},
  12:{name:'National qualifier',n:8,field:24,avg:9.7,fee:50,prize:[520,320,200],press:.72,venue:'arena',final:1,up:3}},
  goal:'Top 3 at the national qualifier earns a squad place.'},
 {name:'National squad',mood:'evening',pay:120,coach:1.4,ev:{
  3:{name:'Winter grand prix',n:8,field:24,avg:9.85,fee:0,prize:[600,360,220],press:.6,venue:'arena',final:1},
  6:{name:'Nations match',n:8,field:24,avg:9.93,fee:0,prize:[800,480,300],press:.7,venue:'arena',final:1},
  9:{name:'Continental open',n:8,field:28,avg:10,fee:0,prize:[1100,650,400],press:.75,venue:'arena',final:1},
  12:{name:'National championship',n:8,field:28,avg:10.05,fee:0,prize:[1500,900,550],press:.82,venue:'arena',final:1,up:3}},
  goal:'Top 3 at the national championship puts you on the world circuit.'},
 {name:'World circuit',mood:'glow',pay:260,coach:1.6,ev:{
  3:{name:'World circuit, first leg',n:8,field:32,avg:10.05,fee:0,prize:[2000,1200,700],press:.8,venue:'world',final:1},
  6:{name:'World circuit, second leg',n:8,field:32,avg:10.07,fee:0,prize:[2000,1200,700],press:.82,venue:'world',final:1},
  9:{name:'World circuit, last leg',n:8,field:32,avg:10.1,fee:0,prize:[2400,1400,800],press:.86,venue:'world',final:1},
  12:{name:'World championship',n:8,field:36,avg:10.13,fee:0,prize:[5000,3000,1800],press:1,venue:'world',final:1,top:1}},
  goal:'Win the world championship.'}];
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
/* Private leagues: each round adds a week to the season. purse and round are shares of the tier's week 6 prize */
const LEAGUES=[
 {id:'hay',name:'Hayloft league',rounds:3,n:8,sight:1,secs:18,avg:-.15,press:.2,fee:.2,purse:[1,.6,.3],round:.15,rule:'One sighter, relaxed company'},
 {id:'quick',name:'Quickfire league',rounds:4,n:8,sight:3,secs:12,avg:-.05,press:.35,fee:.35,purse:[1.7,1,.5],round:.2,rule:'A third less time for every shot'},
 {id:'lamp',name:'Lamplight invitational',rounds:5,n:8,sight:3,secs:18,avg:.12,press:.5,fee:.6,purse:[3.2,1.9,1.1],round:.3,rule:'Stronger shooters, biggest purse',inv:1}];
const PTS=[10,8,6,5,4,3,2,1],BASEPLAN=[0,0,3,0,0,6,0,0,9,0,0,12],SAVE='innerten.career'; // plan: 0 open week, 3 to 12 a tier match, -1 to -3 a league round
let C=null;
const saveC=()=>{try{C?localStorage.setItem(SAVE,JSON.stringify(C)):localStorage.removeItem(SAVE)}catch{}};
const num=(v,a,b,d=a)=>Number.isFinite(+v)&&v!==null?clamp(+v,a,b):d;
function lifeOf(o){const log=Array.isArray(o.log)?o.log:[],l=o.life||{};
 const recent=Object.fromEntries(Object.keys(CLASSES).map(id=>[id,(Array.isArray(l.recent?.[id])?l.recent[id]:log.filter(q=>q&&!q.auto&&(q.cls||'ar10')===id).map(q=>q.a)).map(Number).filter(v=>v>0).slice(-FORM_N)]));
 const mid=R=>R.length>=FORM_MIN?R.reduce((a,v)=>a+v,0)/R.length:0,top=Object.fromEntries(Object.keys(CLASSES).map(id=>[id,num(l.top?.[id],0,2000,mid(recent[id]))]));
 return {recent,top,matches:num(l.matches,0,1e6,log.length),prize:num(l.prize,0,1e9,0),fees:num(l.fees,0,1e9,0),best:Object.fromEntries(Object.keys(CLASSES).map(id=>{const V=[l.best?.[id],...log.filter(q=>q&&!q.auto&&(q.cls||'ar10')===id).map(q=>q.a)].map(Number).filter(v=>v>0);return [id,V.length?(id==='bia'?Math.min:Math.max)(...V):0]}))}}
function tidy(o){ // a save may come from a pasted code, so rebuild it field by field
 if(!o||typeof o!=='object'||typeof o.name!=='string')return null;
 const nm=namesOf(o);const people=peopleOf(o);const k=o.look||{},s=o.stats||{},g=o.gear||{},int=(v,a,b)=>Math.round(num(v,a,b));
 let plan=(Array.isArray(o.plan)?o.plan:[]).slice(0,30).map(x=>int(x,-3,23)),leagues=(Array.isArray(o.leagues)?o.leagues:[]).slice(0,3).map(q=>{const seven=(L,a,b,f)=>Array.from({length:7},(_,i)=>f(L?.[i],a,b));return {id:String(q?.id),who:seven(q?.who,0,NAMES.length-1,int),av:seven(q?.av,6,10.6,num),pts:seven(q?.pts,0,99,int),me:int(q?.me,0,99)}});
 const sound=plan.filter(x=>x>0&&x<20).join()==='3,6,9,12'&&plan[plan.length-1]===12&&plan.every(x=>x>=-leagues.length&&(x<=12||x>=21))&&new Set(leagues.map(q=>q.id)).size===leagues.length&&leagues.every((q,i)=>LEAGUES.find(d=>d.id===q.id)?.rounds===plan.filter(x=>x===-i-1).length);
 if(!sound){plan=BASEPLAN.slice();leagues=[]}
 const out={v:1,nm,pace:o.pace==null?1:int(o.pace,0,3),...people,...worldOf(o),...skillsOf(o),...awayOf(o),...autoOf(o),...yearOf(o),name:o.name.slice(0,18),look:lookOf(k),
  kid:o.kid==null?null:int(o.kid,0,4),marks:(Array.isArray(o.marks)?o.marks:[]).slice(0,4).map(x=>num(x,0,1)),
  age:int(o.age,16,99),season:int(o.season,1,99),week:int(o.week,1,plan.length),plan,leagues,reg:o.reg==null?null:int(o.reg,0,4),sub:int(o.sub,0,3),coach:COACHES.some(q=>q.id===o.coach)&&!(Array.isArray(o.staff)&&o.staff.includes(o.coach))?o.coach:null,staff:COACHES.map(q=>q.id).filter(id=>Array.isArray(o.staff)&&o.staff.includes(id)),life:lifeOf(o),inv:!!o.inv,titles:int(o.titles,0,999),tier:int(o.tier,0,3),money:int(o.money,0,1e6),fresh:int(o.fresh,0,100),
  stats:Object.fromEntries(Object.keys(STAT).map(i=>[i,num(s[i],1,MAXSTAT,20)])),gear:Object.fromEntries(KIT.map(q=>[q.id,int(g[q.id],0,q.ups.length)])),
  cb:Object.fromEntries(STAGES.map(q=>[q.id,int(o.cb?.[q.id],0,3)])),done:Object.fromEntries(Object.entries(o.done||{}).slice(0,30).map(([w,p])=>[int(w,1,30),int(p,0,99)])),
  team:TEAMS.some(t=>t.id===o.team)?o.team:null,bond:int(o.bond,0,12),chem:int(o.chem,0,100,40),
  cls:o.cls in CLASSES?o.cls:'ar10',wins:Object.fromEntries(Object.keys(CLASSES).map(id=>[id,o.wins?int(o.wins[id],0,9999):(Array.isArray(o.log)?o.log:[]).filter(q=>q&&q.p===1&&!q.auto&&(q.cls||'ar10')===id).length])),
  disc:{d50:int(o.disc?.d50,0,3),d300:int(o.disc?.d300,0,3),p3:int(o.disc?.p3,0,3)}, // medals from the old side events, kept in the save
  crowns:Object.fromEntries(Object.keys(CLASSES).map(id=>[id,o.crowns?!!o.crowns[id]:(Array.isArray(o.log)?o.log:[]).some(q=>q&&q.e==='World championship'&&q.p===1&&(q.cls||'ar10')===id)])),hard:!!(o.hard&&o.crowns?.[o.cls]),picked:o.picked==null?(o.week>1?int(o.season,1,99):0):int(o.picked,0,99),
  adv:{hold:num(o.adv?.hold,0,MAXSTAT,0),position:num(o.adv?.position,0,MAXSTAT,0),ski:num(o.adv?.ski,0,MAXSTAT,0)},seen:{mfocus:!!o.seen?.mfocus,mrelease:!!o.seen?.mrelease,mmatch:!!o.seen?.mmatch,plan:!!o.seen?.plan,d50:!!o.seen?.d50,d300:!!o.seen?.d300,p3:!!o.seen?.p3,bia:!!o.seen?.bia,auto:!!o.seen?.auto,sc1:!!o.seen?.sc1,sc2:!!o.seen?.sc2,sc3:!!o.seen?.sc3},
  teamQ:int(o.teamQ??o.teamRound,0,3),teamOut:!!o.teamOut,teamTitles:{postal:int(o.teamTitles?.postal,0,999),regional:int(o.teamTitles?.regional,0,999),national:int(o.teamTitles?.national,0,999)},
  tour:Object.fromEntries(Object.entries(o.tour||{}).filter(([k])=>k==='me'||NAMES[k]).map(([k,v])=>[k,int(v,0,999)])),
  cpts:Object.fromEntries(Object.entries(o.cpts||{}).slice(0,24).map(([k,v])=>[String(k).slice(0,40),int(v,0,999)])),
  champs:(Array.isArray(o.champs)?o.champs:[]).slice(0,3).map(r=>({t:int(r.t,0,2),c:r.c in CLASSES?r.c:'ar10',L:(Array.isArray(r.L)?r.L:[]).slice(0,12).map(q=>[String(q?.[0]).slice(0,40),num(q?.[1],0,99999,0),q?.[2]?1:0])})),
  offer:o.offer&&TEAMS.some(t=>t.id===o.offer.id)?{id:o.offer.id,bonus:int(o.offer.bonus,0,5000),left:int(o.offer.left,1,5)}:null,
  sponsor:o.sponsor?{n:String(o.sponsor.n).slice(0,30),pay:int(o.sponsor.pay,0,500),left:int(o.sponsor.left,0,12)}:null,
  hist:(Array.isArray(o.hist)?o.hist:[]).slice(-12).map(h=>({s:int(h.s,1,99),tour:int(h.tour,0,99),club:int(h.club,0,99)})),
  tourTitles:int(o.tourTitles,0,999),clubTitles:int(o.clubTitles,0,999),lastEvent:String(o.lastEvent||'').slice(0,12),bump:o.bump?1:0,hype:o.hype?1:0,
  club:String(o.club||'').slice(0,40),squad:(Array.isArray(o.squad)?o.squad:[]).slice(0,3).map(m=>({n:String(m?.n||'Teammate').slice(0,28),k:num(m?.k,20,100,50)})),
  medals:[0,1,2].map(i=>int(o.medals?.[i],0,999)),high:num(o.high,0,10.9),up:!!o.up,champ:int(o.champ,0,99),rival:int(o.rival,0,NAMES.length-1),
  log:(Array.isArray(o.log)?o.log:[]).slice(-60).map(q=>({s:int(q.s,1,99),e:String(q.e).slice(0,40),p:int(q.p,0,99),a:num(q.a,0,2000,0),auto:q.auto?1:0,cls:q.cls in CLASSES?q.cls:({'50 m rifle':'r50','300 m rifle':'r300','Three positions':'p3'}[q.e]||'ar10'),tp:int(q.tp,0,99,0)})),news:String(o.news||'').slice(0,200)};
 if(!o.nm&&o.kid==null&&o.season!=null)renameOld(out);
 return out}
try{C=tidy(JSON.parse(localStorage.getItem(SAVE)||'null'))}catch{}

/* Proficiency and kit become feel here */
function feel(q=C){const g=q.gear,G=k=>gearFx(k,g),raw=k=>clamp(q.stats[k]+G(k),0,statCap(q)),u=k=>clamp(raw(k)/100,0,1),b=u('b'),c=u('c'),s=u('s'),e=u('e'),gw=G('sway');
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
function title(){
 shut();stage=null;run=null;mood=C&&C.kid==null?TIERS[C.tier].mood:'morning';go('title');
 const on=C&&C.kid==null,med=Object.values(best).filter(b=>b&&b.m).length;
 $('tfig').innerHTML=on?figure(C.look,shown()):figure({skin:2,hair:0,top:0,cut:1},{rifle:2,sights:2,jacket:2,trousers:2,boots:1,glove:1});
 $('tband').innerHTML=(C?`<button class="lead" data-a="cont"><b>Continue</b><span>${esc(C.name)}, ${on?`age ${C.age}, ${TIERS[C.tier].name.toLowerCase()}`:'age 10, in the back yard'}</span></button>`:'')
  +`<button data-a="new"${C?'':' class="lead"'}><b>New career</b><span>Start as a kid with an airsoft rifle</span></button><button data-a="cold"><b>Cold bore</b><span>The mountain mini game${med?`, ${plural(med,'medal')}`:''}</span></button><button data-a="code"><b>Save code</b><span>Move a career to another device</span></button>`;
 chase();layout();
}
$('tband').onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(!a)return;audio();if(a==='cont')C.kid==null?hub():kidHub();if(a==='cold'){cbCareer=false;menu()}if(a==='code')codeDlg();
 if(a==='new'){if(C){openDlg(`<h2 id="dt">Start over?</h2><p>${esc(C.name)}’s career will be replaced as soon as the new shooter picks up the airsoft rifle. Copy a save code first if you want to keep it.</p>${acts([['yes','Start a new career'],['no','Keep this one']])}`,'no');on('yes',make);on('no',title)}else make()}};
const packed=()=>btoa(unescape(encodeURIComponent(JSON.stringify(C))));
function codeDlg(){
 openDlg(`<h2 id="dt">Save code</h2><p>Your career saves by itself in this browser. To move it or back it up, copy this code and paste it on the other device.</p>${C?`<label for="cout">This career</label><textarea id="cout" readonly rows="3">${packed()}</textarea>`:''}<label for="cin">Paste a code to load</label><textarea id="cin" rows="3"></textarea><p id="cmsg" role="status"></p><div class="acts">${C?'<button class="go" id="ccopy">Copy code</button>':''}<button class="alt" id="cload">Load pasted code</button><button class="alt" id="no" data-esc>Close</button></div>`,'no');
 on('no',title);on('ccopy',async()=>{const t=$('cout');t.select();try{await navigator.clipboard.writeText(t.value);$('cmsg').textContent='Copied.'}catch{$('cmsg').textContent='The code is selected. Press Ctrl+C or Cmd+C to copy it.'}});
 on('cload',()=>{let o=null;try{o=tidy(JSON.parse(decodeURIComponent(escape(atob($('cin').value.trim())))))}catch{}if(!o){$('cmsg').textContent='That code can’t be read. Check that you copied all of it.';return}C=o;saveC();title()})}

/* ---------- Making the kid ---------- */
let draft={...lookDef,pace:1};
function make(){
 shut();stage=null;run=null;mood='morning';go('make');
 $('make').innerHTML=`<div class="figbox" id="mfig">${figure(draft,{},true)}</div><form class="paper big" id="mform"><h2>Who’s this?</h2><label for="mname">Name</label><input id="mname" maxlength="18" autocomplete="off" value="${esc(draft.name||'')}" placeholder="Robin">${faceSwatches(draft,true)}${swatch('pace',PACE.map(p=>p.name),'How hard rivals push',draft.pace)}<p class="nums" id="pacenote">${PACE[draft.pace].about}. You can change it later under Stats.</p><div class="acts"><button class="go">Out to the back yard</button><button class="alt" type="button" id="mback">Back</button></div></form>`;
 $('mname').oninput=e=>draft.name=e.target.value;$('mback').onclick=title;
 $('mform').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;draft[b.dataset.k]=+b.dataset.i;$('mfig').innerHTML=figure(draft,{},true);$('pacenote').textContent=PACE[draft.pace].about+'. You can change it later under Stats.';$('mform').querySelectorAll(`[data-k=${b.dataset.k}]`).forEach(x=>x.setAttribute('aria-pressed',x===b))};
 $('mform').onsubmit=e=>{e.preventDefault();audio();const {name,pace,...look}=draft;regionDlg(0,(reg,sub)=>{C=tidy({name:(name||'').trim()||'Robin',look,reg,sub,kid:0,rival:Math.floor(Math.random()*PER),age:16,pace:draft.pace??1});saveC();kidHub()},shut)};
 layout();
}

/* ---------- Home region ---------- */
function regionDlg(r,done,back){
 openDlg(`<h2 id="dt">Where do you shoot?</h2><p>Home decides who you face on the way up. Tougher places have better shooters, but practice there teaches you more and prizes are bigger.</p><fieldset aria-label="Region">${REGIONS.map((q,i)=>`<button type="button" class="word" id="reg${i}" data-r="${i}" aria-pressed="${i===r}">${q.name}</button>`).join('')}</fieldset><div class="kit">${REGIONS[r].subs.map((q,i)=>`<div><div><b>${q.name}</b><span>${q.where}</span></div><div><b>${LEVEL[q.lv]} field, ${q.lv} of 5</b><span>${q.note}</span></div><button class="go" data-s="${i}" aria-label="Choose ${q.name}">Choose</button></div>`).join('')}</div>${back?'<div class="acts"><button class="alt" id="no" data-esc>Back</button></div>':''}`,'reg'+r,true);
 if(back)on('no',back);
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
  $('make').innerHTML=`<div class="figbox">${figure(C.look,{})}</div><div class="paper big">${said}<h2>Six years later</h2><p>You’re 16. No club, no coach, no sponsor. You have a hand-me-down 10 m air rifle, a hoodie, a tin of bulk pellets, and $120 saved up.</p><p>What stayed with you from the back yard is your ${STAT[top[0]].toLowerCase()}. Your ${STAT[top[3]].toLowerCase()} needs the most work.</p>${bars(st)}<div class="acts"><button class="go" id="kgo">Start your first season</button><button class="alt" id="kredo">Do the back yard again</button></div></div>`}
 on('kback',title);on('kredo',()=>{C.kid=0;C.marks=[];saveC();kidHub()});
 on('kgo',()=>{if(fin){ORDER.forEach((q,j)=>C.stats[q]=START(C.marks[j]));Object.assign(C,{skill:skillSeed(C.stats),kid:null,age:16,season:1,week:1,tier:0,money:120,fresh:100,news:'Your aunt: “The village hall open is in week 3. Go and see what a real match feels like.”'});saveC();hub();return}
  const st={...DRILL[k].kid,quit:kidHub,quitText:'Back to your aunt',done:r=>{C.marks[i]=clamp(DRILL[k].mark(r,true),0,1);C.kid=i+1;saveC();kidHub()}};st.opt={F:F_KID,pressure:DRILL[k].press||0};begin(st,st.opt);if(k==='s')say('Your cousins: “Five cans! Go!”',2.4)});
 layout();$('make').scrollTop=0;
}

/* ---------- The season, week by week ---------- */
const tier=()=>TIERS[C.tier],ordinal=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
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
const evAt=w=>{const e=baseEv(w);return e&&{...e,avg:e.kind==='league'?e.avg:e.avg+sceneEdge(),fee:buyIn(e.fee),prize:e.prize.map(pays)}};
const baseEv=w=>{const p=C.plan[w-1];
 if(p>20){const i=p-21,r=TEAMROUNDS[i],h=homeSub();return {kind:'team',stage:i,name:r.name,n:10,bouts:2,field:r.field,fee:0,prize:[],press:r.press+C.tier*.05,venue:tier().ev[3].venue,avg:[8.9,9.2,9.6,9.9][C.tier]+(h?(h.lv-3)*.08:0)+i*.1}}
 if(!(p<0)){const e=evOf(p);return e&&{...e,kind:'tour',bouts:e.final?4:2}}
 const g=C.leagues[-p-1],d=defOf(g),r=C.plan.slice(0,w).filter(x=>x===p).length;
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
function join(d){
 const fee=buyIn(share(d.fee));if(C.money<fee||C.week>=C.plan.length||C.leagues.some(g=>g.id===d.id))return;
 const who=pickShooters(homeLand(),7,new Set([NAMES[C.rival]])),avg=tier().ev[6].avg+d.avg+shift(homeSub())+sceneEdge();
 C.money-=fee;C.life.fees+=fee;C.leagues.push({id:d.id,who,av:who.map(()=>clamp(avg+gauss()*.2,6,10.6)),pts:who.map(()=>0),me:0});
 const rest=C.plan.slice(C.week),m=rest.length,code=-C.leagues.length; // spread the rounds over what is left, always before the last match
 for(let j=d.rounds-1;j>=0;j--)rest.splice(Math.floor((j+.7)*m/d.rounds),0,code);
 C.plan=[...C.plan.slice(0,C.week),...rest];saveC()}
function privateHTML(){
 const shutOut=C.week>=C.plan.length;
 return `<h3>Private leagues</h3><p>Eight shooters, the same faces every round. Each round adds a week to your season, and a round you skip scores nothing. Points go ${PTS.join(', ')}.${canSight()?'':' You get no sighters until you have a coach.'}${diffX()>1?` At difficulty ×${diffX()}, each round also has a ${cash(buyIn(0))} buy-in.`:''}</p><p>You have ${cash(C.money)}. This season is ${C.plan.length} weeks long.${C.titles?` You have won ${plural(C.titles,'private league')}.`:''}${shutOut?' It’s the last week, so entries are closed until next season.':''}</p><div class="kit">${LEAGUES.map((d,i)=>{const g=C.leagues.find(q=>q.id===d.id),fee=buyIn(share(d.fee)),lock=d.inv&&!C.inv,no=lock||shutOut||C.money<fee;
  return `<div><div><b>${d.name}</b><span>${d.rounds} rounds of ${d.n} shots</span></div><div><b>${d.rule}</b><span>${lock?'Finish top 3 in another private league to be invited':`Winner takes ${cash(pays(share(d.purse[0])))}, each round pays ${cash(pays(share(d.round)))}`}</span></div>${g?`<b>${begun(g)?ordinal(placeIn(g)):'Joined'}</b>`:`<button class="${no?'alt':'go'}" data-l="${i}" aria-label="Join the ${d.name} for ${cash(fee)}"${no?' disabled':''}>${cash(fee)}</button>`}</div>`}).join('')}</div>${C.leagues.filter(begun).map(tableOf).join('')}`}
const gainOf=(k,m)=>8*(.35+.65*m)*(1-C.stats[k]/(statCap()+8))*tier().coach*(C.fresh>=30?1:.55)*lift(k);
const lift=k=>{const h=homeSub();return coachLift(k)*(1+gearFx('train')/100)*(h?1+(h.lv-3)*.05:1)*(1+(C.staff.length?12:coachNow()?C.bond:0)*.01)*(1+.2*chemX())*(1+synFx('train')/100)*offBoost()*(1+.06*tu('lab'))};
function coachDlg(){
 const avg=mean(ORDER,k=>C.stats[k]),pc=x=>Math.round((x-1)*100);
 openDlg(`<h2 id="dt">Coaches</h2><p>A coach makes drills pay more${C.tier<2?', gets you sighters':''} and brings one skill of their own. Stay together and the bond adds up to 12% more. At a bond of 12 you can keep them for good at half the weekly fee, then hire another. Each drill takes your best coach’s bonus plus a quarter of the others’. You pay when you hire, then weekly.</p><p>You have ${cash(C.money)}. Your proficiencies average ${Math.floor(avg)}.</p><div class="cards">${COACHES.map((q,i)=>{const kept=C.staff.includes(q.id),mine=q.id===C.coach,lock=avg<q.need&&!mine&&!kept,no=lock||C.money<q.pay;
  return `<article class="card${mine||kept?' mine':''}${lock?' locked':''}">${portrait(q.face)}<div class="who"><h3>${q.name}</h3><span>${q.role}</span></div><p class="perk">${q.perk}</p><p class="nums">${STAT[q.spec]} +${pc(q.best)}%, other drills +${pc(q.all)}%</p>${mine?`<p class="nums"><b>Bond ${C.bond} of 12</b></p>`:''}<footer><span>${lock?`Takes shooters averaging ${q.need}`:`${cash(coachFee(q))} a week`}</span>${kept?'<b>Yours for good</b>':mine?`<span style="display:flex;flex-wrap:wrap;gap:6px">${C.bond>=12?`<button class="go" data-keep aria-label="Keep ${q.name} for good at ${cash(Math.round(q.pay/2))} a week">Keep at ${cash(Math.round(q.pay/2))}</button>`:''}<button class="alt" data-c="-1" aria-label="Let ${q.name} go">Let go</button></span>`:`<button class="${no?'alt':'go'}" data-c="${i}" aria-label="Hire ${q.name} for ${cash(q.pay)} a week"${no?' disabled':''}>Hire</button>`}</footer></article>`}).join('')}</div>${synergyHTML()}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;
 on('no',hub);$('dlg').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{audio();const q=COACHES[b.dataset.c];if(q){if(C.money<q.pay)return;C.money-=q.pay}const had=synergies().map(o=>synKey(o.p));C.coach=q?q.id:null;C.bond=0;playSound('bolt');saveC();
  const fresh=q?synergies().filter(o=>!had.includes(synKey(o.p))):[];
  if(!fresh.length){keepScroll(coachDlg);return}
  playSound('cheer');openDlg(`<h2 id="dt">They work well together</h2><p>${q.name} brings out more in what you already have.</p><div class="syn">${fresh.map(o=>`<div class="full"><b>${o.p[2]}</b><span>${coachName(o.p[0])} and ${coachName(o.p[1])}${o.str<1?', at half strength':''}</span><span>${synText(o.p[3],o.str)}</span></div>`).join('')}</div>${acts([['go','Good']])}`,'go');on('go',coachDlg)});
 $('dlg').querySelectorAll('[data-keep]').forEach(b=>b.onclick=()=>{audio();C.staff=COACHES.map(q=>q.id).filter(id=>id===C.coach||C.staff.includes(id));C.coach=null;C.bond=0;playSound('cheer');saveC();keepScroll(coachDlg)})}
function lesson(){const co=leadCoach(),weak=weakest(2),cost=co&&coachFee(co);if(!co||C.money<cost)return;
 openDlg(`<h2 id="dt">Private lesson</h2><div class="lead-row">${portrait(co.face)}<p>${co.name} spends the whole week on your ${weak.map(k=>STAT[k].toLowerCase()).join(' and ')}. It costs ${cash(cost)} on top of the weekly fee${co.id===C.coach?' and deepens your bond':''}.</p></div>${acts([['go',`Pay ${cash(cost)}`],['no','Back']])}`,'go');$('no').dataset.esc=1;
 on('no',hub);on('go',()=>{const gain={};C.money-=cost;for(const k of weak){const g=gainOf(k,.8);C.stats[k]=clamp(C.stats[k]+g,1,statCap());gain[k]=g}if(co.id===C.coach)C.bond=clamp(C.bond+2,0,12);C.fresh=clamp(C.fresh-tire(20),0,100);saveC();
  openDlg(`<h2 id="dt">Private lesson</h2><p>${co.id===C.coach?`Bond with ${co.name} is now ${C.bond} of 12.${C.bond>=12?' You can keep them for good from Coaches.':''}`:`A good week with ${co.name}.`}</p>${bars(C.stats,gain)}${acts([['go','On to next week']])}`,'go');on('go',()=>endWeek(`A private lesson with ${co.name}.`))})}
const TIP={b:'Your breathing is where the points are leaking.',c:'Let’s quiet that front sight down.',s:'You tighten up when it matters. We work on that.',e:'You tire too fast. Economy first.'};

const eventCard=ev=>{
 const bia=isBia(),what=bia?`${ev.bouts} shooting bouts and ${ev.bouts+1} ski loops`:`${shotsFor(ev)} shots for score`,sa=ev.lg?seasonAvg():null,
  body=ev.kind==='team'?`${what} for ${esc(C.club)}, against ${ev.field-1} other clubs. ${TEAMROUNDS[ev.stage].goal}`
  :`${what} against ${ev.field-1} others${ev.final&&!bia?', then an eight-shooter final':''}.${ev.host?` Held in ${ev.host}.`:''} First place pays ${cash(ev.prize[0])}.${ev.up?` Top ${ev.up} moves you up.`:''}${ev.lg?` ${begun(ev.lg)?`You’re ${ordinal(placeIn(ev.lg))} in the league with ${plural(ev.lg.me,'point')}.`:'League points go to the top eight.'}`:''}${onTeam()?` Counts for ${esc(C.club)}.`:''}`;
 return `<div class="event ${ev.venue}${ev.kind==='team'?' teamev':''}"><p class="when">Week ${C.week}, ${ev.kind==='team'?'team championship':ev.lg?'private league':'season tour'}, ${cls().short}${C.hard?' hardened':''}</p><h2>${ev.name}</h2><p>${body}</p>${ev.land&&farness(ev.land)?`<p class="cond">${condHTML(ev.land)}</p>`:''}<div class="eacts"><button class="go" id="henter"${C.money<ev.fee?' disabled':''}>${C.money<ev.fee?`Entry is ${cash(ev.fee)}`:ev.fee?`Enter for ${cash(ev.fee)}`:ev.lg?'Shoot it yourself':ev.kind==='team'?'Shoot for the club':'Enter the match'}</button>${rigCan(ev)?`<button class="alt" id="hrig"${seasonAvg()&&C.money>=ev.fee?'':' disabled'}>${seasonAvg()?`Rig shoots it, ${avgText(seasonAvg().v)}`:'Rig matches need one shot by you'}</button>`:''}${ev.lg?`<button class="alt" id="hauto"${sa&&C.money>=ev.fee?'':' disabled'}>${sa?`Auto-fire at ${avgText(sa.v)}`:'Auto-fire'}</button>`:''}</div>${ev.lg?`<p class="hint">${sa?`Auto-fire uses your ${sa.old?'recent':'season'} form, a little up or down. It tires you less but teaches you nothing.`:`Auto-fire opens once you have shot a ${cls().short} match yourself.`}</p>`:''}${ev.kind==='team'?'<p class="hint">Train or rest instead and a reserve shoots your place.</p>':''}</div>`};
function hub(){
 shut();stage=null;run=null;mood=tier().mood;go('hub');ensureClub();skiFloor();
 if(!C.learned.length){const L=newTechs();if(L.length){note(L.join(' '));saveC()}}const ev=evAt(C.week),nx=C.plan.findIndex((p,i)=>p&&i>=C.week)+1,tired=C.fresh<30,co=leadCoach(),net=weekMoney(),hs=homeSub(),score=Math.round(rating());
 $('hbar').innerHTML=`${MARK}${crest(onTeam()?teamOf().col:[TOP[C.look.top][0],TOP[C.look.top][1]])}<div><b>${esc(C.name)}</b><span>Age ${C.age}, ${tier().name.toLowerCase()}</span></div><div><b>${cash(C.money)}</b><span>${net?`${money(net)} a week`:'No sponsor'}</span></div>${hs?`<div><b>${hs.name}</b><span>${C.scene?CIRCUIT[C.scene].name:REGIONS[C.reg].name}</span></div>`:''}<div><b>Week ${C.week} of ${C.plan.length}</b><span>Season ${C.season}</span></div><button id="hmenu">Menu</button>`;
 drawRoom();
 $('hstats').innerHTML=`<div class="rating"><i${score>99?' class="three"':''}>${score}</i><div><b>Overall</b>${mastery()?`<span>Mastery ${mastery()}, stats up to ${statCap()}</span>`:''}<span>${onTeam()?esc(C.club):'Independent'}, ${cls().short}${C.medals.some(Boolean)?`<em>${C.medals.map((n,i)=>n?`<i class="medal m${3-i}"></i>${n}`:'').join(' ')}</em>`:''}</span></div></div>`+radar()+advBars()+skillBars()+chemBar()+`<div class="fresh"><b>Freshness</b><i>${C.fresh}</i><span><u class="${tired?'lowbar':''}" style="width:${C.fresh}%"></u></span><small>${tired?'Too tired to learn much. Rest a week.':`+${weekFresh()} comes back each week`}</small></div>`;
 $('hnav').innerHTML=[['hkit','shop','Shop'],['hsetup','bench','Setup'],['hskill','foc','Skills'],['hcoach','coach','Coaches'],['hteams','team','Teams'],['hriv','vs','Rivals'],['hclass',cls().icon,'Class'],['hstand','league','Standings'],['htravel','travel','Away'],['hworld','world','World'],['hstat','stats','Stats'],['hboard','board','Leaderboard'],['hlook','look','Look']].map(([id,i,t])=>`<button id="${id}">${ic(i)}<span>${t}</span>${id==='hworld'&&C.challenge||id==='hteams'&&C.offer?'<em aria-label="Something new">1</em>':''}</button>`).join('');
 $('hweek').innerHTML=challengeHTML()+(ev?eventCard(ev):`<h2>What’s the plan?</h2><p>${esc(C.news)||`Next up: ${evAt(nx).name} in ${plural(nx-C.week,'week')}.`}</p>`)
  +(ev&&C.news?`<p class="news">${esc(C.news)}</p>`:'')+offerHTML()
  +(co?`<div class="tip">${portrait(co.face)}<p><b>${co.name}</b> ${TIP[weakest(1)[0]]}</p></div>`:'')
  +`${focusHTML()}${C.extra===C.season*100+C.week?'<p class="news">Second session of the week.</p>':''}<h3>Train${ev?' instead':''}${co?` with ${co.name}`:''}</h3><div class="grid">${ORDER.map(k=>`<button data-t="${k}" data-k="${k}">${ic(k)}<b>${STAT[k]}</b><span>now ${Math.round(C.stats[k])}, up to +${gainOf(k,1).toFixed(1)}</span></button>`).join('')}</div>${developHTML()}${honeHTML()}<h3>Or spend the week on</h3><div class="grid three">${plannerOpen()?`<button id="hpilot" class="wide">${ic('book')}<b>Week planner</b><span>Run open weeks by routine</span></button>`:''}<button id="hwork">${ic('work')}<b>Extra shifts</b><span>Earn ${cash(WAGE())}</span></button><button id="hrest">${ic('rest')}<b>Rest</b><span>+45 freshness</span></button>${canTakeOff()?`<button id="hoff" class="wide">${ic('rest')}<b>Take the year off</b><span>Train on your own schedule, with no matches</span></button>`:''}<button id="hcold" class="wide">${ic('peak')}<b>Cold bore</b><span>Mini game, prize money</span></button>${co?`<button id="hlesson" class="wide"${C.money<coachFee(co)?' disabled':''}>${ic('lesson')}<b>Private lesson</b><span>${cash(coachFee(co))} with ${co.name.split(' ')[0]}</span></button>`:''}</div>`;
 $('cal').innerHTML=trail();
 const tt=tourTable(),ct=clubTable();
 $('hgoal').textContent=[tier().goal,posOf(tt)?`Season tour: ${ordinal(posOf(tt))}.`:'',onTeam()&&posOf(ct)?`Club league: ${ordinal(posOf(ct))}.`:'',...C.leagues.map(g=>`${defOf(g).name}: ${begun(g)?`${ordinal(placeIn(g))}, ${plural(g.me,'point')}`:'not started'}.`)].filter(Boolean).join(' ');
 on('hmenu',title);on('hskill',()=>skillsDlg(0));on('htravel',()=>travelDlg());on('hpilot',pilotDlg);on('hrig',()=>rigMatch(ev));
 $('hweek').querySelectorAll('[data-hone]').forEach(b=>b.onclick=()=>{audio();hone(b.dataset.hone)});
 $('hnav').classList.remove('few');on('hoff',offDlg);on('hboard',bdDlg);
 on('hmenu',title);on('hworld',()=>worldDlg(0));on('hpartner',partnerTrain);on('dnow',startDefence);$('hweek').querySelectorAll('[data-fo]').forEach(b=>b.onclick=()=>{audio();C.focus=C.focus===b.dataset.fo?null:b.dataset.fo;saveC();$('hweek').querySelectorAll('[data-fo]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.fo===C.focus))});on('hkit',kit);on('hcoach',coachDlg);on('hteams',teamsDlg);on('hclass',classDlg);on('hstand',()=>standDlg());on('hstat',()=>statsDlg());on('hlook',()=>lookDlg(0));on('hsetup',setupDlg);on('hriv',()=>rivalsDlg());on('hhome',homework);on('heve',evening);if($('hauto'))on('hauto',()=>autoRound(ev));if($('hlesson'))on('hlesson',lesson);on('henter',()=>enter(ev));on('hcold',()=>{cbCareer=true;menu()});bindOffer();
 on('hwork',()=>{C.money+=WAGE();C.fresh=clamp(C.fresh-tire(14),0,100);endWeek('You worked extra shifts and put the money in the kit jar.')});on('hrest',()=>{C.fresh=clamp(C.fresh+45,0,100);endWeek('A quiet week. Your shoulders thank you.')});
 $('hweek').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{audio();train(b.dataset.t)});$('hweek').querySelectorAll('[data-combo]').forEach(b=>b.onclick=()=>{audio();combo(b.dataset.combo)});if($('hsquad'))on('hsquad',squadTrain);
 layout();$('hub').scrollTop=0;const n=$('cal').querySelector('.now');$('cal').scrollLeft=n.offsetLeft-$('cal').clientWidth/2+30;
 if(C.off){offHub();return}
 if(C.reg==null)regionDlg(0,(r,s)=>{C.reg=r;C.sub=s;C.nm=namesOf(C);saveC();hub()}); // careers from before regions
 else if(C.picked!==C.season){if(choices()>1)classDlg(true);else{C.picked=C.season;saveC()}}
}
const WAGE=()=>55+C.tier*15;
function nextWeek(news){const ev=evAt(C.week),lines=[news];
 if(ev&&!(C.week in C.done))lines.push(missedEvent(ev));
 C.money+=tier().pay+grant()+PSHOP[tu('pshop')];for(const q of staffOf())if(C.staff.includes(q.id))C.money=Math.max(0,C.money-coachFee(q));
 const co=coachNow();if(co){if(C.money>=co.pay)C.money-=co.pay;else{C.coach=null;lines.push(`You couldn’t pay ${co.name}, who has left.`)}}
 if(co&&C.coach){const was=C.bond;C.bond=clamp(C.bond+1,0,12);if(was<12&&C.bond===12)lines.push(`You and ${co.name} are fully bonded. You can keep them for good from Coaches.`)}else C.bond=0;
 if(onTeam()){const t=teamOf();if(t.dues>0&&C.money<duesOf(t)){lines.push(`You couldn’t cover the dues at ${C.club}, so you’re back at your home club.`);joinTeam(TEAMS[0])}else C.money-=duesOf(t);
  if(tu('troom')<2&&C.trained!==C.week&&C.chem>40&&!(soc('charm')>=60&&C.week%2))C.chem--}
 if(C.sponsor){C.money+=C.sponsor.pay;if(--C.sponsor.left<=0){lines.push(`Your ${C.sponsor.n} sponsorship has ended.`);C.sponsor=null}}
 if(C.offer&&--C.offer.left<=0)C.offer=null;
 synergyTick();weeklyClub();lines.push(challengeTick());
 C.news=lines.filter(Boolean).join(' ');C.fresh=clamp(C.fresh+weekFresh(),0,100);
 driftRivals();const pops=newUnlocks();saveC();
 const advance=()=>{if(C.week>=C.plan.length){seasonEnd();return}C.week++;saveC();hub()},happen=()=>{if(!rivalCalls(advance))rollEvent(advance)};
 if(PILOT){PILOT.notes.push(...pops);happen()}
 else if(pops.length){openDlg(`<h2 id="dt">New ground</h2>${pops.map(m=>`<p>${m}</p>`).join('')}${acts([['go','Good']])}`,'go');on('go',happen)}else happen()}
function train(k){const d=DRILL[k];
 openDlg(`<h2 id="dt">${STAT[k]}</h2><p>${d.proText}</p><p>Do it well for up to +${gainOf(k,1).toFixed(1)}. Leave it to routine practice and you get +${gainOf(k,.25).toFixed(1)}.</p>${keysHelp({nofire:k==='c'})}${acts([['go','Do the drill'],['auto','Routine practice'],['no','Back']])}`,'go');$('no').dataset.esc=1;
 const learn=m=>{const g=gainOf(k,m);C.stats[k]=clamp(C.stats[k]+g,1,statCap());C.fresh=clamp(C.fresh-tire(18),0,100);return g};
 on('no',hub);on('auto',()=>{const g=learn(.25);endWeek(`Routine ${STAT[k].toLowerCase()} practice. +${g.toFixed(1)}.`)});
 on('go',()=>{const st={...d.pro,venue:C.tier?'club':'hall',ring:ringNow(),quit:()=>{shut();hub()},quitText:'Leave the drill',done:r=>{const m=clamp(d.mark(r,false),0,1),old=C.stats[k],g=learn(m);saveC();
   openDlg(`<h2 id="dt">${STAT[k]} drill</h2><div class="res"><div><div class="big">${Math.round(m*100)}</div><div>out of 100</div></div><div>${bars({...C.stats},{[k]:g})}</div></div>${acts([['go','On to next week']])}`,'go');on('go',()=>endWeek(`${STAT[k]} went from ${Math.round(old)} to ${Math.round(C.stats[k])}.`))}};
  st.opt={F:feel(),pressure:d.press||0,arms:60+.4*C.fresh};begin(st,st.opt);shut()})}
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
 ${nx?`<p class="perk"><b>${nx[0]}</b> ${itemFx(q,lv+1)}</p>${lock?`<p class="lock">${lock}</p>`:''}<footer><span>${cash(nx[1])}</span><button class="${can?'go':'alt'}" data-b="${q.id}" aria-label="Buy ${nx[0]} for ${cash(nx[1])}"${can?'':' disabled'}>${lock?'Locked':'Buy'}</button></footer>`:'<p class="perk">Best there is.</p>'}
 ${lv<max-1?`<p class="last">Last level: ${q.ups[max-1][0]}, for ${trophyText(q)}</p>`:''}</article>`}
function kit(){
 const [have,all]=ownedOf(KIT),list=KIT.filter(q=>q.shelf===SHELVES[shelf]);
 openDlg(`<h2 id="dt">Shop</h2><p class="purse">You have <b>${cash(C.money)}</b></p><div class="progress"><span>${have} of ${all} upgrades owned</span><div><u style="width:${100*have/all}%"></u></div></div>${bulkHTML()}${tabsHTML(SHELVES.map(s=>{const [a,b]=ownedOf(KIT.filter(q=>q.shelf===s));return `${s} <small>${a}/${b}</small>`}),shelf)}<div class="cards">${list.map(shopCard).join('')}</div>${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;
 on('no',hub);on('bulk',bulkBuy);bindTabs(i=>{shelf=i;kit()});
 $('dlg').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const q=KIT.find(x=>x.id===b.dataset.b),nx=q.ups[C.gear[q.id]];if(!nx||lockOn(q)||C.money<nx[1])return;C.money-=nx[1];C.gear[q.id]++;justBought=q.id;roomSide=BAY.some(s=>s[0]===q.id)||RIFLEPARTS.includes(q.id)||q.id==='mat'?0:1;playSound('bolt');saveC();keepScroll(kit)})}

const OFFER=['','Your home club has a locker with your name on it, and other teams will take you too. They pay $40 a week and their coach will run your training.','The national squad called. $120 a week, squad coaching, and no entry fees at standard difficulty.','You’re on the world circuit. $260 a week, and the best ranges there are.'];
function seasonEnd(){
 const L=C.log.filter(q=>q.s===C.season),up=C.up&&C.tier<3,last=C.tier,wrap=seasonWrap();
 const moved=applyMove();C.season++;C.age++;(C.squad||[]).forEach(m=>m.k=clamp(m.k+3,30,98));C.week=1;C.done={};C.plan=BASEPLAN.slice();C.leagues=[];C.fresh=100;C.up=false;if(up)C.tier++;C.news=[up?OFFER[C.tier]:`Season ${C.season}. ${tier().goal}`,moved].filter(Boolean).join(' ');ensureClub();saveC();
 go('hub');mood=tier().mood;layout();
 openDlg(`<h2 id="dt">Season ${C.season-1} is over</h2>${wrap}${L.length?`<ul class="log">${L.map(q=>`<li><b>${esc(q.e)}</b><span>${q.p?ordinal(q.p):`Club ${ordinal(q.tp)}`}, ${q.cls==='bia'?raceTime(q.a)+' a loop':q.a.toFixed(2)+' a shot'}</span></li>`).join('')}</ul>`:'<p>You didn’t shoot a match this season.</p>'}${moved?`<p><b>${moved}</b></p>`:''}<p>${up?OFFER[C.tier]:last===3?C.champ?`World champion, ${plural(C.champ,'time')} over. They’ll all be coming for you next year.`:'The title is still out there.':`You stay ${last?'at the same level':'independent'} for now. ${TIERS[last].goal}`}</p>${acts([['go',`Start season ${C.season}`]])}`,'go',true);on('go',hub);
}

/* ---------- Advanced proficiencies and squad sessions ---------- */
const ADV={hold:'Hold',position:'Position',ski:'Skiing'},ADVNOTE={hold:'steadier at long range',position:'balanced across stances',ski:'faster loops in biathlon'};
const unlocked=k=>classOpen({hold:'r50',position:'p3',ski:'bia'}[k]);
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
 chk('d50',classOpen('r50'),'Your control is sharp enough for 50 m rifle. You can pick it when next season starts. Hold work is on your week planner.');
 chk('d300',classOpen('r300'),'Your control now holds all the way to 300 m. The long range class is open to you from next season.');
 chk('p3',classOpen('p3'),'Your breathing is strong enough for three positions. You can pick it when next season starts. Position work is on your week planner.');
 chk('bia',classOpen('bia'),'You’re fit enough for biathlon. You can pick it when next season starts. Train your skiing with Ski intervals.');
 for(const i of [1,2,3])chk('sc'+i,circuitOpen(i),`The ${CIRCUIT[i].name.toLowerCase()} is open to you: harder matches, better team perks and stronger club upgrades. Look under World.`);
 chk('auto',autoOpen(),'Auto sight-in is open. Your rig can now set and correct your sights in matches. Switch it on or off under Setup.');
 for(const m of MODS)chk('m'+m.id,modOpen(m.id),`Rig add-on open: ${m.name}. ${m.text}`);
 chk('plan',plannerOpen(),'The week planner is open. Set a routine and it will run your open weeks.');
 out.push(...newTechs());skiFloor();
 return out}
const developHTML=()=>{const combos=Object.keys(COMBO).filter(unlocked);
 return `<h3>Develop</h3><div class="grid">${combos.map(k=>`<button data-combo="${k}">${k==='ski'?ic('ski'):''}<b>${COMBO[k].name}</b><span>${ADV[k]} ${Math.round(C.adv[k])}, up to +${gainAdv(k,1).toFixed(1)}</span></button>`).join('')}${partner()?`<button id="hpartner">${ic('vs')}<b>Train with ${esc(NAMES[partner().i].split(' ')[0])}</b><span>A rival who became a partner</span></button>`:''}${onTeam()?`<button id="hsquad">${ic('team')}<b>Squad session</b><span>Builds chemistry with ${esc(C.club)}</span></button>`:''}<button id="hhome">${ic('intel')}<b>Range homework</b><span>Intel ${Math.floor(soc('intel'))}</span></button><button id="heve">${ic('charm')}<b>Clubhouse evening</b><span>Charm ${Math.floor(soc('charm'))}</span></button></div>`};
function combo(key){const d=COMBO[key];
 openDlg(`<h2 id="dt">${d.name}</h2><p class="said">${d.sub}</p><p>${d.text}</p>${keysHelp({nofire:!d.puff})}${acts([['go','Do the session'],['auto','Routine practice'],['no','Back']])}`,'go');$('no').dataset.esc=1;
 const learn=m=>{const ga=gainAdv(key,m);C.adv[key]=clamp(C.adv[key]+ga,0,statCap());const gain={};for(const x of d.trains){const g=gainOf(x,m*.5);C.stats[x]=clamp(C.stats[x]+g,1,statCap());gain[x]=g}C.fresh=clamp(C.fresh-tire(18),0,100);return {ga,gain}};
 on('no',hub);on('auto',()=>{const {ga}=learn(.3);endWeek(`Routine ${d.name.toLowerCase()}. ${ADV[key]} +${ga.toFixed(1)}.`)});
 on('go',()=>{const st=d.drill();st.career=1;st.venue=key==='ski'?'snow':venueFor();if(key==='ski')st.pal='winter';st.ring=ringNow();st.quit=()=>{shut();hub()};st.quitText='Leave';st.done=r=>{const m=clamp(d.mark(r),0,1),{ga,gain}=learn(m);saveC();
   openDlg(`<h2 id="dt">${d.name}</h2><div class="res"><div><div class="big">${Math.round(m*100)}</div><div>out of 100</div></div><div>${advBars({[key]:ga})}${bars(C.stats,gain)}</div></div>${acts([['go','On to next week']])}`,'go');on('go',()=>endWeek(`${ADV[key]} +${ga.toFixed(1)}.`))};
  st.opt={F:feel(),pressure:d.puff?.3:0,puff:d.puff||0,arms:60+.4*C.fresh};begin(st,st.opt);shut()})}
function squadTrain(){ensureClub();const best=Math.max(...C.squad.map(m=>m.k)),weak=weakest(2),up=Math.round(10*teamOf().rate*(1+gearFx('chem')/100)*charmX());
 openDlg(`<h2 id="dt">Squad session</h2><p>You train with ${C.squad.map(m=>esc(m.n)).join(' and ')} at ${esc(C.club)}. A stronger squad pulls you along, and the time together tightens your chemistry.</p><p>Today it falls on your weakest: ${weak.map(k=>STAT[k].toLowerCase()).join(' and ')}.</p>${acts([['go','Train with the squad'],['no','Back']])}`,'go');$('no').dataset.esc=1;
 on('no',hub);on('go',()=>{const gain={};for(const k of weak){const g=gainOf(k,.55)*(.7+best/160)*teamOf().train;C.stats[k]=clamp(C.stats[k]+g,1,statCap());gain[k]=g}C.chem=clamp(C.chem+up,0,100);C.squad.forEach(m=>m.k=clamp(m.k+.4,30,98));C.trained=C.week;C.fresh=clamp(C.fresh-tire(16),0,100);saveC();
  openDlg(`<h2 id="dt">Squad session</h2><p>Good work with the squad. Chemistry is now ${C.chem}.</p>${bars(C.stats,gain)}${acts([['go','On to next week']])}`,'go');on('go',()=>endWeek('A session with the squad.'))})}

/* ---------- Cold bore, the mini game ---------- */
let cbCareer=false,freeD=300,freeW='light';
const NEED=[0,0,1,1,2,2,0],PAYOUT=[0,40,70,120],AGAIN=[0,15,30,50],CBSTAT={breathe:'b',dial:'c',flags:'e',steel:'s',cold:'s',match:'c'};
const openTo=i=>!cbCareer||C.tier>=NEED[i];
function menu(){
 shut();stage=null;run=null;mood=cbCareer?tier().mood:'morning';go('menu');
 $('cbtext').textContent=cbCareer?`Mountain weekends run on your own proficiencies. A first medal pays up to $${PAYOUT[3]}, and a stage takes your week.`:'A mountain rifle range, six stages, 100 to 600 meters. Breathe, read the wind, and squeeze.';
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
 openDlg(`<h2 id="dt">${st.name}</h2><div class="res"><canvas id="plot"></canvas><div><div class="big">${big}</div><div>${line}</div><div class="med">${m?`<i class="medal m${m}"></i>${['','Bronze','Silver','Gold'][m]}`:'No medal yet'}${rec&&prev?', new best':''}</div>${next!=null?`<div>${['Bronze','Silver','Gold'][m]} takes ${next}${st.steel?' plates':''}.</div>`:''}</div></div><p>${note}</p>${extra}${cbCareer?acts([['cbnext','On to next week']]):m&&nx?acts([['next',`Next: ${nx.name}`],['again','Shoot again'],['back','Back to stages']]):acts([['again','Shoot again'],nx&&['next',`Next: ${nx.name}`],['back','Back to stages']])}`,cbCareer?'cbnext':m&&nx?'next':'again');
 drawMini($('plot'),g);on('again',()=>{begin(st,st.opt);shut()});on('next',()=>brief(nx));on('back',menu);on('cbnext',()=>endWeek(m?`${['','Bronze','Silver','Gold'][m]} on the mountain.`:'The mountain won this weekend.'));
}

/* ---------- Boot ---------- */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({at:scr==='hub'||scr==='play'&&C&&C.kid==null&&(stage?.venue||stage?.career||cbCareer)?'hub':scr==='make'&&C?.kid!=null||scr==='play'&&stage?.venue?'kid':scr==='menu'||scr==='play'?'menu':'title',cbCareer,freeD,freeW,draft}));
function boot(d){d=d||{};setSound(sound);if(d.freeD)freeD=d.freeD;if(d.freeW)freeW=d.freeW;if(d.draft)draft=d.draft;
 if(d.at==='hub'&&C&&C.kid==null)hub();else if(d.at==='kid'&&C&&C.kid!=null)kidHub();else if(d.at==='menu'){cbCareer=!!d.cbCareer&&!!C&&C.kid==null;menu()}else title();
 requestAnimationFrame(loop)}
hot?.ready?hot.ready(boot):boot(hot?.data);
document.fonts?.ready.then(()=>{if(run)drawMini()});
