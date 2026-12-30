// The year off: 100 days with no competitions, terms from your team, and faster improvement
const OFF_BOOST=1.6,CAMP=[150,300,600,1200];
let offStreak=0; // the same thing two or three times running pays a little more
const offBoost=()=>typeof C!=='undefined'&&C&&C.off?OFF_BOOST*(1+.1*offStreak):1;
const canTakeOff=()=>!C.off&&C.kid==null&&!(C.offLast&&C.season-C.offLast<=1);

/* ---------- What the team asks ---------- */
function teamTerms(){
 if(!onTeam())return null;const t=teamOf(),c=soc('charm'),need=(c>=80?2:c>=60?3:4)+(t.dues<0?1:0),fee=c>=80?0:Math.max([5,10,25,50][C.tier],duesOf(t)),drop=c>=60?8:15;
 return {team:t.id,need,fee,drop}}
const termsList=o=>[`Turn up to ${o.need} team practices during the year`,o.fee?`Pay ${cash(o.fee)} a week to keep your place${teamOf().dues<0?', and they stop paying you':''}`:'No holding fee, because they like you',`Team chemistry drops ${o.drop} today`];
const offIncome=fee=>Math.round(tier().pay/2)-fee-coachPay();
// everything that only stands while you compete
function offLosses(){const L=heldBelts().map(b=>`Your ${BELTS[b.id].name.toLowerCase()} title`),tt=posOf(tourTable()),ct=onTeam()?posOf(clubTable()):0;
 if(tt)L.push(`Your place on the season tour, ${ordinal(tt)}`);if(ct)L.push(`Your club’s place in the club league, ${ordinal(ct)}`);
 if(onTeam()&&C.teamQ)L.push('Your run in the team championship');for(const g of C.leagues)L.push(`Your ${defOf(g).name} entry`);
 if(C.up)L.push(`Your qualification for ${LADDER[Math.min(5,stageOf()+1)].name.toLowerCase()}`);if(C.sponsors.length)L.push(`Your ${plural(C.sponsors.length,'sponsorship')}`);if(C.offer)L.push('The team offer on the table');
 return L}

/* ---------- Deciding ---------- */
let offDraft=null;
function offDlg(){
 if(!canTakeOff())return;const t=teamTerms();
 if(!offDraft||offDraft.season!==C.season)offDraft={season:C.season,leave:false};
 const D=offDraft,terms=D.leave?null:t,lost=offLosses(),inc=offIncome(terms?.fee||0);
 openDlg(`<h2 id="dt">Take the year off</h2><p>No matches for a season. You spend all ${SEASON} days as you like, and everything you practice pays ${Math.round((OFF_BOOST-1)*100)}% more. See the whole year through and your stats can climb 4 higher for good${C.offDone>=3?' (you’ve reached the most that gives)':''}. You can’t take two years off in a row.</p>
 <h3>What you give up</h3>${lost.length?`<ul class="fxlist">${lost.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p>You hold no titles or standings right now.</p>'}<p>Medals, records, gear and money stay yours.</p>
 ${t?`<h3>${esc(C.club)} aren’t happy</h3><p>They’ll keep your place if you agree to their terms.</p><fieldset aria-label="Your answer"><button type="button" class="word" data-lv="0" aria-pressed="${!D.leave}">Agree to their terms</button><button type="button" class="word" data-lv="1" aria-pressed="${D.leave}">Leave the team</button></fieldset><ul class="fxlist">${D.leave?`<li>You give up your place and your chemistry, and owe them nothing</li>${C.tier?'<li>You come back to your home club next season, with new teammates</li>':''}`:termsList(t).map(x=>`<li>${x}</li>`).join('')}</ul>`:''}
 <p>${inc>=0?`You’ll take in ${cash(inc)} a week`:`You’ll be paying ${cash(-inc)} a week`}. You have ${cash(C.money)}.</p>
 <div class="acts"><button class="go" id="ostart">Start the year off</button><button class="alt" id="no" data-esc="1">Not this year</button></div>`,'no',true);
 on('no',()=>{offDraft=null;hub()});on('ostart',offStart);
 $('dlg').querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{audio();D.leave=b.dataset.lv==='1';keepScroll(offDlg)})}
function offStart(){
 const D=offDraft,t=D.leave?null:teamTerms();if(!D||!canTakeOff())return;
 if(D.leave&&onTeam()){C.team=null;C.club='';C.squad=[];C.chem=40}
 if(t)C.chem=clamp(C.chem-t.drop,0,100);
 Object.assign(C,{belts:[],challenge:null,tour:{},cpts:{},champs:[],teamQ:0,teamOut:true,leagues:[],cal:[],done:{},day:1,week:1,up:false,offer:null,sponsors:[],deals:[],bump:0,hype:0,move:null,picked:C.season,
  off:{team:t?C.team:null,need:t?.need||0,fee:t?.fee||0,practiced:0,last:'',streak:0,start:{stats:{...C.stats},adv:{...C.adv},skill:{...C.skill},soc:{...C.soc}}}});
 C.news=t?`${C.club}: “We don’t love it. Don’t miss your practices.”`:'The year is yours.';
 offDraft=null;timeTab=0;playSound('bolt');saveC();hub()}

/* ---------- Living it ---------- */
function offTick(){ // what settles every seventh day of a year off
 const o=C.off,notes=[];
 C.money+=Math.round(tier().pay/2);
 for(const q of staffOf())if(C.staff.includes(q.id))C.money=Math.max(0,C.money-coachFee(q));
 const co=coachNow();if(co){if(C.money>=co.pay){C.money-=co.pay;C.bond=clamp(C.bond+1,0,12)}else{C.coach=null;C.bond=0;notes.push(`You couldn’t pay ${co.name}, who has left.`)}}
 if(o.fee){if(C.money>=o.fee)C.money-=o.fee;else{notes.push(`You couldn’t pay to keep your place, so ${C.club} let you go.`);Object.assign(o,{fee:0,need:0,team:null});Object.assign(C,{team:null,club:'',squad:[],chem:40})}}
 C.fresh=clamp(C.fresh+weekFresh(),0,100);synergyTick();bodyTick(notes);
 return notes}

/* Ways to run what's left without picking every day */
const PRESETS={balanced:['Balanced',['b','c','s','e','intel','charm','disc','camp']],
 hold:['Hold and trigger',['c','disc','b','c','e']],
 engine:['Strength and nerve',['e','s','b','s','camp','e']],
 funds:['Earn as you learn',['work','c','b','work','s','e','charm','work','intel']]};
function offRun(key){
 const L=PRESETS[key][1],o=C.off;let at=0,camps=0;
 runRoutine(()=>{
  const free=freeDays();if(!free)return null;
  if(C.fresh<35)return {id:'rest',i:1};
  // the team's practices are spread across the year
  if(o.need>o.practiced&&onTeam()&&(C.day>=(o.practiced+.5)*SEASON/o.need||free<=2*(o.need-o.practiced)+1))return {id:'squad',i:free>1?1:0};
  for(let t=0;t<L.length;t++){const id=L[at++%L.length],a=actOf(id);if(!a||a.lock?.()||id==='camp'&&camps>=2)continue;const i=[1,0].find(j=>daysOf(a,j)<=free);if(i!=null){if(id==='camp')camps++;return {id,i}}}
  return {id:'rest',i:1}},{quality:.6,stop:()=>''})}

function offEnd(full){
 const o=C.off,was={stats:o.start.stats,adv:o.start.adv,skill:o.start.skill,soc:o.start.soc};
 const gained=[...ORDER.map(k=>[STAT[k],C.stats[k]-was.stats[k]]),...Object.keys(SKILL).map(k=>[SKILL[k],C.skill[k]-was.skill[k]]),...Object.keys(ADV).map(k=>[ADV[k],C.adv[k]-was.adv[k]]),...Object.keys(SOC).map(k=>[SOC[k],C.soc[k]-was.soc[k]])].filter(q=>Math.abs(q[1])>=.05);
 const days=Math.min(SEASON,C.day-1),kept=o.team&&onTeam(),capped=C.offDone>=3,short=kept&&o.practiced<o.need;let team='';
 if(kept&&short&&full){team=`You turned up to ${o.practiced} of ${o.need} practices, so ${C.club} gave your place away.`;Object.assign(C,{team:null,club:'',squad:[],chem:40})}
 else if(kept){C.chem=clamp(C.chem+(full?10:-8),0,100);team=full?`${C.club} are glad to have you back. Chemistry ${C.chem}.`:`${C.club} expected a full year and got less. Chemistry ${C.chem}.`}
 if(full)C.offDone++;
 const worn=wearDown(stageOf());
 C.offLast=C.season;C.hist=[...C.hist,{s:C.season,tour:0,club:0}].slice(-12);
 winterMates();allRivals().forEach(r=>{r.lv++;r.heat=0});
 Object.assign(C,{off:null,brk:true,season:C.season+1,age:C.age+1,day:1,week:1,done:{},cal:baseCal(C.season+1),leagues:[],fresh:100,teamOut:false,teamQ:0,champs:[],tour:{},cpts:{},up:false,hype:1});
 C.news=`Back to competing. Season ${C.season}. ${goalText()}`;timeTab=0;ensureClub();saveC();hub();
 // hub may have opened the class picker: it comes back after this summary
 openDlg(`<h2 id="dt">${full?'A year well spent':'Back early'}</h2><p>${plural(days,'day')} away from matches.${full&&!capped?` Your stats can now reach ${statCap()}.`:''} ${esc(team)}</p>${changesHTML(gained)||''}${wearText(worn)}<p>The rivals trained too, and all eyes are on your comeback.</p>${acts([['go','Back to competing']])}`,'go');on('go',hub)}

/* ---------- The club house while you're away from competing ---------- */
const offCardHTML=()=>{const o=C.off;return `<div class="event soon"><p class="when">Back competing in ${plural(SEASON+1-C.day,'day')}</p><h2>Year off</h2><p>Everything you practice pays ${Math.round((OFF_BOOST-1)*100)}% more.${o.need?` ${esc(C.club)} expect ${o.need} team practices: you’ve been to ${o.practiced}.${o.fee?` Holding fee ${cash(o.fee)} a week.`:''}`:''}</p>
 <p class="hint">Or run the rest of the year on a routine:</p><div class="eacts">${Object.entries(PRESETS).map(([k,[n]])=>`<button class="alt" data-pre="${k}">${n}</button>`).join('')}</div><p><button class="alt small" id="oquit">Cut the year short</button></p></div>`};
function bindOffCard(){
 const o=C.off;
 $('hnext').querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{audio();const [n]=PRESETS[b.dataset.pre];
  openDlg(`<h2 id="dt">${n}</h2><p>Run the last ${plural(SEASON+1-C.day,'day')} on this routine? It rests you when you’re tired${o.need>o.practiced?' and keeps your team practices':''}. It practices a little below your best drill.${PRESETS[b.dataset.pre][1].includes('camp')?` It goes to training camp up to twice, at ${cash(CAMP[C.tier])} each.`:''}</p>${acts([['go','Run the year'],['no','Back']])}`,'go');$('no').dataset.esc=1;on('no',hub);on('go',()=>offRun(b.dataset.pre))});
 on('oquit',()=>{openDlg(`<h2 id="dt">Cut the year short?</h2><p>You go straight to next season. You keep what you’ve gained, but your stats’ ceiling doesn’t rise${o.team?` and ${esc(C.club)} will think less of you`:''}. The titles you gave up don’t come back.</p>${acts([['go','End the year off'],['no','Keep training']])}`,'no');$('no').dataset.esc=1;on('no',hub);on('go',()=>offEnd(false))})}

function yearOf(o){
 const q=o.off,int=(v,a,b)=>Math.round(num(v,a,b,a));
 let off=null;
 if(q){const nums=(src,keys)=>Object.fromEntries(keys.map(k=>[k,num(src?.[k],0,999,0)])),
   did=q.practiced??(Array.isArray(q.plan)?q.plan.slice(0,int(q.week,1,13)-1).filter(x=>x==='squad').length:0); // older saves kept a weekly schedule
  off={team:typeof q.team==='string'?q.team.slice(0,20):null,need:int(q.need,0,6),fee:int(q.fee,0,1000),practiced:int(did,0,99),last:String(q.last||'').slice(0,12),streak:int(q.streak,0,2),
   start:{stats:nums(q.start?.stats,['b','c','s','e']),adv:nums(q.start?.adv,['hold','position','ski']),skill:nums(q.start?.skill,['trg','foc','vis','bal','adp']),soc:nums(q.start?.soc,['intel','charm'])}}}
 return {off,offDone:int(o.offDone,0,99),offLast:int(o.offLast,0,99)}}
