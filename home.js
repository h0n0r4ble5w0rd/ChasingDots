// The club house: what day it is, what's coming, the free days before it, and four places to go

/* ---------- Four groups instead of a tab for everything ---------- */
const GROUPS={
 gear:{name:'Gear',icon:'shop',pages:[['kit','Shop',()=>kit()],['setup','Setup',()=>setupDlg()],['look','Look',()=>lookDlg()]]},
 shooter:{name:'Shooter',icon:'stats',pages:[['skills','Skills',()=>skillsDlg()],['class','Class',()=>classDlg(false),1],['stats','Stats',()=>statsDlg()]]},
 people:{name:'People',icon:'team',pages:[['coach','Coaches',()=>coachDlg()],['teams','Team',()=>teamsDlg(),1],['rivals','Rivals',()=>rivalsDlg(),1],['sponsors','Sponsors',()=>sponsorDlg(),1]]},
 world:{name:'World',icon:'world',pages:[['stand','Standings',()=>standDlg(),1],['travel','Away meets',()=>travelDlg(),1],['world','Scene and titles',()=>worldDlg(),1],['board','Leaderboard',()=>bdDlg()]]}};
const pagesOf=g=>GROUPS[g].pages.filter(p=>!(C.off&&p[3])); // nothing to do with competing during a year off
const lastPage={};
function openGroup(g){const L=pagesOf(g),p=L.find(q=>q[0]===lastPage[g]&&!isLocked(q[0]))||L.find(q=>!isLocked(q[0]))||L[0];
 if(g==='world'&&C.challenge&&!C.off)worldDlg(1);else if(g==='people'&&C.offer&&!C.off)teamsDlg(0);else if(g==='people'&&!C.off&&dealsHTML())sponsorDlg();else p[2]()}
// the row of neighbouring pages at the top of a page
function secBar(id){
 const g=Object.keys(GROUPS).find(k=>GROUPS[k].pages.some(p=>p[0]===id)),h=$('dt');if(!g||!h)return;lastPage[g]=id;
 const L=pagesOf(g);if(L.length<2)return;
 h.insertAdjacentHTML('beforebegin',`<nav class="secs" aria-label="${GROUPS[g].name}">${L.map(p=>`<button type="button" data-sec="${p[0]}"${p[0]===id?' aria-current="page"':''}${isLocked(p[0])?' class="locked"':''}>${p[1]}${isLocked(p[0])?`<svg viewBox="0 0 24 24" aria-label="locked"><path d="${ICON.lock}"/></svg>`:''}</button>`).join('')}</nav>`);
 $('dlg').querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{audio();L.find(p=>p[0]===b.dataset.sec)[2]();$('veil').scrollTop=0})}

/* ---------- Click the gray to leave ---------- */
const exitDlg=()=>$('dlg').querySelector('[data-esc]')?.click();
{let down=false;const v=$('veil');
 v.addEventListener('pointerdown',e=>down=e.target===v&&e.offsetX<v.clientWidth);
 v.addEventListener('click',e=>{if(e.target===v&&down){audio();exitDlg()}down=false});
 $('vexit').onclick=()=>{audio();exitDlg()}}

/* ---------- The season as one line, with a dot for each competition ---------- */
function ruler(){
 const at=d=>`${clamp((d-1)/(SEASON-1),0,1)*100}%`,list=C.off?[]:C.cal.map(x=>{const e=evAt(x),p=C.done[x.d];return {x,e,p,label:`Day ${x.d}: ${e.name}${p?`, ${ordinal(p)}`:p===0?', skipped':''}`}});
 return `<div class="ruler" role="img" aria-label="Day ${C.day} of ${SEASON}.${list.map(q=>` ${q.label}.`).join('')}"><u style="width:${at(C.day)}"></u>${list.map(q=>`<i class="${q.e.kind}${q.p!=null?' past':''}${q.p&&q.p<=3?` m${4-q.p}`:''}" style="left:${at(q.x.d)}" title="${esc(q.label)}"></i>`).join('')}<b style="left:${at(C.day)}"></b></div>`}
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
 const row=({x,e,p},can)=>`<li class="${e.kind}${p===0?' skipped':''}"><i></i><div><b>${esc(e.name)}</b><span>Day ${e.day}${lastDay(e)>e.day?` to ${lastDay(e)}`:''}. ${kindName(e)}${e.host?` in ${e.host}`:''}.</span></div>${can?`<button type="button" class="alt" data-cal="${x.d}" aria-label="${p===0?'Put back':'Skip'} ${esc(e.name)} on day ${e.day}">${p===0?'Put back':'Skip'}</button>`:`<em>${p?ordinal(p):p===0?'Skipped':e.day<=C.day?'Today':`In ${plural(e.day-C.day,'day')}`}</em>`}</li>`;
 let free=C.day;const out=[];
 for(const q of ahead){const on=q.p==null,first=q.e.day-(q.e.trip||0);
  if(on&&first>free)out.push(`<li class="gap">${plural(first-free,'free day')}</li>`);
  out.push(row(q,q.x.k>=31&&q.e.day>=C.day));if(on)free=Math.max(free,lastDay(q.e)+1)}
 if(SEASON>=free)out.push(`<li class="gap">${plural(SEASON+1-free,'free day')} to finish the season</li>`);
 openDlg(`<h2 id="dt">Season ${C.season} calendar</h2><p>Day ${Math.min(C.day,SEASON)} of ${SEASON}. Skip the optional dates you don’t want, and resting or routines will run straight past them.</p><ul class="agenda">${out.join('')}</ul>${behind.length?`<h3>Behind you</h3><ul class="agenda">${behind.reverse().map(q=>row(q)).join('')}</ul>`:''}${acts([['no','Back to the season']])}`,'no',true);
 $('no').dataset.esc=1;on('no',hub);
 $('dlg').querySelectorAll('[data-cal]').forEach(b=>b.onclick=()=>{audio();const d=+b.dataset.cal;if(C.done[d]===0)delete C.done[d];else C.done[d]=0;saveC();playSound('click');keepScroll(calendarDlg)})}

const kindName=ev=>ev.kind==='fix'?'Season activity':ev.kind==='open'?'Open match':ev.kind==='team'?'Team championship':ev.kind==='league'?'Private league':'Season tour';

/* ---------- The competition ahead, or the one you're at ---------- */
function eventHTML(ev){
 const now=!!evNow();if(ev.kind==='fix'&&now)return fixHTML(ev);
 const length=`Runs ${plural(ev.len,'day')}${ev.trip?', with a day’s travel each way':''}.`;
 if(!now){const left=ev.day-C.day;return `<div class="event soon ${ev.venue}${ev.kind==='team'?' teamev':''}"><p class="when">Next up, in ${plural(left,'day')}</p><h2>${ev.name}</h2><p>${kindName(ev)}, day ${ev.day}. ${ev.kind==='fix'||ev.kind==='open'?'Optional. ':''}${length}${ev.host?` Held in ${ev.host}.`:''}${ev.prize[0]?` First place pays ${cash(ev.prize[0])}.`:''}</p></div>`}
 const bia=isBia(),what=bia?`${ev.bouts} shooting bouts and ${ev.bouts+1} ski loops`:`${shotsFor(ev)} shots for score`,sa=ev.lg?seasonAvg():null,
  body=ev.kind==='team'?`${what} for ${esc(C.club)}, against ${ev.field-1} other clubs. ${TEAMROUNDS[ev.stage].goal}`
  :`${what} against ${ev.field-1} others${ev.final&&!bia?', then an eight-shooter final':''}.${ev.host?` Held in ${ev.host}.`:''} First place pays ${cash(ev.prize[0])}.${ev.up&&C.tier<3?` Top ${upNeed()} moves you up.`:''}${ev.lg?` ${begun(ev.lg)?`You’re ${ordinal(placeIn(ev.lg))} in the league with ${plural(ev.lg.me,'point')}.`:'League points go to the top eight.'}`:''}${onTeam()?` Counts for ${esc(C.club)}.`:''}`;
 return `<div class="event ${ev.venue}${ev.kind==='team'?' teamev':''}"><p class="when">Today: ${kindName(ev).toLowerCase()}, ${cls().name}${VERSION[hardLv()]}</p><h2>${ev.name}</h2><p>${body} ${length}</p>${ev.land&&farness(ev.land)?`<p class="cond">${condHTML(ev.land)}</p>`:''}<div class="eacts"><button class="go" id="henter"${C.money<ev.fee?' disabled':''}>${C.money<ev.fee?`Entry is ${cash(ev.fee)}`:ev.fee?`Enter for ${cash(ev.fee)}`:ev.lg?'Shoot it yourself':ev.kind==='team'?'Shoot for the club':'Enter the match'}</button>${rigCan(ev)?`<button class="alt" id="hrig"${seasonAvg()&&C.money>=ev.fee?'':' disabled'}>${seasonAvg()?`Rig shoots it, ${avgText(seasonAvg().v)}`:'Rig matches need one shot by you'}</button>`:''}${ev.lg?`<button class="alt" id="hauto"${sa&&C.money>=ev.fee?'':' disabled'}>${sa?`Auto-fire at ${avgText(sa.v)}`:'Auto-fire'}</button>`:''}<button class="alt" id="hskip">${ev.kind==='team'?'Send a reserve':ev.kind==='open'?'Skip it':'Sit this one out'}</button></div>${ev.lg?`<p class="hint">${sa?`Auto-fire uses your ${sa.old?'recent':'season'} form, a little up or down. It tires you less but teaches you nothing.`:`Auto-fire opens once you have shot a ${cls().short} match yourself.`}</p>`:''}</div>`}
function sitOut(ev){const text=missedEvent(ev);C.done[ev.day]=0;passDays(Math.max(1,ev.day+ev.len-C.day),text)}

/* ---------- Filling the free days ---------- */
const TIMETABS=()=>[['Proficiency',[...ORDER,...Object.keys(COMBO).filter(unlocked)]],['Skills',[...Object.keys(HONE),'intel']],['Together',[onTeam()&&'squad',!C.off&&partner()&&'partner','lesson','charm',!C.off&&!isLocked('sponsors')&&'pitch']],['Off range',['rest','work',C.off?'camp':'cold',!C.off&&'off']]].map(([n,L])=>[n,L.filter(Boolean).map(actOf).filter(Boolean)]);
let timeTab=0;
function timeHTML(){
 const free=freeDays(),e=mustEv(),opt=nextFix()?evAt(nextFix()):null;
 if(!free)return `<h2>No free days</h2><p>${e?'Training opens again once the competition is over.':'The season is done.'}</p>`;
 const tabs=TIMETABS(),acts_=tabs[timeTab][1],range=a=>{const lo=daysOf(a,0),hi=daysOf(a,2);return lo===hi?plural(lo,'day'):`${lo} to ${hi} days`};
 return `<div class="freehead"><h2><b>${free}</b> free ${free===1?'day':'days'}</h2><p>${C.off?'before you’re back competing':e?`before ${e.trip?'you leave for':'the'} ${e.name}`:'until the season ends'}${opt&&!C.off&&opt.day-C.day<free?`. ${opt.name} in ${plural(opt.day-C.day,'day')}, if you want it`:''}</p></div>
 <div class="quick"><button class="alt" id="hskipfree">${e?opt&&!C.off&&opt.day-C.day<free?`Rest until day ${opt.day}`:'Rest until then':C.off?'Rest out the year':'Rest out the season'}</button>${plannerOpen()?'<button class="alt" id="hpilot">Planner</button>':''}</div>
 <div class="seg" role="tablist" aria-label="Ways to spend a day">${tabs.map(([n],i)=>`<button role="tab" data-tt="${i}" aria-selected="${i===timeTab}">${n}</button>`).join('')}</div>
 <div class="grid">${acts_.map(a=>{const need=daysOf(a,0)>free;return `<button data-a="${a.id}"${ORDER.includes(a.id)?` data-k="${a.id}"`:''}${need?' disabled':''}>${ic(a.icon)}<b>${a.name}</b><span>${a.value()}</span><em>${a.id==='off'?'A whole season':need?`Needs ${plural(daysOf(a,0),'day')}`:range(a)}</em></button>`}).join('')}</div>${timeTab===2&&!C.off?focusHTML():''}`}
function bindTime(){
 $('htime').querySelectorAll('[data-tt]').forEach(b=>b.onclick=()=>{audio();timeTab=+b.dataset.tt;playSound('click');$('htime').innerHTML=timeHTML();bindTime();$('htime').querySelector(`[data-tt="${timeTab}"]`).focus({preventScroll:true})});
 $('htime').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{audio();sessionDlg(b.dataset.a)});
 $('htime').querySelectorAll('[data-fo]').forEach(b=>b.onclick=()=>{audio();C.focus=C.focus===b.dataset.fo?null:b.dataset.fo;saveC();$('htime').querySelectorAll('[data-fo]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.fo===C.focus))});
 on('hskipfree',restUp);on('hpilot',pilotDlg)}

/* ---------- The screen ---------- */
function hub(){
 shut();stage=null;run=null;mood=tier().mood;go('hub');ensureClub();skiFloor();sweepFix();
 if(C.week<weekOf(C.day)){catchUp(arrive);return} // left in the middle of a day passing
 if(seasonOver()){seasonEnd();return}
 if(C.off&&C.day>SEASON){offEnd(true);return}
 if(!C.learned.length){const L=newTechs();if(L.length){note(L.length>2?`You’ve learned ${L.length} techniques. See them under Shooter, then Skills.`:L.join(' '));saveC()}}
 const net=C.off?offIncome(C.off.fee):weekMoney(),hs=homeSub(),score=Math.round(rating()),tired=C.fresh<30,ev=nextEv();
 $('hbar').innerHTML=`${MARK}${crest(onTeam()?teamOf().col:[TOP[C.look.top][0],TOP[C.look.top][1]])}<div><b>${esc(C.name)}</b><span>Age ${C.age}, ${tier().name.toLowerCase()}</span></div><div><b>${cash(C.money)}</b><span>${net?`${money(net)} a week`:C.off?'No income':'No sponsor'}</span></div>${hs?`<div class="where"><b>${hs.name}</b><span>${C.scene?CIRCUIT[C.scene].name:REGIONS[C.reg].name}</span></div>`:''}<button id="hmenu">Menu</button>`;
 $('hnav').innerHTML=Object.entries(GROUPS).map(([id,g])=>`<button data-g="${id}">${ic(g.icon)}<span>${g.name}</span>${!C.off&&(id==='world'&&C.challenge||id==='people'&&(C.offer||dealsHTML()))?'<em aria-label="Something new">1</em>':''}${id==='world'?'<em class="on" hidden></em>':''}</button>`).join('');
 const tt=tourTable(),ct=clubTable();
 $('hday').innerHTML=`<div class="daynum"><h2>Day <b>${Math.min(C.day,SEASON)}</b></h2><p>of ${SEASON}, season ${C.season}${C.off?', year off':''}</p></div>${C.off?'':weekHTML()}${ruler()}<p class="goal">${C.off?'A year off. Titles and standings start again when you come back.':[goalText(),posOf(tt)?`Season tour: ${ordinal(posOf(tt))}.`:'',onTeam()&&posOf(ct)?`Club league: ${ordinal(posOf(ct))}.`:''].filter(Boolean).join(' ')}</p>`;
 $('halerts').innerHTML=(C.off?'':challengeHTML()+offerHTML()+dealsHTML())+(C.news?`<p class="news">${esc(C.news)}</p>`:'');
 $('hnext').innerHTML=C.off?offCardHTML():ev?eventHTML(ev):`<div class="event soon"><p class="when">Next up</p><h2>Season ${C.season+1}</h2><p>No competitions left this season. It ends after day ${SEASON}.</p></div>`;
 $('htime').innerHTML=timeHTML();
 drawRoom();
 $('hstats').innerHTML=`<div class="rating"><i${score>99?' class="three"':''}>${score}</i><div><b>Overall</b>${mastery()?`<span>Mastery ${mastery()}, stats up to ${statCap()}</span>`:''}<span>${onTeam()?esc(C.club):'Independent'}, ${cls().short}${C.medals.some(Boolean)?`<em>${C.medals.map((n,i)=>n?`<i class="medal m${3-i}"></i>${n}`:'').join(' ')}</em>`:''}</span></div></div>
 <div class="fresh"><b>Freshness</b><i>${C.fresh}</i><span><u class="${tired?'lowbar':''}" style="width:${C.fresh}%"></u></span><small>${tired?'Too tired to learn much. Rest a while.':`+${weekFresh()} comes back every 7 days`}</small></div>${chemBar()}${radar()}`;
 on('hmenu',title);on('hcal',calendarDlg);$('hnav').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{audio();openGroup(b.dataset.g)});liveBadge();
 bindTime();bindOffer();on('dnow',startDefence);on('seedeals',sponsorDlg);
 if(evNow()){if(ev.kind==='fix'){$('hnext').querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{audio();takeFix(ev,+b.dataset.fx)});on('hskip',()=>skipFix(ev))}
  else{on('henter',()=>enter(ev));on('hrig',()=>rigMatch(ev));on('hauto',()=>autoRound(ev));on('hskip',()=>ev.kind==='open'?skipFix(ev):sitOut(ev))}}
 if(C.off)bindOffCard();
 layout();$('hub').scrollTop=0;
 if(C.off)return;
 if(C.brk){breakDlg();return}
 if(C.reg==null)regionDlg(0,(r,s)=>{C.reg=r;C.sub=s;C.nm=namesOf(C);saveC();hub()}); // careers from before regions
 else{if(C.picked!==C.season){if(choices()>1){classDlg(true);return}C.picked=C.season;saveC()}
  if(C.tut.on&&!C.tut.hub)hubTour();else introCheck()}
}
