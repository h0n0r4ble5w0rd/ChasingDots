// The year off: no competitions, a schedule you write yourself, terms from your team, and faster improvement
const OFF_WEEKS=12,OFF_BOOST=1.6,CAMP=[150,300,600,1200];
let offStreak=0; // weeks running on the same thing, which pays a little more
const offBoost=()=>typeof C!=='undefined'&&C&&C.off?OFF_BOOST*(1+.1*offStreak):1;
const canTakeOff=()=>!C.off&&C.kid==null&&!(C.offLast&&C.season-C.offLast<=1);

/* ---------- What a week can hold ---------- */
const actName=id=>STAT[id]||SKILL[id]||ADV[id]||{intel:'Range study',charm:'Club and community',squad:'Team practice',camp:'Training camp',work:'Paid shifts',rest:'Rest'}[id];
const actAbout=id=>({intel:'Manuals, groups and dialing. Builds Intel',charm:'Coaching juniors and showing up. Builds Charm',squad:'Your two weakest proficiencies, and team chemistry',
 camp:`All four proficiencies and your two weakest skills. Costs ${cash(CAMP[C.tier])} and a lot of freshness`,work:`Earns ${cash(WAGE()*2)}`,rest:'Brings back 45 freshness'}[id]||(id in STAT?`A ${STAT[id].toLowerCase()} block`:id in SKILL?SKILLNOTE[id]:ADVNOTE[id]));
const actList=team=>[...ORDER,...Object.keys(ADV).filter(unlocked),...Object.keys(SKILL),'intel','charm',...(team?['squad']:[]),'camp','work','rest'];
const actDrill=id=>ORDER.includes(id)||id in ADV||id in HONE;

/* run one week of it. m: how well it went, 0 to 1. A week on its own is .6 */
function actRun(id,m){
 const spent=n=>C.fresh=clamp(C.fresh-tire(n),0,100),stat=(k,q)=>{const g=gainOf(k,q);C.stats[k]=clamp(C.stats[k]+g,1,statCap());return g},skillUp=(k,q)=>trainSkill(k,gainSkill(k,q));
 if(ORDER.includes(id)){const g=stat(id,m);spent(14);return `${STAT[id]} +${g.toFixed(1)}`}
 if(id in ADV){const g=gainAdv(id,m);C.adv[id]=clamp(C.adv[id]+g,0,statCap());for(const k of COMBO[id].trains)stat(k,m*.5);spent(14);return `${ADV[id]} +${g.toFixed(1)}`}
 if(id in SKILL){const g=skillUp(id,m);spent(12);return `${SKILL[id]} +${g.toFixed(1)}`}
 if(id==='intel'||id==='charm'){const g=gainSoc(id,2+3*m);spent(7);return `${SOC[id]} +${g.toFixed(1)}`}
 if(id==='squad'){const weak=weakest(2);for(const k of weak)stat(k,m*.8);const up=Math.round(6*teamOf().rate*charmX());C.chem=clamp(C.chem+up,0,100);C.squad.forEach(q=>q.k=clamp(q.k+.4,30,98));spent(14);return `Team practice: ${weak.map(k=>STAT[k].toLowerCase()).join(' and ')}, chemistry ${C.chem}`}
 if(id==='camp'){if(C.money<CAMP[C.tier]){C.fresh=clamp(C.fresh+45,0,100);return 'No money for camp, so you rested'}
  C.money-=CAMP[C.tier];for(const k of ORDER)stat(k,m*.55);for(const k of Object.keys(SKILL).sort((a,b)=>C.skill[a]-C.skill[b]).slice(0,2))skillUp(k,m*.6);spent(28);return 'Training camp: everything moved'}
 if(id==='work'){C.money+=WAGE()*2;spent(12);return `Paid shifts, ${cash(WAGE()*2)}`}
 C.fresh=clamp(C.fresh+45,0,100);return 'Rest'}
const streakAt=(plan,i)=>{let n=0;while(n<2&&i-n-1>=0&&plan[i-n-1]===plan[i])n++;return ['rest','work'].includes(plan[i])?0:n};

/* ---------- What the team asks ---------- */
function teamTerms(){
 if(!onTeam())return null;const t=teamOf(),c=soc('charm'),need=(c>=80?2:c>=60?3:4)+(t.dues<0?1:0),fee=c>=80?0:Math.max([5,10,25,50][C.tier],duesOf(t)),drop=c>=60?8:15;
 return {team:t.id,need,fee,drop}}
const termsList=o=>[`Turn up to ${o.need} team practices during the year`,o.fee?`Pay ${cash(o.fee)} a week to keep your place${teamOf().dues<0?', and they stop paying you':''}`:'No holding fee, because they like you',`Team chemistry drops ${o.drop} today`];
const squadWeeks=plan=>plan.filter(x=>x==='squad').length;
const offIncome=fee=>Math.round(tier().pay/2)-fee-coachPay();
// everything that only stands while you compete
function offLosses(){const L=heldBelts().map(b=>`Your ${BELTS[b.id].name.toLowerCase()} title`),tt=posOf(tourTable()),ct=onTeam()?posOf(clubTable()):0;
 if(tt)L.push(`Your place on the season tour, ${ordinal(tt)}`);if(ct)L.push(`Your club’s place in the club league, ${ordinal(ct)}`);
 if(onTeam()&&C.teamQ)L.push('Your run in the team championship');for(const g of C.leagues)L.push(`Your ${defOf(g).name} entry`);
 if(C.up)L.push(`Your qualification for ${TIERS[Math.min(3,C.tier+1)].name.toLowerCase()}`);if(C.sponsor)L.push(`Your ${C.sponsor.n} sponsorship`);if(C.offer)L.push('The team offer on the table');
 return L}

/* ---------- Writing the schedule ---------- */
const PRESETS={
 balanced:['Balanced',['b','c','s','e','rest','trg','foc','vis','bal','rest','intel','camp']],
 hold:['Hold and trigger',['c','c','trg','trg','rest','b','b','bal','bal','rest','vis','foc']],
 engine:['Strength and nerve',['e','e','s','s','rest','foc','foc','bal','camp','rest','s','e']],
 funds:['Earn as you learn',['work','c','b','work','rest','s','e','work','trg','rest','work','intel']]};
// a preset, with the team's practices dropped into evenly spaced weeks
function preset(key,need){const p=PRESETS[key][1].slice();for(let i=0;i<need;i++)p[Math.round((i+.5)*OFF_WEEKS/need-.5)]='squad';return p}
let offDraft=null;
const weekSelects=(plan,from,team,attr)=>`<div class="sched">${plan.map((id,i)=>`<label class="${i<from?'did':id}">Week ${i+1}<select ${attr}="${i}"${i<from?' disabled':''}>${[...new Set([...actList(team),id])].map(a=>`<option value="${a}"${a===id?' selected':''}>${actName(a)}</option>`).join('')}</select></label>`).join('')}</div>`;
function offDlg(){
 if(!canTakeOff())return;const t=teamTerms();
 if(!offDraft||offDraft.season!==C.season)offDraft={season:C.season,leave:false,plan:preset('balanced',t?.need||0)};
 const D=offDraft,terms=D.leave?null:t,team=!!terms,lost=offLosses(),have=squadWeeks(D.plan),short=terms&&have<terms.need,inc=offIncome(terms?.fee||0),camps=D.plan.filter(x=>x==='camp').length;
 if(!team)D.plan=D.plan.map(x=>x==='squad'?'rest':x);
 openDlg(`<h2 id="dt">Take the year off</h2><p>No matches for a season. You train to your own schedule, and everything you practice pays ${Math.round((OFF_BOOST-1)*100)}% more. See the whole year through and your stats can climb 4 higher for good${C.offDone>=3?' (you’ve reached the most that gives)':''}. You can’t take two years off in a row.</p>
 <h3>What you give up</h3>${lost.length?`<ul class="fxlist">${lost.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p>You hold no titles or standings right now.</p>'}<p>Medals, records, gear and money stay yours.</p>
 ${t?`<h3>${esc(C.club)} aren’t happy</h3><p>They’ll keep your place if you agree to their terms.</p><fieldset aria-label="Your answer"><button type="button" class="word" data-lv="0" aria-pressed="${!D.leave}">Agree to their terms</button><button type="button" class="word" data-lv="1" aria-pressed="${D.leave}">Leave the team</button></fieldset><ul class="fxlist">${D.leave?`<li>You give up your place and your chemistry, and owe them nothing</li>${C.tier?'<li>You come back to your home club next season, with new teammates</li>':''}`:termsList(t).map(x=>`<li>${x}</li>`).join('')}</ul>`:''}
 <h3>Your twelve weeks</h3><fieldset aria-label="Starting schedules">${Object.entries(PRESETS).map(([k,[n]])=>`<button type="button" class="word" data-pre="${k}">${n}</button>`).join('')}</fieldset>${weekSelects(D.plan,0,team,'data-od')}
 <p>${inc>=0?`You’ll take in ${cash(inc)} a week`:`You’ll be paying ${cash(-inc)} a week`}${camps?`, and ${plural(camps,'camp')} ${camps===1?'costs':'cost'} ${cash(camps*CAMP[C.tier])}`:''}. You have ${cash(C.money)}. The same thing two or three weeks running pays a little more each time.</p>
 ${short?`<p class="lock">${esc(C.club)} want ${terms.need} team practices. You have ${have}.</p>`:''}<div class="acts"><button class="go" id="ostart"${short?' disabled':''}>Start the year off</button><button class="alt" id="no" data-esc="1">Not this year</button></div>`,'no',true);
 on('no',()=>{offDraft=null;hub()});on('ostart',offStart);
 $('dlg').querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{audio();D.leave=b.dataset.lv==='1';if(!D.leave&&squadWeeks(D.plan)<t.need)D.plan=preset('balanced',t.need);keepScroll(offDlg)});
 $('dlg').querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{audio();D.plan=preset(b.dataset.pre,terms?.need||0);playSound('click');keepScroll(offDlg)});
 $('dlg').querySelectorAll('[data-od]').forEach(s=>s.onchange=()=>{D.plan[+s.dataset.od]=s.value;keepScroll(offDlg);$('dlg').querySelector(`[data-od="${s.dataset.od}"]`)?.focus({preventScroll:true})})}
function offStart(){
 const D=offDraft,t=D.leave?null:teamTerms();if(!D||!canTakeOff()||t&&squadWeeks(D.plan)<t.need)return;
 if(D.leave&&onTeam()){C.team=null;C.club='';C.squad=[];C.chem=40}
 if(t)C.chem=clamp(C.chem-t.drop,0,100);
 Object.assign(C,{belts:[],challenge:null,tour:{},cpts:{},champs:[],teamQ:0,teamOut:true,leagues:[],plan:BASEPLAN.slice(),done:{},week:1,up:false,offer:null,sponsor:null,bump:0,hype:0,move:null,picked:C.season,
  off:{week:1,plan:D.plan.map(x=>x==='squad'&&!t?'rest':x),log:[],team:t?C.team:null,need:t?.need||0,fee:t?.fee||0,start:{stats:{...C.stats},adv:{...C.adv},skill:{...C.skill},soc:{...C.soc}}}});
 C.news=t?`${C.club}: “We don’t love it. Don’t miss your practices.”`:'The year is yours.';
 offDraft=null;playSound('bolt');saveC();hub()}

/* ---------- Living it ---------- */
const offShort=()=>C.off.need&&squadWeeks(C.off.plan)<C.off.need;
function offWeek(m){ // play out the current week and turn the calendar
 const o=C.off,i=o.week-1,id=o.plan[i],notes=[];offStreak=streakAt(o.plan,i);
 const did=actRun(id,m)+(offStreak?` (${offStreak+1} weeks running)`:'');o.log.push(did);
 C.money+=Math.round(tier().pay/2);
 for(const q of staffOf())if(C.staff.includes(q.id))C.money=Math.max(0,C.money-coachFee(q));
 const co=coachNow();if(co){if(C.money>=co.pay){C.money-=co.pay;C.bond=clamp(C.bond+1,0,12)}else{C.coach=null;C.bond=0;notes.push(`You couldn’t pay ${co.name}, who has left.`)}}
 if(o.fee){if(C.money>=o.fee)C.money-=o.fee;else{notes.push(`You couldn’t pay to keep your place, so ${C.club} let you go.`);Object.assign(o,{fee:0,need:0,team:null});Object.assign(C,{team:null,club:'',squad:[],chem:40});o.plan=o.plan.map((x,j)=>j>i&&x==='squad'?'rest':x)}}
 C.fresh=clamp(C.fresh+weekFresh(),0,100);synergyTick();offStreak=0;
 notes.push(...newUnlocks());C.news=[`Week ${o.week}: ${did}.`,...notes].join(' ');o.week++;saveC()}
function offGo(m){ if(!C.off||offShort())return;offWeek(m);if(C.off.week>OFF_WEEKS)offEnd(true);else hub()}
function offRest(){ if(!C.off||offShort())return;const said=[];while(C.off.week<=OFF_WEEKS){offWeek(.6)}offEnd(true)}
function offDrill(){
 const o=C.off,id=o.plan[o.week-1];if(!actDrill(id)||offShort())return;let st,opt;
 const done=score=>r=>{const q=clamp(score(r),0,1),m=Math.max(.6,.3+.7*q);const week=o.week;offWeek(m);
  openDlg(`<h2 id="dt">${actName(id)}</h2><div class="res"><div><div class="big">${Math.round(q*100)}</div><div>out of 100</div></div></div><p>${o.log.at(-1)}.</p>${acts([['go',week>=OFF_WEEKS?'Finish the year':'On to next week']])}`,'go');on('go',()=>{if(C.off.week>OFF_WEEKS)offEnd(true);else hub()})};
 if(ORDER.includes(id)){const d=DRILL[id];st={...d.pro,venue:C.tier?'club':'hall',done:done(r=>d.mark(r,false))};opt={F:feel(),pressure:d.press||0}}
 else if(id in ADV){const d=COMBO[id];st={...d.drill(),career:1,venue:id==='ski'?'snow':venueFor(),done:done(d.mark)};if(id==='ski')st.pal='winter';opt={F:feel(),pressure:d.puff?.3:0,puff:d.puff||0}}
 else{const d=HONE[id];st={...d.drill(),venue:C.tier?'club':'hall',done:done(d.mark)};opt={F:feel(),pressure:d.pressure||0,puff:d.puff||0}}
 st.ring=ringNow();st.quit=()=>{shut();hub()};st.quitText='Leave the drill';st.opt={...opt,arms:60+.4*C.fresh};begin(st,st.opt);shut()}
function offEnd(full){
 const o=C.off,was={stats:o.start.stats,adv:o.start.adv,skill:o.start.skill,soc:o.start.soc};
 const gained=[...ORDER.map(k=>[STAT[k],C.stats[k]-was.stats[k]]),...Object.keys(SKILL).map(k=>[SKILL[k],C.skill[k]-was.skill[k]]),...Object.keys(ADV).map(k=>[ADV[k],C.adv[k]-was.adv[k]]),...Object.keys(SOC).map(k=>[SOC[k],C.soc[k]-was.soc[k]])].filter(q=>Math.abs(q[1])>=.05);
 const weeks=o.log.length,kept=o.team&&onTeam(),capped=C.offDone>=3;let team='';
 if(kept){C.chem=clamp(C.chem+(full?10:-8),0,100);team=full?`${C.club} are glad to have you back. Chemistry ${C.chem}.`:`${C.club} expected a full year and got less. Chemistry ${C.chem}.`}
 if(full)C.offDone++;
 C.offLast=C.season;C.hist=[...C.hist,{s:C.season,tour:0,club:0}].slice(-12);
 (C.squad||[]).forEach(q=>q.k=clamp(q.k+3,30,98));allRivals().forEach(r=>{r.lv++;r.heat=0});
 Object.assign(C,{off:null,season:C.season+1,age:C.age+1,week:1,done:{},plan:BASEPLAN.slice(),leagues:[],fresh:100,teamOut:false,teamQ:0,champs:[],tour:{},cpts:{},up:false,hype:1});
 C.news=`Back to competing. Season ${C.season}: ${tier().goal}`;ensureClub();saveC();hub();
 // hub may have opened the class picker: it comes back after this summary
 openDlg(`<h2 id="dt">${full?'A year well spent':'Back early'}</h2><p>${plural(weeks,'week')} away from matches.${full&&!capped?` Your stats can now reach ${statCap()}.`:''} ${esc(team)}</p>${changesHTML(gained)||''}<p>The rivals trained too, and all eyes are on your comeback.</p>${acts([['go','Back to competing']])}`,'go');on('go',hub)}

/* ---------- The club house while you're away from competing ---------- */
function offHub(){
 const o=C.off,i=o.week-1,id=o.plan[i],short=offShort(),have=squadWeeks(o.plan),done=squadWeeks(o.plan.slice(0,i)),n=streakAt(o.plan,i);
 for(const d of $('hbar').querySelectorAll('div'))if(d.textContent.startsWith('Week '))d.innerHTML=`<b>Week ${o.week} of ${OFF_WEEKS}</b><span>Season ${C.season}, year off</span>`;
 const inc=offIncome(o.fee);for(const d of $('hbar').querySelectorAll('div'))if(d.firstElementChild?.textContent===cash(C.money))d.lastElementChild.textContent=inc?`${money(inc)} a week`:'No income';
 const keepNav=['hkit','hsetup','hskill','hcoach','hstat','hcards','hlook'];$('hnav').querySelectorAll('button').forEach(b=>{if(!keepNav.includes(b.id))b.remove()});$('hnav').classList.add('few');
 $('hweek').innerHTML=`<p class="when">Year off, week ${o.week} of ${OFF_WEEKS}</p><h2>${actName(id)}</h2><p>${actAbout(id)}.${n?` ${n+1} weeks running pays ${n*10}% more.`:''}</p>
 ${C.news?`<p class="news">${esc(C.news)}</p>`:''}${short?`<p class="lock">${esc(C.club)} want ${o.need} team practices and your schedule has ${have}. Add ${o.need-have} below to carry on.</p>`:''}
 <div class="acts">${actDrill(id)?`<button class="go" id="odrill"${short?' disabled':''}>Do the drill yourself</button>`:''}<button class="${actDrill(id)?'alt':'go'}" id="orun"${short?' disabled':''}>Let the week run</button><button class="alt" id="oall"${short?' disabled':''}>Run the rest of the year</button></div>
 ${o.need?`<p><b>${esc(C.club)}:</b> ${done} of ${o.need} practices attended, ${have-done} still on the schedule.${o.fee?` Holding fee ${cash(o.fee)} a week.`:''}</p>`:''}
 <h3>Your schedule</h3>${weekSelects(o.plan,i,!!o.team,'data-ow')}
 <p><button class="alt" id="oquit">Cut the year short</button></p>`;
 $('cal').innerHTML=o.plan.map((a,j)=>`<li class="${j<i?'past':j===i?'now':''}${a==='squad'?' tm':''}" title="Week ${j+1}: ${actName(a)}"><i>${j+1}</i><span>${actName(a)}</span></li>`).join('');
 $('hgoal').textContent='A year off. Titles and standings start again when you come back.';
 on('odrill',offDrill);on('orun',()=>offGo(.6));on('oall',offRest);
 on('oquit',()=>{openDlg(`<h2 id="dt">Cut the year short?</h2><p>You go straight to next season. You keep what you’ve gained, but your stats’ ceiling doesn’t rise${o.team?` and ${esc(C.club)} will think less of you`:''}. The titles you gave up don’t come back.</p>${acts([['go','End the year off'],['no','Keep training']])}`,'no');$('no').dataset.esc=1;on('no',hub);on('go',()=>offEnd(false))});
 $('hweek').querySelectorAll('[data-ow]').forEach(s=>s.onchange=()=>{audio();o.plan[+s.dataset.ow]=s.value;C.news='';saveC();const y=$('hub').scrollTop;hub();$('hub').scrollTop=y;$('hweek').querySelector(`[data-ow="${s.dataset.ow}"]`)?.focus({preventScroll:true})});
 layout();const now=$('cal').querySelector('.now');if(now)$('cal').scrollLeft=now.offsetLeft-$('cal').clientWidth/2+30}

function yearOf(o){
 const ids=['b','c','s','e','hold','position','ski','trg','foc','vis','bal','adp','intel','charm','squad','camp','work','rest'],q=o.off,int=(v,a,b)=>Math.round(num(v,a,b,a));
 let off=null;
 if(q&&Array.isArray(q.plan)){const nums=(src,keys)=>Object.fromEntries(keys.map(k=>[k,num(src?.[k],0,999,0)]));
  off={week:int(q.week,1,12),plan:Array.from({length:12},(_,i)=>ids.includes(q.plan[i])?q.plan[i]:'rest'),log:(Array.isArray(q.log)?q.log:[]).slice(-12).map(x=>String(x).slice(0,120)),team:typeof q.team==='string'?q.team.slice(0,20):null,need:int(q.need,0,6),fee:int(q.fee,0,1000),
   start:{stats:nums(q.start?.stats,['b','c','s','e']),adv:nums(q.start?.adv,['hold','position','ski']),skill:nums(q.start?.skill,['trg','foc','vis','bal','adp']),soc:nums(q.start?.soc,['intel','charm'])}}}
 return {off,offDone:int(o.offDone,0,99),offLast:int(o.offLast,0,99)}}
