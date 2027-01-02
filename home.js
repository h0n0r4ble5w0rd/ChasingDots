// The club house: what day it is, what's coming, the free days before it, and four places to go

/* ---------- Four groups to do things in, and one that's only for reading ---------- */
const GROUPS={
 gear:{name:'Gear',icon:'shop',pages:[['kit','Shop',()=>kit()],['setup','Setup',()=>setupDlg()],['room','Your room',()=>roomDlg()],['look','Look',()=>lookDlg()]]},
 shooter:{name:'Shooter',icon:'person',pages:[['skills','Techniques',()=>skillsDlg()],['class','Disciplines',()=>classDlg(false),1]]},
 people:{name:'People',icon:'people',pages:[['coach','Coaches',()=>coachDlg()],['rivals','Rivals',()=>rivalsDlg(),1],['sponsors','Sponsors',()=>sponsorDlg(),1]]},
 team:{name:'Team',icon:'team',pages:[['teams','Team',()=>teamsDlg(),1]]},
 world:{name:'World',icon:'world',pages:[['world','Scene and titles',()=>worldDlg(),1],['travel','Away meets',()=>travelDlg(),1],['leagues','Private leagues',()=>leaguesDlg(),1],['double','Double Duty',()=>ddPage(),1]]},
 multi:{name:'Multiplayer',icon:'vs',pages:[['versus','Multiplayer',()=>versusDlg()]]},
 // only for reading: it sits in the top bar, apart from the six things you do
 records:{name:'Records',icon:'stats',view:1,pages:[['stats','Stats',()=>statsDlg()],['stand','Standings',()=>standDlg(),1],['board','Leaderboard',()=>bdDlg()]]}};
ICON.people='M8 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6M2 20c0-4 2.5-6 6-6s6 2 6 6M17 6a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M16 14c3.500-.5 6 1.500 6 5';
ICON.person='M12 3a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7';
const pagesOf=g=>GROUPS[g].pages.filter(p=>!isLocked(p[0])&&!((C.off||C.jr)&&p[3])&&!(C.jr&&(p[0]==='kit'||p[0]==='setup'))); // only what you've earned; nothing to do with competing during a year off; juniors buy from the junior kit
const lastPage={};
function openGroup(g){const L=pagesOf(g),p=L.find(q=>q[0]===lastPage[g])||L[0];
 if(!p)return;
 if(g==='world'&&C.challenge&&!C.off)worldDlg(1);else if(g==='team'&&C.offer&&!C.off)teamsDlg(1);else if(g==='people'&&!C.off&&dealsHTML())sponsorDlg();else p[2]()}
// the row of neighboring pages at the top of a page
function secBar(id){
 const g=Object.keys(GROUPS).find(k=>GROUPS[k].pages.some(p=>p[0]===id)),h=$('dt');if(!g||!h)return;lastPage[g]=id;$('dlg').dataset.page=id;
 const L=pagesOf(g);if(L.length<2)return;
 h.insertAdjacentHTML('beforebegin',`${GROUPS[g].view?'<p class="viewonly">Just for reading</p>':''}<nav class="secs" aria-label="${GROUPS[g].name}">${L.map(p=>`<button type="button" data-sec="${p[0]}"${p[0]===id?' aria-current="page"':''}>${p[1]}</button>`).join('')}</nav>`);
 $('dlg').querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{audio();L.find(p=>p[0]===b.dataset.sec)[2]();$('veil').scrollTop=0})}

/* ---------- Click the gray to leave ---------- */
const exitDlg=()=>$('dlg').querySelector('[data-esc]')?.click();
{let down=false;const v=$('veil');
 v.addEventListener('pointerdown',e=>down=e.target===v&&e.offsetX<v.clientWidth);
 v.addEventListener('click',e=>{if(e.target===v&&down){audio();exitDlg()}down=false});
 $('vexit').onclick=()=>{audio();exitDlg()}}

/* ---------- The calendar: the next ten days on the front page, the whole season a tap away ---------- */
const lastDay=e=>e.day+(e.kind==='fix'?e.days:e.len)-1+(e.trip||0);
const listed=()=>C.cal.map(x=>({x,e:evAt(x),p:C.done[x.d]}));
function weekHTML(){
 const ahead=listed().filter(q=>q.p==null),cells=[];
 for(let d=C.day;d<C.day+10;d++){
  const q=ahead.find(({e})=>d>=e.day-(e.trip||0)&&d<=lastDay(e)),road=q&&(d<q.e.day||d>lastDay(q.e)-(q.e.trip||0));
  cells.push(`<i class="${d>SEASON?'none':q?road?'road':q.e.kind:''}${d===C.day?' now':''}" title="Day ${d}${q?`: ${road?'travel for the ':''}${esc(q.e.name)}`:d>SEASON?'':': free'}">${d>SEASON?'':d}</i>`)}
 const n=ahead.find(q=>q.e.day>=C.day);
 return `<button type="button" class="week" id="hcal" aria-label="Open the season calendar.${n?` Next: ${esc(n.e.name)}, day ${n.e.day}.`:''}"><span>${cells.join('')}</span><b>Calendar</b></button>`}
function calendarDlg(){
 if(C.off)return;
 const all=listed(),ahead=all.filter(q=>q.p==null||q.p===0&&q.x.k>=31&&q.e.day>=C.day),behind=all.filter(q=>!ahead.includes(q));
 const row=({x,e,p},can)=>`<li class="${e.kind}${p===0?' skipped':''}"><i></i><div><b>${esc(e.name)}</b><span>Day ${e.day}${lastDay(e)>e.day?` to ${lastDay(e)}`:''}.${e.name.startsWith(kindName(e))&&!e.host?'':` ${kindName(e)}${e.host?` in ${e.host}`:''}.`}</span></div>${can?`<button type="button" class="alt" data-cal="${x.d}" aria-label="${p===0?'Put back':'Skip'} ${esc(e.name)} on day ${e.day}">${p===0?'Put back':'Skip'}</button>`:`<em>${p?ordinal(p):p===0?'Skipped':e.day<=C.day?'Today':`In ${plural(e.day-C.day,'day')}`}</em>`}</li>`;
 let free=C.day;const out=[];
 for(const q of ahead){const on=q.p==null,first=q.e.day-(q.e.trip||0);
  if(on&&first>free)out.push(`<li class="gap">${plural(first-free,'free day')}</li>`);
  out.push(row(q,q.x.k>=31&&q.e.day>=C.day));if(on)free=Math.max(free,lastDay(q.e)+1)}
 if(SEASON>=free)out.push(`<li class="gap">${plural(SEASON+1-free,'free day')} to finish the season</li>`);
 openDlg(`<h2 id="dt">Season ${C.season} calendar</h2><p>Day ${Math.min(C.day,SEASON)} of ${SEASON}. ${temperOf().name}.</p><ul class="agenda">${out.join('')}</ul>${behind.length?`<h3>Behind you</h3><ul class="agenda">${behind.reverse().map(q=>row(q)).join('')}</ul>`:''}${acts([['no','Back to the season']])}`,'no',true);
 $('no').dataset.esc=1;on('no',hub);
 $('dlg').querySelectorAll('[data-cal]').forEach(b=>b.onclick=()=>{audio();const d=+b.dataset.cal;if(C.done[d]===0)delete C.done[d];else C.done[d]=0;saveC();playSound('click');keepScroll(calendarDlg)})}

const kindName=ev=>ev.kind==='fix'?'Season activity':ev.kind==='open'?'Open match':ev.kind==='team'?ev.stage?'Team championship':'Local series':ev.kind==='league'?'Private league':'Season tour';

/* ---------- The competition ahead, or the one you're at ---------- */
function eventHTML(ev){
 const now=!!evNow();if(ev.kind==='fix'&&now)return fixHTML(ev);
 const length=`${ev.len>1?`Days ${ev.day} to ${ev.day+ev.len-1}`:`Day ${ev.day}`}${ev.trip?', plus travel':''}.`;
 if(!now){const left=ev.day-C.day;return `<div class="event soon ${ev.venue}${ev.kind==='team'?' teamev':''}"><p class="when">Next up, in ${plural(left,'day')}</p><h2>${ev.name}</h2><p>${length}${ev.kind==='fix'||ev.kind==='open'?' Optional.':''}${ev.host?` ${ev.host}.`:''}${ev.kind!=='fix'?` Overall ${fieldOvr(ev)}.`:''}${ev.prize[0]?` Winner ${cash(ev.prize[0])}.`:''}</p></div>`}
 const bia=isBia(),what=bia?`${ev.bouts} shooting bouts and ${ev.bouts+1} ski loops`:`${shotsFor(ev)} shots for score`,sa=ev.lg?seasonAvg():null,
  body=ev.kind==='team'?`${what} for ${esc(C.club)}, against ${ev.field-1} other clubs. ${TEAMROUNDS[ev.stage].goal}`
  :`${what} against ${ev.field-1}${ev.final&&!bia?' and a final':''}. Overall ${fieldOvr(ev)}. Winner ${cash(ev.prize[0])}.${ev.up&&stageOf()<5?` Top ${upNeed()} moves you up.`:''}${ev.lg&&begun(ev.lg)?` League: ${ordinal(placeIn(ev.lg))}.`:''}`;
 return `<div class="event ${ev.venue}${ev.kind==='team'?' teamev':''}"><p class="when">Today: ${kindName(ev).toLowerCase()}, ${cls().name}${VERSION[hardLv()]}</p><h2>${ev.name}</h2><p>At ${esc(rangeFor(ev.land))}. ${body} ${length}</p>${ev.land&&farness(ev.land)?`<p class="cond">${condHTML(ev.land)}</p>`:''}<div class="eacts"><button class="go" id="henter"${C.money<ev.fee?' disabled':''}>${C.money<ev.fee?`Entry is ${cash(ev.fee)}`:ev.fee?`Enter for ${cash(ev.fee)}`:ev.lg?'Shoot it yourself':ev.kind==='team'?'Shoot for the club':'Enter the match'}</button>${rigCan(ev)?`<button class="alt" id="hrig"${seasonAvg()&&C.money>=ev.fee?'':' disabled'}>${seasonAvg()?`Rig shoots it, ${avgText(seasonAvg().v)}`:'Rig matches need one shot by you'}</button>`:''}${ev.lg?`<button class="alt" id="hauto"${sa&&C.money>=ev.fee?'':' disabled'}>${sa?`Auto-fire at ${avgText(sa.v)}`:'Auto-fire'}</button>`:''}<button class="alt" id="hskip">${ev.kind==='team'?'Send a reserve':ev.kind==='open'?'Skip it':'Sit this one out'}</button></div>${ev.lg?`<p class="hint">${sa?'Auto-fire is easier on you, but teaches nothing.':`Auto-fire opens after a ${cls().short} match.`}</p>`:''}</div>`}
function sitOut(ev){const text=missedEvent(ev);C.done[ev.day]=0;passDays(Math.max(1,ev.day+ev.len-C.day),text)}

/* ---------- Filling the free days ---------- */
const pairs=()=>CORE.flatMap(k=>[k,TASKS[k].also]); // each core drill beside the position it helps
const TIMETABS=()=>[['Training',[...pairs(),'intel','charm']],['With others',[onTeam()&&'squad',onTeam()&&!C.off&&'duty',onTeam()&&'night',!C.off&&partner()&&'partner','lesson',!C.off&&!isLocked('sponsors')&&'pitch']],['Rest and work',['rest',confOf()<BASICS_TOP&&'basics','work',C.off?'camp':'cold',!C.off&&'off']]].map(([n,L])=>[n,L.filter(Boolean).map(actOf).filter(Boolean)]);
const VERB={rest:'Rest',basics:'Go',duty:'Go',night:'Go',work:'Work',cold:'Play',charm:'Go',intel:'Study',pitch:'Go',camp:'Go',off:'Look'};
let timeTab=0;
function freshHTML(){
 const f=C.fresh,tired=f<30;
 return `<div class="freshline${tired?' tired':''}"><b>Freshness ${f}</b><span><u style="width:${f}%"></u></span><small>${tired?'Too tired: training pays about half and your arms give out sooner. Rest first.':f<55?`Getting tired. Under 30, training pays about half. A rest day brings back ${REST}.`:'Rested, so training pays in full. Training and shifts wear this down.'}</small></div>`}
function timeHTML(){
 const free=freeDays(),e=mustEv(),opt=nextFix()?evAt(nextFix()):null;
 const sim=simOpen()?'<button class="alt" id="hsim">Sim the season</button>':'';
 if(!free)return `<h2>No free days</h2><p>${e?'Training opens again once the competition is over.':'The season is done.'}</p>${freshHTML()}${sim?`<div class="quick">${sim}</div>`:''}`;
 const tabs=TIMETABS(),acts_=tabs[timeTab][1],range=a=>{const lo=daysOf(a,0),hi=daysOf(a,2);return lo===hi?plural(lo,'day'):`${lo} to ${hi} days`};
 const first=!C.off&&!C.tut.first;
 return `<div class="freehead"><h2>Plan your days</h2><p><b>${free} free ${free===1?'day':'days'}</b> ${C.off?'before you’re back competing':e?`before ${e.trip?'you leave for':'the'} ${e.name}`:'until the season ends'}${opt&&!C.off&&opt.day-C.day<free?`. ${opt.name} in ${plural(opt.day-C.day,'day')}, if you want it`:''}.</p></div>
 ${freshHTML()}
 <div class="quick"><button class="alt" id="hrest">Rest a day</button><button class="alt" id="hskipfree">${e?opt&&!C.off&&opt.day-C.day<free?`Rest until day ${opt.day}`:'Rest until then':C.off?'Rest out the year':'Rest out the season'}</button>${plannerOpen()?'<button class="alt" id="hpilot">Planner</button>':''}${sim}</div>
 ${first?'<p class="starthere">Start here: Breathing, below.</p>':''}
 <div class="seg" role="tablist" aria-label="Ways to spend days">${tabs.map(([n],i)=>`<button role="tab" data-tt="${i}" aria-selected="${i===timeTab}">${n}</button>`).join('')}</div>
 ${timeTab?`<div class="grid">${acts_.map(tile).join('')}</div>`:`<div class="grid pairs"><p class="colhead">Core</p><p class="colhead">Position</p>${acts_.filter(a=>ORDER.includes(a.id)).map(tile).join('')}</div>
 <p class="colhead">Off the range</p><div class="grid">${acts_.filter(a=>!ORDER.includes(a.id)).map(tile).join('')}</div>`}${timeTab===1&&!C.off?focusHTML():''}`;
 function tile(a){const need=daysOf(a,0)>free;return `<button data-a="${a.id}"${ORDER.includes(a.id)?` data-k="${a.id}"`:''}${need?' disabled':''}>${ic(a.icon)}<b>${a.name}</b><span>${a.value()}</span><em>${a.id==='off'?'A whole season':need?`Needs ${plural(daysOf(a,0),'day')}`:range(a)}</em>${need?'':`<i class="do">${VERB[a.id]||'Train'}</i>`}</button>`}}
function bindTime(){
 $('htime').querySelectorAll('[data-tt]').forEach(b=>b.onclick=()=>{audio();timeTab=+b.dataset.tt;playSound('click');$('htime').innerHTML=timeHTML();bindTime();$('htime').querySelector(`[data-tt="${timeTab}"]`).focus({preventScroll:true})});
 $('htime').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{audio();sessionDlg(b.dataset.a)});
 $('htime').querySelectorAll('[data-fo]').forEach(b=>b.onclick=()=>{audio();C.focus=C.focus===b.dataset.fo?null:b.dataset.fo;saveC();$('htime').querySelectorAll('[data-fo]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.fo===C.focus))});
 on('hrest',()=>sessionDlg('rest'));on('hskipfree',restUp);on('hpilot',pilotDlg);on('hsim',simDlg)}

/* ---------- Your room: everything you own, on show ---------- */
function roomDlg(){
 openDlg(`<h2 id="dt">Your room</h2><p>Everything you own. Pick a piece to find it in the shop.</p><div id="hroom"></div>${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('room');on('no',hub);drawRoom()}

/* on a narrow screen the plan and the stats take turns */
let hubView='plan';
function showView(v){hubView=v;$('hub').dataset.view=v;$('hswitch').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))}

/* ---------- One plain suggestion, so nobody has to guess what to do ---------- */
function nextStep(){
 if(C.off)return null;
 const free=freeDays(),ev=evNow();
 if(ev)return ev.kind==='fix'?null:{text:'It’s match day. Enter when you’re ready.',go:'Show me',run:()=>{showView('plan');$('hnext').scrollIntoView({block:'center'});$('henter')?.focus()}};
 if(!free)return null;
 if(C.fresh<40)return {text:`You’re ${C.fresh<30?'worn out':'getting tired'}. A rest day brings back ${restGain()} freshness.`,go:'Rest a day',run:()=>sessionDlg('rest')};
 if(C.conf<30&&free>=2)return {text:`Your confidence is at ${C.conf}. A quiet session on the basics wins some back.`,go:'Back to basics',run:()=>sessionDlg('basics')};
 if(squadHere()&&C.chem<CHEMLOW&&free>=daysOf(actOf('squad'),0))return {text:`Chemistry at ${C.club} is down to ${C.chem}. Train with them before it costs you.`,go:'Squad session',run:()=>sessionDlg('squad')};
 const spare=KIT.find(q=>['rifle','jacket','sights'].includes(q.id)&&!C.gear[q.id]&&!lockOn(q)&&C.money>=priceOf(q.ups[0][1]));
 if(spare&&C.tut.first)return {text:`You can afford better kit: your first ${spare.name.toLowerCase()} upgrade.`,go:'Open the shop',run:()=>kit()};
 const id=nextDrill(),a=id&&actOf(id);
 if(!id)return {text:`Everything you can drill is at your cap of ${statCap()}. Match wins, strong scores and more seasons raise it.`,go:'See your numbers',run:()=>statsDlg(1)};
 if(a&&daysOf(a,0)<=free)return {text:full(id)?`Your proficiencies are at the cap, but ${SKILL[TASKS[id].skill]} still has room.`:`${STAT[id]} is your weakest proficiency. A drill would help most.`,go:`Train ${STAT[id].toLowerCase()}`,run:()=>sessionDlg(id)};
 return null}

// things that are costing you right now
function warnsHTML(){
 const L=[];
 if(C.ail)L.push(ailText());else if(!C.off&&C.idle>=3)L.push(`${C.idle} weeks without practice. You’re more likely to fall ill or get hurt.`);
 if(squadHere()&&C.chem<CHEMLOW)L.push(`Team chemistry is ${C.chem}. Below ${CHEMLOW} it works against you.`);
 if(ddWorn())L.push('Last year’s second season is still in your legs: fields are stronger and you recover more slowly.');
 return L.map(t=>`<p class="warn">${t}</p>`).join('')}

/* ---------- Season goals: three things to chase, drawn from the world seed so a reload brings the same ones ---------- */
const AIMS=[
 {id:'meets',need:()=>4+C.tier,text:n=>`Shoot ${n} matches`,count:()=>C.life.matches},
 {id:'podium',need:()=>2,text:n=>`Finish top 3 in ${n} matches`,count:()=>sum(C.medals)},
 {id:'tens',need:()=>20+15*C.tier,text:n=>`Shoot ${n} tens or better in matches`,count:()=>tallied(C,'x')},
 {id:'clean',need:()=>15+10*C.tier,text:n=>`Break ${n} clean shots: breath held, between heartbeats`,count:()=>tallied(C,'k')},
 {id:'best',need:()=>1,when:()=>C.life.best[C.cls]>0,text:(n,q)=>`Set a new best average in ${CLASSES[q.cls].name}`,count:q=>q.from&&(isRace(q.cls)?C.life.best[q.cls]<q.from:C.life.best[q.cls]>q.from)?1:0},
 {id:'duel',need:()=>1,when:()=>!isLocked('rivals'),text:()=>'Win a 1v1, under People then Rivals',count:()=>C.duels.w},
 {id:'range',need:()=>1,when:()=>!isLocked('travel')&&stamps()<20,text:()=>'Shoot at a range you haven’t visited, under World',count:()=>stamps()},
 {id:'sponsor',need:()=>1,when:()=>!isLocked('sponsors')&&C.sponsors.length<sponsorSlots(),text:()=>'Sign a sponsor, under People',count:()=>C.life.signed}];
const aimPay=()=>pays(paid([60,150,400,1000][C.tier]));
const aimDef=q=>AIMS.find(a=>a.id===q.id), aimGot=q=>clamp(q.id==='best'?aimDef(q).count(q):aimDef(q).count(q)-q.from,0,q.need);
function newAims(){
 const L=shuffled(AIMS.filter(a=>!a.when||a.when()),seeded(worldSeed(),'aims',C.season)).slice(0,3);
 C.aims={s:C.season,all:0,L:L.map(a=>({id:a.id,need:a.need(),cls:C.cls,from:a.id==='best'?C.life.best[C.cls]:a.count(),done:0}))}}
// pays out whatever has been met since the last look, then starts a new set when the season has turned
function checkAims(){
 if(!C||C.kid!=null||C.jr||C.off||C.dd||C.versus)return;
 const A=C.aims;
 // a new best is asked of the discipline you're shooting now: change discipline and the goal changes with you.
 // With no average there yet, your first match sets the mark to beat
 for(const q of A?.L||[])if(q.id==='best'&&!q.done){
  if(q.cls!==C.cls){q.cls=C.cls;q.from=C.life.best[C.cls]||0}
  else if(!q.from)q.from=C.life.best[q.cls]||0}
 if(A){for(const q of A.L)if(!q.done&&aimGot(q)>=q.need){q.done=1;const v=aimPay();C.money+=v;C.life.prize+=v;gainSoc('charm',.6);note(`Season goal met: ${aimDef(q).text(q.need,q)}. ${cash(v)}.`,0,'Goal')}
  if(!A.all&&A.L.length&&A.L.every(q=>q.done)){A.all=1;C.vouchers=Math.min(30,C.vouchers+1);note('All the season’s goals met. A shop voucher is yours.',0,'Goal')}}
 if(!A||A.s!==C.season)newAims();
 saveC()}
const aimsHTML=()=>{const A=C.aims;if(!A||C.off||C.dd)return'';const n=A.L.filter(q=>q.done).length;
 return `<details class="aims"${aimsOpen?' open':''}><summary><b>Season goals</b><span>${n} of ${A.L.length} met</span></summary><ul>${A.L.map(q=>`<li class="${q.done?'did':''}"><span>${aimDef(q).text(q.need,q)}</span><b>${q.done?'Done':q.need>1?`${aimGot(q)} of ${q.need}`:'Open'}</b></li>`).join('')}</ul><p>${cash(aimPay())} each, and a shop voucher for all of them.</p></details>`};
let aimsOpen=false;
function aimsOf(o){const A=o.aims;if(!A||!Array.isArray(A.L))return null;
 return {s:int1(A.s),all:A.all?1:0,L:A.L.filter(q=>q&&AIMS.some(a=>a.id===q.id)).slice(0,3).map(q=>({id:q.id,need:clamp(Math.round(+q.need)||1,1,999),cls:CLASSES[q.cls]?q.cls:'ar10',from:Number.isFinite(+q.from)?Math.max(0,+q.from):0,done:q.done?1:0}))}}
const int1=v=>clamp(Math.round(+v)||1,1,9999);

/* ---------- The screen ---------- */
const menuButton=()=>`<button id="hmenu" aria-label="Main menu">${ic('menu')}<span class="lbl">Menu</span></button>`; // only its icon on a narrow phone
ICON.menu='M4 7h16M4 12h16M4 17h16';
const recordsButton=()=>`<button id="hrec" aria-label="Records: your stats, standings and the leaderboard">${ic('stats')}<span class="lbl">Records</span><em class="on" hidden></em></button>`;
function hub(){
 if(!C.trait){storyScreen(hub);return} // careers from before stories pick theirs once
 if(C.jr){if(!C.jr.cr&&C.jr.w===1&&C.jr.y===1&&!C.jh.n){C.jr.cr=storyOf()?.allow||20;saveC()}jrHub();return}
 shut();stage=null;run=null;mood=tier().mood;go('hub');ensureClub();sweepFix();
 if(C.week<weekOf(C.day)){catchUp(arrive);return} // left in the middle of a day passing
 checkAims();
 if(seasonOver()){seasonEnd();return}
 if(C.off&&C.day>SEASON){offEnd(true);return}
 if(!C.learned.length){const L=newTechs();if(L.length){note(L.length>2?`You’ve learned ${L.length} techniques. See them under Shooter, then Techniques.`:L.join(' '),0,'Skills');saveC()}}
 const net=C.off?offIncome(C.off.fee):weekMoney(),hs=homeSub(),score=Math.floor(rating()),ev=nextEv();
 $('hbar').innerHTML=`${MARK}${crest(onTeam()?teamOf().col:[TOP[C.look.top][0],TOP[C.look.top][1]])}<div><b>${esc(C.name)}${legendTag()}</b><span>${C.title?`<i class="ext">${titleName(C.title)}. </i>`:''}Age ${C.age}<i class="ext">, ${tier().name.toLowerCase()}</i></span></div><button type="button" class="purse" id="hwallet" aria-label="Wallet"><b>${cash(C.money)}</b><span>${net?`${money(net)} a week`:C.off?'No income':'No sponsor'}</span></button>${hs?`<div class="where"><b>${hs.name}</b><span>${C.scene?CIRCUIT[C.scene].name:REGIONS[C.reg].name}</span></div>`:''}<div class="hbtns">${recordsButton()}${inboxButton()}${menuButton()}</div>`;
 const badge=id=>!C.off&&(id==='world'&&C.challenge||id==='team'&&C.offer||id==='people'&&dealsHTML())?'<em aria-label="Something new">1</em>':'';
 const tabs=Object.entries(GROUPS).filter(([id,g])=>!g.view&&pagesOf(id).length),next=C.off?'':nextUnlockText();
 $('hnav').innerHTML=`<div class="navdo" data-n="${tabs.length}">${tabs.map(([id,g])=>`<button data-g="${id}">${ic(g.icon)}<span>${g.name}</span>${badge(id)}</button>`).join('')}</div>${next?`<p class="nextlock">${next}</p>`:''}<button type="button" class="word" id="hset">Settings</button>`;
 const tt=tourTable(),ct=clubTable();
 $('hday').innerHTML=`<div class="daynum"><h2>Day <b>${Math.min(C.day,SEASON)}</b></h2><p>of ${SEASON}, ${C.dd?`Double Duty after season ${C.season-1}`:`season ${C.season}${C.off?', year off':''}`}</p></div>${C.off?'':weekHTML()}<p class="goal">${C.off?'A year off. Titles and standings start again when you come back.':[C.dd&&C.upAt===C.season?'Your step up for this year is already made.':goalText(),posOf(tt)?`Season tour: ${ordinal(posOf(tt))}.`:'',onTeam()&&posOf(ct)?`Club league: ${ordinal(posOf(ct))}.`:''].filter(Boolean).join(' ')}</p><button type="button" class="pathbtn" id="hpath" aria-label="Career map, stage ${stageOf()+1} of ${LADDER.length}">${LADDER.map((q,i)=>`<i class="${i<stageOf()?'did':i===stageOf()?'now':''}"></i>`).join('')}<b>Stage ${stageOf()+1} of ${LADDER.length}: ${tier().name}<em>Career map</em></b></button>`;
 if(C.dd){$('hday').insertAdjacentHTML('beforeend',ddBannerHTML());on('ddhome',()=>{audio();playSound('click');ddLeaveDlg()})}
 $('hday').insertAdjacentHTML('beforeend',aimsHTML());const ad=$('hday').querySelector('.aims');if(ad)ad.ontoggle=()=>{aimsOpen=ad.open};
 const tip=nextStep();if(tip)$('hday').insertAdjacentHTML('beforeend',`<div class="nextstep"><p>${tip.text}</p><button type="button" class="alt" id="htip">${tip.go}</button></div>`);
 $('halerts').innerHTML=warnsHTML()+(C.news?`<p class="news">${esc(C.news)}</p>`:'');
 $('hswitch').innerHTML=`<button type="button" data-v="plan">Plan my days</button><button type="button" data-v="stats">My stats, ${score}</button>`;
 $('hnext').innerHTML=C.off?offCardHTML():ev?eventHTML(ev):`<div class="event soon"><p class="when">Next up</p><h2>${C.dd?'The flight home':`Season ${C.season+1}`}</h2><p>No competitions left ${C.dd?'out here. You leave':'this season. It ends'} after day ${SEASON}.</p></div>`;
 $('htime').innerHTML=timeHTML();
 $('hstats').innerHTML=`<div class="rating">${ovrHTML()}<div><b>Overall</b>${mastery()?`<span>Mastery ${mastery()}, stats up to ${statCap()}</span>`:''}<span>${onTeam()?esc(C.club):'Independent'}, ${cls().short}${C.medals.some(Boolean)?`<em>${C.medals.map((n,i)=>n?`<i class="medal m${3-i}"></i>${n}`:'').join(' ')}</em>`:''}</span></div></div>
 ${moodBar()}<div class="wheels"><section><h3>Proficiencies</h3>${radar()}</section><section><h3>Skills</h3>${skillWheel()}</section></div>${traitOf(C)?`<p class="who-you"><b>${traitOf(C).name}.</b> ${traitText(traitOf(C))} ${storyOf()?.name||''}.</p>`:''}<button class="alt" id="hwhat">What these do</button>`;
 $('hswitch').querySelectorAll('button').forEach(b=>b.onclick=()=>{audio();playSound('click');showView(b.dataset.v)});showView(hubView);
 on('hwhat',()=>statsDlg(2));
 on('hset',()=>{audio();playSound('click');settingsDlg()});on('hwallet',()=>{audio();playSound('click');walletDlg()});on('hmenu',title);on('hrec',()=>openGroup('records'));on('hcal',calendarDlg);on('hpath',pathDlg);if(tip)on('htip',tip.run);$('hnav').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{audio();openGroup(b.dataset.g)});liveBadge();
 bindTime();on('hinbox',()=>{audio();playSound('click');inboxDlg()});
 if(evNow()){if(ev.kind==='fix'){$('hnext').querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{audio();takeFix(ev,+b.dataset.fx)});on('hskip',()=>skipFix(ev))}
  else{on('henter',()=>enter(ev));on('hrig',()=>rigMatch(ev));on('hauto',()=>autoRound(ev));on('hskip',()=>ev.kind==='open'?skipFix(ev):sitOut(ev))}}
 if(C.off)bindOffCard();
 layout();$('hub').scrollTop=0;
 if(C.off)return;
 if(C.brk){breakDlg();return}
 if(C.reg==null)regionDlg(0,(r,s)=>{C.reg=r;C.sub=s;C.nm=namesOf(C);saveC();hub()}); // careers from before regions
 else{if(C.picked!==C.season){if(choices()>1){classDlg(true);return}C.picked=C.season;saveC()}
  if(C.tut.on&&!C.tut.hub)hubTour();else if(!welcomeBack())introCheck()}
}

/* ---------- Settings: sound, controls and account in one place ---------- */
function settingsDlg(){
 openDlg(`<h2 id="dt">Settings</h2>${isTouch()?cornerPick():''}${acts([['no','Done'],['ssnd','Sound'],!isTouch()&&['skeys','Keyboard keys'],liveSet()&&['sacct','Account']])}`,'no');
 $('no').dataset.esc=1;on('no',shut);wireCorners();on('ssnd',()=>soundDlg(settingsDlg));on('skeys',()=>keysDlg(settingsDlg));on('sacct',()=>cloudDlg())}
/* ---------- Wallet: what comes in and goes out each week ---------- */
function walletDlg(){
 const rows=L=>{const on=L.filter(q=>q[1]);return on.length?`<ul class="wallet">${on.map(([n,v])=>`<li><b>${n}</b><span>${cash(v)}</span></li>`).join('')}</ul>`:'<p class="hint">Nothing at the moment.</p>'};
 const inc=[['Pay',tier().pay],['Club grant',grant()],['Shop income',PSHOP[tu('pshop')]],['Sponsors',sponsorPay()]],out=[['Coaches',coachPay()],['Club dues',onTeam()&&!C.dd?duesOf(teamOf()):0],['Double Duty rent',C.dd?ddRent():0]];
 const net=C.off?offIncome(C.off.fee):weekMoney();
 openDlg(`<h2 id="dt">Wallet</h2><p>You have <b>${cash(C.money)}</b>.</p>${C.off?'<p>You’re taking a year off.</p>':`<h3>Coming in each week</h3>${rows(inc)}<h3>Going out each week</h3>${rows(out)}`}<p><b>${net<0?'Down':'Up'} ${cash(Math.abs(net))} a week.</b></p>${acts([['no','Done']])}`,'no');
 $('no').dataset.esc=1;on('no',shut)}
