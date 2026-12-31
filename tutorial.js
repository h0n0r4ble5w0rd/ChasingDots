// The basics, three ways: a practice on the range before the back yard (practice.js), a tour of the club house
// by using it, and a guide that can be read any time. Every one of them can be skipped.

const tutRings=(cx,cy)=>[54,45,36,27,18,9].map((r,i)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${i>2?'#14213d':'#fbfaf4'}" stroke="${i>2?'#fbfaf4':'#14213d'}" stroke-width="1"/>`).join('')+`<circle cx="${cx}" cy="${cy}" r="2.5" fill="#cf1f2b"/>`;
const tutPic=body=>`<svg class="tutpic" viewBox="0 0 320 130" aria-hidden="true"><rect width="320" height="130" fill="#fff1df"/>${body}</svg>`;
const TUT_AIM=tutPic(tutRings(160,65)+`<path d="M62 100C90 70 96 40 130 44s14 50 44 44 6-40-10-36-16 18-4 13" fill="none" stroke="#cf1f2b" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6"/><circle cx="160" cy="65" r="13" fill="none" stroke="#cf1f2b" stroke-width="3"/>`);

/* before the first drill */
function rangeTour(){
 openDlg(`<h2 id="dt">Learn the shot</h2><p>A minute of practice before your first drill. Each step waits until you’ve done it.</p>${TUT_AIM}<div class="acts"><button class="go" id="go">Start practicing</button><button class="alt" id="alt2">Skip the tutorial</button></div>`,'go');
 on('go',()=>shotPractice('Start my first drill',()=>{C.tut.range=1;saveC();kidHub()}));
 on('alt2',()=>{Object.assign(C.tut,{on:0,range:1,hub:1});saveC();shut()})}
/* ---------- The guide: short chapters, readable any time ---------- */
const lines=L=>`<ul class="tips">${L.map(([b,t])=>`<li><b>${b}</b> ${t}</li>`).join('')}</ul>`;
// the gear that changes any of these, read off the shop's own list so it can't go stale
const gearFor=(...keys)=>KIT.filter(q=>q.shelf!=='Team'&&keys.some(k=>q.fx[k])).map(q=>q.name.toLowerCase()).join(', ');
const CHAPTERS={
 fix:{name:'What does what',sub:'Why shots land wide, and what fixes it',cards:()=>[
  ['Why shots land wide',lines([['The sight swings.',`Train Control, and the position you shoot in. Balance and Vision help. Gear: ${gearFor('sway','c')}.`],['Shots scatter anyway.',`Even a clean shot lands a little off. Gear: ${gearFor('spread','rsp','psp')}.`],['The squeeze pulls it.',`Break between heartbeats. Control and Trigger help. Gear: ${gearFor('flinch','squeeze')}.`]])],
  ['Nerves, arms and breath',lines([['A racing heart:',`train Stress management. Lower your rifle to calm down. Gear: ${gearFor('nerve','pulse','calm','s')}.`],['Tired arms:',`train Efficiency, and rest between shots. Gear: ${gearFor('drain','recover','e')}.`],['A short steady hold:',`train Breathing. Gear: ${gearFor('breath','window','b')}.`]])],
  ['Where to start',lines([['Rest before a match.','No gear makes up for being worn out.'],['Train the four core proficiencies,','then the position you compete in.'],['Buy rifle, sights and jacket','before anything fancy.'],['The Shop','shows exactly what each upgrade changes before you pay.']])]]},
 junior:{name:'Junior years',sub:'Ages 16 and 17',cards:()=>[
  ['Two short seasons',lines([['14 weeks each,','and one thing to do each week.'],['Four meets','a season. Nothing rides on them but confidence and pocket money.'],['An allowance','of credits comes every week. It buys junior kit.'],['Coaches, teams, sponsors and travel','open at 18. Spare credits turn into starting money.']])],
  ['Your story and trait',lines([['Your story','sets your allowance and how sure of yourself you start.'],['Your trait','makes one proficiency or skill train faster and count for more.'],['It also','makes another one train slower.']])]]},
 disc:{name:'Disciplines',sub:'Four paths, three steps each',cards:()=>[
  ['Where you start',lines([['Indoor, outdoor, field or action.','You pick one before the junior years.'],['At 18','the first step of all four paths is open.'],['You shoot one','in every competition, and may change as a season starts.']])],
  ['Moving along a path',lines([...Object.entries(PATHS).map(([p,P])=>[`${P.name}:`,`${Object.values(CLASSES).filter(c=>c.path===p).map(c=>c.name).join(', then ')}. Grows with ${STAT[P.stat].toLowerCase()}.`]),['One step at a time.',`Win ${STEPWINS} matches in a discipline and grow the path’s proficiency to open the one after it.`],['Your starting path',`opens its later steps ${HOMEOFF} points sooner.`]])]]},
 nerve:{name:'Confidence and form',sub:'Why some days are better than others',cards:()=>[
  ['Confidence',lines([['Shoot better than your usual','and it rises. Shoot worse and it drops.'],['Duels and walking out','move it too.'],['It drifts back','toward the middle over time.']])],
  ['When it’s low',lines([['Back to basics,','under Rest and work, wins some of it back.']])],
  ['Shooting form',lines([['Every shot','it can click, and the sight goes calm, or slip.'],['It grows','with confidence, freshness, Focus and Balance.']])]]},
 days:{name:'Days and training',sub:'What to do between matches',cards:()=>[
  ['A season is 100 days',lines([['Matches','fall on fixed days. Everything before them is yours to plan.'],['Each activity','takes days. Pick its tile under Plan your days to see how many.'],['Optional dates','can be skipped.'],['After day 100','you choose how to spend the break.']])],
  ['Eight proficiencies',lines([['Four core:','breathing, control, stress management and efficiency.'],['Four positions:','prone, kneeling, standing and movement. Each counts in the matches shot that way.'],['Seven skills','sit beside them, Intel and Charm among them.']])],
  ['Training is how you improve',lines([['Core drills','raise a core proficiency, the position beside it and a skill.'],['Position drills','lead with the position instead.'],['Press a tile,','choose how hard, then play the drill or take routine practice.'],['Playing it well','teaches up to twice as much.']])],
  ['Use it or lose it',lines([['Numbers slip','a little between seasons.'],['Skipping practice or running yourself down','can leave you ill or hurt.']])],
  ['Three kinds of days',lines([['Training','raises both wheels.'],['With others','is your squad, coaches and clubhouse.'],['Rest and work','restores freshness and pays for kit.']])]]},
 rest:{name:'Freshness and rest',sub:'The thing most first seasons miss',cards:()=>[
  ['Freshness runs out',lines([['Training, shifts and matches','all wear it down.'],['Run low','and you train and shoot worse.'],['Rest','brings it back.']])],
  ['Rest on purpose',lines([['Arrive rested.','Ease off before a big match.'],['Rest until then','jumps to the next match.']])]]},
 match:{name:'Matches and moving up',sub:'Where the season is heading',cards:()=>[
  ['Reading a match',lines([['Take your sighters','first if you get them. A coach gets you sighters.'],['Breathe, settle, squeeze','between heartbeats. A shot on the beat jumps a little.'],['A tired or nervous shooter','shakes more. Freshness and Stress both matter.']])],
  ['Find your tempo',lines([['Take the same time','for each shot, and you find a rhythm.'],['The Tempo bar','shows it. Break the shot while the dot is bright.']])],
  ['Watching the others',lines([['The standings move','while you shoot.'],['In a final,','the lowest goes home. Use any wait to rest your arms.']])],
  ['Moving up',lines([['Six stages:','independent, county, club, national squad, continental circuit, world circuit.'],['Your goal','is written under the calendar. Press Career map below it to see your whole road.'],['Each stage','brings something new. Your story and trait can open one or two things early.']])]]},
 scoring:{name:'How shots are scored',sub:'Whole rings to thousandths, and the 11',cards:()=>[
  ['Four levels',lines([['Base:','whole rings.'],['Integer:','tenths, from club shooter.'],['Decimal:','hundredths, from the continental circuit.'],['Deep:',`thousandths, after ${DEEPAT} world titles.`]])],
  ['The perfect shot',lines([['Dead center','counts 11, and never more.'],['Inner tens','split level whole-ring cards: 97-5 is 97 with 5 inners.'],['Multiplayer','is always scored deep.']])]]},
 nervebeat:{name:'Your heart',sub:'The meter, and how to bring it down',cards:()=>[
  ['Read the meter',lines([['Each beat','nudges the sight while the dot is red.'],['A racing heart','kicks harder, so shoot between beats.']])],
  ['Bring it down',lines([['Lower your rifle','between shots and breathe.'],['Focus,','once you have it, quiets everything for a few seconds.']])]]},
 team:{name:'Your team',sub:'Squads, injuries and the championship',cards:()=>[
  ['The squad',lines([['The coach picks','the strongest fit teammates.'],['Press Pick','on the squad page to keep someone in.']])],
  ['Chemistry',lines([['It slips','when you don’t train with them.'],['Squad sessions and team nights','hold it up and earn club points for upgrades.']])],
  ['The championship',lines([['Local series, regionals, nationals,','then the Continental Club Cup.'],['Finish high enough','to go through.'],['Changing clubs','keeps you in only if the new one is still in it.']])],
  ['Building the club',lines([['Upgrades','are under Team.'],['Deeper ones','show up once you’re close to them.']])]]},
 money:{name:'Money, gear and people',sub:'What to spend on, and who helps',cards:()=>[
  ['Money',lines([['Prizes, sponsors and shifts','bring it in. Entry fees, coaches and kit take it out.'],['Gear','helps in every match and shows on your shooter.'],['You can’t buy it all,','so start with what you feel on the line: rifle, sights, jacket.']])],
  ['People',lines([['Coaches','make drills pay more.'],['A team','shoots with you and builds chemistry.'],['Charm and Intel','win sponsors, calm rivals and help you sight in.'],['Moments before and after matches','build Charm. Some days bring none, some bring six.']])]]},
 map:{name:'Finding your way',sub:'Where everything lives',cards:()=>[
  ['Where to do things',lines([['Gear:','shop, setup, your room and your look.'],['Shooter:','techniques and your discipline.'],['People:','coaches, rivals and sponsors.'],['Team:','your squad, clubs and club upgrades.'],['World:','scenes, titles, away meets and private leagues.'],['Multiplayer:','matches against other players.']])],
  ['Only what you’ve earned',lines([['Things show up','once you can use them. The line under the menu says what’s next.'],['When something opens,','you’re offered a quick walk to it. You can skip it.']])],
  ['Where to read things',lines([['Records,','at the top, holds your stats, standings and the leaderboard.'],['Nothing there','spends days or money, so look as often as you like.'],['Your two wheels','show proficiencies and skills at a glance.']])]]}};
const CHAPTER_LIST={shoot:{name:'Shooting a shot',sub:'Practice it: aim, breathe, squeeze, and your heart'},...CHAPTERS};
// with a shooter on the go, there is also their own discipline to practice and the club house to be shown round
const guideExtras=()=>{if(!C||C.kid!=null||lockedOut()||!C.trait)return {};
 return {mine:{name:`Practice ${cls().name}`,sub:'Try your discipline with nothing at stake'},walk:{name:'Tour the club house',sub:'Press your way round it again'}}};
function guideDlg(){
 openDlg(`<h2 id="dt">How to play</h2><p>Pick what you want to go over.</p><div class="chapters">${Object.entries({...guideExtras(),...CHAPTER_LIST}).filter(([id])=>id!=='team'||!C||!isLocked('teams')).map(([id,c])=>`<button type="button" data-ch="${id}"><b>${c.name}</b><span>${c.sub}</span></button>`).join('')}</div>${acts([['no','Close']])}`,'no');$('no').dataset.esc=1;on('no',shut);
 $('dlg').querySelectorAll('[data-ch]').forEach(x=>x.onclick=()=>{audio();const id=x.dataset.ch;
  if(id==='shoot')shotPractice('Done',guideDlg);else if(id==='mine')discPractice(C.cls,guideDlg);else if(id==='walk')tourAgain();else deck(CHAPTERS[id].cards(),0,guideDlg)})}
const howToPlay=guideDlg;
function deck(cards,i,done,skip){
 const [title,body]=cards[i],last=i===cards.length-1;
 openDlg(`<p class="step">${i+1} of ${cards.length}</p><h2 id="dt">${title}</h2>${body}<div class="acts"><button class="go" id="go">${last?'Done':'Next'}</button>${i?'<button class="alt" id="alt1">Back</button>':''}${skip&&!last?'<button class="alt" id="alt2">Stop here</button>':''}</div>`,'go');
 on('go',()=>last?done():deck(cards,i+1,done,skip));on('alt1',()=>deck(cards,i-1,done,skip));on('alt2',skip)}

/* ---------- Welcome back: after a layout change, or a week or more away ---------- */
const SEENKEY='chasingdots.seen',AWAY=7*864e5;
function awayDays(){let t=0;try{t=+localStorage.getItem(SEENKEY)||0;localStorage.setItem(SEENKEY,Date.now())}catch{}return t?Date.now()-t:0}
function whereNow(){const e=nextEv();return lines([['Season '+C.season+', day '+Math.min(C.day,SEASON)+'.',goalText()],['Next up:',e?`${e.name}, day ${e.day}.`:'the end of the season.'],['You have','freshness '+C.fresh+' and '+cash(C.money)+'.']])}
/* the last big change to how the game plays, told once to every career that was already under way */
const NEWS=[['Six stages, not four.','County shooter and continental circuit are new. You keep your place.'],['Standings are live.','Others shoot at their own pace, and in finals you may have to wait for them.'],['Seasons differ.','Quiet or busy, with many new optional dates and surprises.'],['Your heart,','up to the club stage, now follows the meter: stay calm and it barely touches you.'],['Legend.','Your career started before the coming overhaul, and keeps this mark.']];
function welcomeBack(){
 const gone=awayDays()>AWAY,moved=!C.tut.ref,changed=C.legend&&!C.tut.six&&(C.season>1||C.day>1||C.log.length>0);
 if(C.off||C.tut.on||!(gone||moved||changed)||!$('veil').hidden)return false;
 C.tut.ref=1;C.tut.six=1;saveC();
 if(changed){openDlg(`<h2 id="dt">Welcome back, ${esc(C.name)}</h2><p>The game has changed since your last shot.</p>${lines(NEWS)}<div class="acts"><button class="go" id="go">Show me my path</button><button class="alt" id="alt2">Show me around</button><button class="alt" id="alt1">Carry on</button></div>`,'go');
  on('go',pathDlg);on('alt2',tourAgain);on('alt1',hub);return true}
 openDlg(`<h2 id="dt">Welcome back, ${esc(C.name)}</h2><p>${moved?'The main screen has been rearranged.':'It’s been a while.'}</p>${whereNow()}<p>Want to be shown around again?</p><div class="acts"><button class="go" id="go">Show me around</button><button class="alt" id="alt1">No thanks</button></div>`,'go');
 on('go',tourAgain);on('alt1',hub);return true}

/* ---------- The club house, by using it ---------- */
// Each step lights one control and waits for it to be pressed. Where that opens a page, a second half (then)
// waits for it to be closed or for the job to be done. A step whose control isn't there is passed over.
const narrow=()=>matchMedia('(max-width:900px)').matches;
const atHub=()=>scr==='hub'&&$('veil').hidden;
const jrWeek=()=>C.jr?C.jr.y*100+C.jr.w:0;
const tourVal=v=>typeof v==='function'?v():v;
const closeIt=(title,text,extra)=>({free:1,title,text,until:atHub,...extra});
const press=(at,title,text,then,extra)=>({at,press:true,title,text,then,...extra});
// the first one runs in the first junior week, so the basics are known before they matter
const tourJunior=()=>[
 press('#htime .grid','Spend your first week','A junior week holds one thing. Each practice builds a core proficiency, the position beside it and a skill, and costs some of your freshness, the bar above. Press the Suggested tile, or any other.',
  closeIt('Do the week','Play the drill yourself, or take routine practice. Playing it well teaches up to twice as much.',
   {when:()=>!!$('dlg').querySelector('.take'),until:w=>atHub()&&jrWeek()!==w.week,back:w=>atHub()&&jrWeek()===w.week}),
  {press:'[data-a]',start:w=>w.week=jrWeek()}),
 ...(narrow()?[press('#hswitch [data-v="stats"]','See what you’ve built','Press My stats.',
   press('#hswitch [data-v="plan"]','Your two wheels','Eight proficiencies, four core and four for positions, are how you shoot. Seven skills are your tools. Press Plan my week to go back.'))]
  :[press('#hrec','Your two wheels','On the right are your eight proficiencies, four core and four for positions, and your seven skills. For the numbers behind them, press Records, at the top.',
   closeIt('Just for reading','Nothing in here spends a week or a credit. Close it to go on.'))]),
 press('#hinbox','Your inbox','Messages after a meet or a match collect here. Press it.',closeIt('Your inbox','A number on the button means something is new. Close it to go on.')),
 press('#hnav [data-j="shop"]','Junior kit','Your allowance arrives every week. Press Junior kit to see what it buys.',closeIt('Small upgrades','What you buy stays with you as an adult. Close this when you’ve looked.')),
 {at:'#hnext',next:'Start playing',title:'Your meets',text:()=>`There are four a season, and you shoot ${cls().name}. Coaches and leagues open at 18. To practice any of this again, go to the main menu and press How to play.`}];
// the second runs as the first adult season starts, and covers what is new by then
const tourAdult=()=>[
 press('#htime .grid','Plan your days','An adult season is 100 days, and training takes several. Press a tile to see what it costs.',
  closeIt('Do it, or back out','The card shows the days and freshness it takes. Do it now, or press Back and choose later.',{when:()=>!!$('dlg').querySelector('.take')}),{press:'[data-a]'}),
 press('#htime .seg [data-tt="2"]','More than training','Days also go on your squad and coaches, or on rest and paid work. Press Rest and work.'),
 press('#hpath','Where you’re headed','Press the career map to see the six stages and what moves you up.',closeIt('Six stages','Your next step is written on it. Close it to go on.')),
 press('#hnav [data-g="gear"]','Gear','Press Gear: the shop, your setup, your room and your look.',closeIt('It shows on the line','What you buy helps in matches and changes how you look. Close this when you’ve looked.')),
 press('#hrec','Records','Press Records, at the top. Nothing in there spends days or money.',closeIt('Just for reading','Your stats, standings and the leaderboard. Close it to go on.')),
 {at:'#hnext',next:'Start playing',title:'What’s next',text:'Your next date shows here, and on its day you enter from here. To practice any of this again, go to the main menu and press How to play.'}];

let guided=null,touring=false; // touring: on the way into a tour, so no popup gets in front of it
function tourStart(steps,end){
 if(guided)return;showView('plan');
 const el=document.createElement('div');el.id='tour';el.hidden=true;
 el.innerHTML=`<div id="tspot" aria-hidden="true"></div><i class="tblock"></i><i class="tblock"></i><i class="tblock"></i><i class="tblock"></i><div id="tcard" class="paper" role="dialog" aria-labelledby="thead"></div>`;
 document.body.appendChild(el);
 addEventListener('click',tourClick,true);addEventListener('keydown',tourKey,true);addEventListener('scroll',tourMoved,true);addEventListener('resize',tourMoved);
 guided={steps,i:0,half:0,end,painted:false,timer:setInterval(tourTick,120)};tourEnter()}
function tourDrop(){
 if(!guided)return;clearInterval(guided.timer);guided=null;$('tour')?.remove();document.querySelector('.tnote')?.remove();
 removeEventListener('click',tourClick,true);removeEventListener('keydown',tourKey,true);removeEventListener('scroll',tourMoved,true);removeEventListener('resize',tourMoved)}
// the shade keeps up with a scroll: waiting for the next tick would leave it over the very button it points at
function tourMoved(){if(guided&&!$('tour').hidden&&guided.painted)tourPlace()}
function tourEnd(skipped){if(!guided)return;const end=guided.end;tourDrop();end?.(skipped===true)}
const tourPart=()=>{const s=guided.steps[guided.i];return guided.half?s.then:s};
function tourTarget(){const at=tourVal(tourPart().at),e=at&&document.querySelector(at);return e&&e.getClientRects().length?e:null}
function tourEnter(){
 while(!guided.half&&guided.i<guided.steps.length&&guided.steps[guided.i].at&&!tourTarget())guided.i++;
 if(guided.i>=guided.steps.length){tourEnd();return}
 tourPart().start?.(guided);guided.painted=false;tourTick()}
function tourNext(){
 if(!guided)return;document.querySelector('.tnote')?.remove();
 if(!guided.half&&guided.steps[guided.i].then)guided.half=1;else{guided.half=0;guided.i++}tourEnter()}
function tourTick(){
 if(!guided)return;
 if(scr==='title'){tourDrop();return} // left for the main menu: it starts again next time
 let p=tourPart();
 if(p.until?.(guided)){tourNext();return}
 if(p.back?.(guided)){guided.half=0;guided.painted=false;p=tourPart()}
 const el=$('tour');
 // on an open page the hint is written into the page itself, where it can't cover a button
 if(p.free){el.hidden=true;if(!$('veil').hidden&&(!p.when||p.when()))tourNote();return}
 // out of the way while you shoot, or while something else is open over the club house
 const show=(p.dlg?scr==='hub'&&!$('veil').hidden:atHub())&&!!tourTarget();
 if(!show){el.hidden=true;return}
 const was=el.hidden;el.hidden=false;
 if(was||!guided.painted)tourPaint();else tourPlace()}
const tourSays=p=>`<p class="step">${guided.i+1} of ${guided.steps.length}</p><h2 id="thead">${p.title}</h2><p aria-live="polite">${tourVal(p.text)}</p><div class="acts">${p.next?`<button type="button" class="go" id="tnext">${p.next}</button>`:'<button type="button" class="alt" id="tskip">Skip the tour</button>'}</div>`;
const tourButtons=()=>{on('tnext',tourNext);on('tskip',()=>tourEnd(true))};
function tourNote(){
 const k=`${guided.i}.${guided.half}`,had=$('dlg').querySelector('.tnote');if(had?.dataset.k===k)return;had?.remove();
 $('dlg').insertAdjacentHTML('afterbegin',`<div class="tnote" data-k="${k}">${tourSays(tourPart())}</div>`);tourButtons();
 $('veil').scrollTop=$('dlg').scrollTop=0} // some pages open part way down, and the hint is at the top
function tourPaint(){
 const p=tourPart();guided.painted=true;
 $('tcard').innerHTML=tourSays(p);tourButtons();
 const t=tourTarget();let r=t.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight){t.scrollIntoView({block:r.height>innerHeight/2?'start':'center'});r=t.getBoundingClientRect()}
 // on a short screen, move the control to the top so the card has somewhere to go that isn't on top of it
 const need=$('tcard').offsetHeight+22;if(innerHeight-r.bottom<need&&r.top<need)t.scrollIntoView({block:'start'});
 (p.next?$('tnext'):t.matches('button')?t:t.querySelector('button:not([disabled])')||$('tskip')).focus({preventScroll:true});
 tourPlace()}
/* the lit box sits over the control, the rest is shut off, and the card goes wherever there's room */
function tourPlace(){
 const card=$('tcard'),W_=innerWidth,H_=innerHeight,cw=card.offsetWidth,ch=card.offsetHeight,p=tourPart();
 const t=tourTarget();if(!t)return;
 const r=t.getBoundingClientRect(),pad=6,left=Math.max(2,r.left-pad),right=Math.min(W_-2,r.right+pad),top=Math.max(2,r.top-pad),fits=H_-r.bottom-pad>=ch+16||top>=ch+16;
 // a control too tall to leave room for the card is lit only down to where the card begins
 const bottom=Math.max(top+44,Math.min(H_-2,r.bottom+pad,fits?H_:H_-ch-20));
 Object.assign($('tspot').style,{left:`${left}px`,top:`${top}px`,width:`${right-left}px`,height:`${bottom-top}px`});
 const boxes=[[0,0,W_,top],[0,bottom,W_,H_-bottom],[0,top,left,bottom-top],[right,top,W_-right,bottom-top]];
 $('tour').querySelectorAll('.tblock').forEach((e,i)=>{const [x,y,w,h]=boxes[i];Object.assign(e.style,{left:`${x}px`,top:`${y}px`,width:`${Math.max(0,w)}px`,height:`${Math.max(0,h)}px`})});
 let x=clamp(r.left,12,Math.max(12,W_-cw-12)),y=H_-bottom>=ch+16?bottom+12:top>=ch+16?top-ch-12:null;
 // neither under nor over it: beside it, if there's a side with room
 if(y===null){const side=W_-right>=cw+16?right+12:left>=cw+16?left-cw-12:null;if(side===null)y=H_-ch-8;else{x=side;y=clamp(top,8,Math.max(8,H_-ch-8))}}
 card.style.left=`${x}px`;card.style.top=`${y}px`}
function tourClick(e){
 if(!guided||$('tour').hidden)return;const p=tourPart();if(!p.press)return;const t=tourTarget();if(!t||!t.contains(e.target))return;
 if(p.press!==true&&!e.target.closest?.(p.press))return;
 setTimeout(()=>{if(guided&&tourPart()===p)tourNext()},0)}
function tourKey(e){
 if(!guided||$('tour').hidden)return;
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();tourEnd(true)}
 else if(e.key==='Tab'){const t=tourTarget(),L=[...(!t?[]:t.matches('button')?[t]:t.querySelectorAll('button:not([disabled])')),...$('tcard').querySelectorAll('button')],i=L.indexOf(document.activeElement);
  e.preventDefault();L[(i+(e.shiftKey?-1:1)+L.length)%L.length]?.focus()}}

// the one a new career gets
function hubTour(){
 if(guided){tourTick();return}
 const jr=!!C.jr;
 tourStart(jr?tourJunior():tourAdult(),skipped=>{
  // finishing the junior tour leaves the adult one to come; skipping either ends them both
  if(jr)Object.assign(C.tut,{jr:1,range:1},skipped?{on:0,hub:1}:{});else Object.assign(C.tut,{on:0,range:1,hub:1});
  saveC();$('hub').scrollTop=0;if(!jr&&atHub())introCheck()})}
// and the same again for anyone who asks
function tourAgain(){
 touring=true;hub();touring=false;if(C.tut.on||guided)return;
 tourStart(C.jr?tourJunior():tourAdult())}
