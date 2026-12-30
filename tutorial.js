// The basics, three ways: cards about shooting before the back yard, a tour of the club house as the first
// season starts, and a guide that can be read any time. Returning players are offered a short refresher.
// Every step can be skipped.

const tutRings=(cx,cy)=>[54,45,36,27,18,9].map((r,i)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${i>2?'#14213d':'#fbfaf4'}" stroke="${i>2?'#fbfaf4':'#14213d'}" stroke-width="1"/>`).join('')+`<circle cx="${cx}" cy="${cy}" r="2.5" fill="#cf1f2b"/>`;
const tutPic=body=>`<svg class="tutpic" viewBox="0 0 320 130" aria-hidden="true"><rect width="320" height="130" fill="#fff1df"/>${body}</svg>`;
const TUT_PICS={
 aim:tutPic(tutRings(160,65)+`<path d="M62 100C90 70 96 40 130 44s14 50 44 44 6-40-10-36-16 18-4 13" fill="none" stroke="#cf1f2b" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6"/><circle cx="160" cy="65" r="13" fill="none" stroke="#cf1f2b" stroke-width="3"/>`),
 breath:tutPic(`<path d="M10 78q20-52 40 0t40 0" fill="none" stroke="#4b5876" stroke-width="3"/><path d="M90 78h130" stroke="#1c74b0" stroke-width="6"/><path d="M220 78c8 0 10-10 16 6s8-24 14 2 10-26 16 8 10-22 16 4 12-6 28-4" fill="none" stroke="#cf1f2b" stroke-width="3"/><g font-size="13" font-weight="700" fill="#14213d" text-anchor="middle"><text x="50" y="118">Breathing</text><text x="155" y="118">Held and steady</text><text x="270" y="118">Too long</text></g>`),
 squeeze:tutPic(`<rect x="24" y="52" width="208" height="26" fill="#fbfaf4" stroke="#14213d" stroke-width="2"/><path d="M25 53h150v24H25z" fill="#14213d"/><path d="M232 65h20" stroke="#14213d" stroke-width="3"/><path d="M276 65l-20-7 6 7-6 7zM276 65l20-22-12 18 26-3-24 11 20 16-26-10z" fill="#cf1f2b"/><g font-size="13" font-weight="700" fill="#14213d"><text x="24" y="40">Keep it pressed</text><text x="276" y="112" text-anchor="middle">Shot</text></g>`),
 beat:tutPic(`<path d="M10 66h40l8-30 10 56 8-26h66l8-30 10 56 8-26h66l8-30 10 56 8-26h50" fill="none" stroke="#cf1f2b" stroke-width="3" stroke-linejoin="round"/><g fill="#1c74b0" opacity=".25"><rect x="84" y="20" width="50" height="90"/><rect x="176" y="20" width="50" height="90"/></g><text x="109" y="123" font-size="13" font-weight="700" fill="#14213d" text-anchor="middle">Shoot here</text>`)};

const TUT_RANGE=[
 ['aim','Aim',()=>`The sight never sits still. ${isTouch()?'Drag on the round view':'Move the mouse'} to bring it back to the middle and let it settle. The very center of a target scores 10.9.`],
 ['breath','Hold your breath',()=>`${isTouch()?'Tap Hold breath':'Press the right mouse button, or F'}, and the wobble calms down. The arc around the view shows how long you have. Past that it gets worse than before, so let go and start again.`],
 ['squeeze','Squeeze the trigger',()=>`${isTouch()?'Press Squeeze':'Hold the left mouse button or Space'} and keep it there. The shot breaks once the trigger has had enough, so keep your aim while you wait. Letting go early starts it over.${isTouch()?' Would another corner suit your thumb? Pause and move the buttons.':''}`],
 ['beat','Watch your heart, later on',()=>`The back yard is forgiving. In real matches each heartbeat nudges the sight, and the dot under it turns red. Start your squeeze just after a beat and the shot breaks in the quiet.`]];

function rangeCards(i,done,skip){
 const [pic,title,text]=TUT_RANGE[i],last=i===TUT_RANGE.length-1;
 openDlg(`<p class="step">${i+1} of ${TUT_RANGE.length}</p><h2 id="dt">${title}</h2>${TUT_PICS[pic]}<p>${text()}</p><div class="acts"><button class="go" id="go">${last?'Got it':'Next'}</button>${i?'<button class="alt" id="alt1">Back</button>':''}${skip?'<button class="alt" id="alt2">Skip the tutorial</button>':''}</div>`,'go');
 on('go',()=>last?done():rangeCards(i+1,done,skip));on('alt1',()=>rangeCards(i-1,done,skip));on('alt2',skip)}

/* before the first drill */
function rangeTour(){
 rangeCards(0,()=>{C.tut.range=1;saveC();shut()},()=>{Object.assign(C.tut,{on:0,range:1,hub:1});saveC();shut()})}
/* ---------- The guide: short chapters, readable any time ---------- */
const lines=L=>`<ul class="tips">${L.map(([b,t])=>`<li><b>${b}</b> ${t}</li>`).join('')}</ul>`;
const CHAPTERS={
 junior:{name:'Junior years',sub:'Ages 16 and 17',cards:()=>[
  ['Two short seasons',lines([['14 weeks each,','and one thing to do each week.'],['Four meets','a season. Nothing rides on them but confidence and pocket money.'],['An allowance','of credits comes every week. It buys junior kit.'],['Coaches, teams, sponsors and travel','open at 18. Spare credits turn into starting money.']])],
  ['Your story and trait',lines([['Your story','sets your allowance and how sure of yourself you start.'],['Your trait','makes one proficiency train faster and count for more.'],['It also','makes another one train slower.']])]]},
 disc:{name:'Disciplines',sub:'Four paths, three steps each',cards:()=>[
  ['Where you start',lines([['Indoor, outdoor, field or action.','You pick one before the junior years.'],['At 18','the first step of all four paths is open.'],['You shoot one','in every competition, and may change as a season starts.']])],
  ['Moving along a path',lines([...Object.entries(PATHS).map(([p,P])=>[`${P.name}:`,`${Object.values(CLASSES).filter(c=>c.path===p).map(c=>c.name).join(', then ')}. Grows with ${STAT[P.stat].toLowerCase()}.`]),['Your starting path',`opens its later steps ${HOMEOFF} points sooner.`]])]]},
 nerve:{name:'Confidence and form',sub:'Why some days are better than others',cards:()=>[
  ['Confidence',lines([['Shoot better than your usual','and it rises. Shoot worse and it drops.'],['Duels and walking out','move it too.'],['It drifts back','toward the middle over time.']])],
  ['When it’s low',lines([['Under 50','it only counts half against you on the line.'],['Back to basics,','under Rest and work, wins some of it back.']])],
  ['Shooting form',lines([['A hidden stat.','Every shot in a match, it can click or slip.'],['When it clicks','the sight is unusually calm.'],['When it slips','the shot can get away from you.'],['It comes from','confidence, freshness, and your Focus and Balance skills.']])]]},
 days:{name:'Days and training',sub:'What to do between matches',cards:()=>[
  ['A season is 100 days',lines([['Matches','fall on fixed days. Everything before them is yours to plan.'],['Each activity','takes days. Pick its tile under Plan your days to see how many.'],['Seasons differ.','Some are quiet, some busy. Skip the optional dates you don’t want.'],['After day 100','you choose how to spend the break.']])],
  ['Training is how you improve',lines([['Seven tasks','each raise a proficiency and a skill together.'],['Press a tile,','choose how hard to work, then play the drill or take routine practice.'],['Playing the drill','well teaches up to twice as much as routine practice.'],['Hard sessions','take longer and tire you more. Light ones are quick.'],['Every stat','can only climb so far in one session, so train often.']])],
  ['Use it or lose it',lines([['Every season ends','with a small drop in every number, before the break can win it back.'],['Weeks without practice','raise your odds of catching something or getting hurt. So does running yourself down.'],['Ill or hurt,','your numbers are down for a week or more. Rest shortens it.'],['Matches alone','only take a number so far. Practice does the rest.']])],
  ['Three kinds of days',lines([['Training','raises both wheels.'],['With others','covers your squad, coaches and time at the clubhouse.'],['Rest and work','gets your freshness back and pays for kit.']])]]},
 rest:{name:'Freshness and rest',sub:'The thing most first seasons miss',cards:()=>[
  ['Freshness runs out',lines([['Training, shifts and matches','all wear it down.'],['Under 30','training pays about half, and your arms give out sooner on the line.'],['It comes back','a little every seven days, and faster when you rest.']])],
  ['Rest on purpose',lines([['Rest a day','gives back '+REST+' freshness. The button sits right under the bar.'],['Arrive rested.','Ease off in the days before a big match.'],['Rest until then','jumps straight to the next match with the bar filling up.']])]]},
 match:{name:'Matches and moving up',sub:'Where the season is heading',cards:()=>[
  ['Reading a match',lines([['Take your sighters','first if you get them. A coach gets you sighters.'],['Breathe, settle, squeeze','between heartbeats. A shot on the beat jumps a little.'],['A tired or nervous shooter','shakes more. Freshness and Stress both matter.']])],
  ['Find your tempo',lines([['Take the same time','from ready to the break. Three shots on one count and you’re in rhythm.'],['The Tempo bar, low in the sight,','shows your count. Break the shot while the dot is in the bright part.'],['Feeling sure,','the target comes closer and a near miss creeps toward the middle.'],['In doubt,','the count buys nothing and the shot can wander a little.'],['Lowering your rifle','starts the count again, so resting never breaks a rhythm.']])],
  ['Watching the others',lines([['Everyone shoots at their own pace,','so the standings move while you shoot. The small figure is how many shots each has fired.'],['In a final','the lowest goes home once all have fired. If you’re first, you’ll see “Waiting for other shooters”.'],['Use the wait:','lower your rifle to rest your arms and let your heart slow.']])],
  ['Moving up',lines([['Six stages:','independent, county, club, national squad, continental circuit, world circuit.'],['Your goal','is written under the calendar. Press Career map below it to see your whole road.'],['Each stage','brings something new. Your story and trait can open one or two things early.']])]]},
 nervebeat:{name:'Your heart',sub:'The meter, and how to bring it down',cards:()=>[
  ['Read the meter',lines([['Each beat','nudges the sight while the dot is red.'],['Up to the club stage,','a calm heart barely nudges at all and a racing one kicks hard.'],['Higher up,','every beat counts in full, so your timing has to be good.']])],
  ['Bring it down',lines([['Lower your rifle','between shots and take a breath or two.'],['Early on,','shots broken under 76 beats a minute train your stress management.'],['Focus,','once you have it, quiets everything for a few seconds.']])]]},
 team:{name:'Your team',sub:'Squads, injuries and the championship',cards:()=>[
  ['The squad',lines([['Each discipline','fields its own number of shooters, from 3 to 5, you included.'],['The coach picks','the strongest fit teammates. Each one is best at one discipline and gets a lift in it.'],['Teammates get ill and hurt.','A junior stands in when you’re short, and a teammate back from injury is rusty for a while.'],['Press Pick','on the squad page to keep someone in the lineup.']])],
  ['Chemistry',lines([['It slips','in any week you don’t train with them. Under 35 it works against you.'],['Squad sessions, club duty and team nights','hold it up and earn club points.'],['Club points','go with money on the bigger upgrades.']])],
  ['The championship',lines([['1. Local series,','a few one-day rounds against nearby clubs. Points add up.'],['2. Regionals,','then 3. nationals. Finish high enough to go through.'],['4. Continental Club Cup,','against strong clubs from other countries.'],['Team prizes','come from championships, leagues and open matches.']])],
  ['Building the club',lines([['Upgrades','are bought under People, then Team, then Upgrades.'],['Some need','other upgrades, good chemistry or a title first. The card lists what is missing.'],['A physio','means fewer injuries. A youth academy gives better stand-ins.']])]]},
 money:{name:'Money, gear and people',sub:'What to spend on, and who helps',cards:()=>[
  ['Money',lines([['Prizes, sponsors and shifts','bring it in. Entry fees, coaches and kit take it out.'],['Gear','helps in every match and shows on your shooter.'],['You can’t buy it all,','so start with what you feel on the line: rifle, sights, jacket.']])],
  ['People',lines([['Coaches','make drills pay more.'],['A team','shoots with you and builds chemistry.'],['Charm and Intel','win sponsors, calm rivals and help you sight in.'],['Moments before and after matches','build Charm. Some days bring none, some bring six.']])]]},
 map:{name:'Finding your way',sub:'Where everything lives',cards:()=>[
  ['Where to do things',lines([['Gear:','shop, setup, your room and your look.'],['Shooter:','techniques and your discipline.'],['People:','coaches, team, rivals and sponsors.'],['World:','multiplayer, private leagues, away meets, scenes and titles.']])],
  ['Where to read things',lines([['Records,','the dark button, holds your stats, standings and the leaderboard.'],['Nothing there','spends days or money, so look as often as you like.'],['Your two wheels','show proficiencies and skills at a glance.']])]]}};
const CHAPTER_LIST={shoot:{name:'Shooting a shot',sub:'Aim, breathe, squeeze, and your heart'},...CHAPTERS};
function guideDlg(){
 openDlg(`<h2 id="dt">How to play</h2><p>Pick what you want to go over.</p><div class="chapters">${Object.entries(CHAPTER_LIST).map(([id,c])=>`<button type="button" data-ch="${id}"><b>${c.name}</b><span>${c.sub}</span></button>`).join('')}</div>${acts([['no','Close']])}`,'no');$('no').dataset.esc=1;on('no',shut);
 $('dlg').querySelectorAll('[data-ch]').forEach(x=>x.onclick=()=>{audio();const id=x.dataset.ch;id==='shoot'?rangeCards(0,guideDlg,null):deck(CHAPTERS[id].cards(),0,guideDlg)})}
const howToPlay=guideDlg;
function deck(cards,i,done,skip){
 const [title,body]=cards[i],last=i===cards.length-1;
 openDlg(`<p class="step">${i+1} of ${cards.length}</p><h2 id="dt">${title}</h2>${body}<div class="acts"><button class="go" id="go">${last?'Done':'Next'}</button>${i?'<button class="alt" id="alt1">Back</button>':''}${skip&&!last?'<button class="alt" id="alt2">Stop here</button>':''}</div>`,'go');
 on('go',()=>last?done():deck(cards,i+1,done,skip));on('alt1',()=>deck(cards,i-1,done,skip));on('alt2',skip)}

/* ---------- Welcome back: after a layout change, or a week or more away ---------- */
const SEENKEY='chasingdots.seen',AWAY=7*864e5;
function awayDays(){let t=0;try{t=+localStorage.getItem(SEENKEY)||0;localStorage.setItem(SEENKEY,Date.now())}catch{}return t?Date.now()-t:0}
function refresher(){
 const e=nextEv();
 return [['Where you are',lines([['Season '+C.season+', day '+Math.min(C.day,SEASON)+'.',goalText()],['Next up:',e?`${e.name}, day ${e.day}.`:'the end of the season.'],['You have','freshness '+C.fresh+' and '+cash(C.money)+'.']])],
  ...CHAPTERS.rest.cards().slice(0,1),CHAPTERS.days.cards()[1],...CHAPTERS.map.cards()]}
/* the last big change to how the game plays, told once to every career that was already under way */
const NEWS=[['Six stages, not four.','County shooter and continental circuit are new. You keep your place.'],['Standings are live.','Others shoot at their own pace, and in finals you may have to wait for them.'],['Seasons differ.','Quiet or busy, with many new optional dates and surprises.'],['Your heart,','up to the club stage, now follows the meter: stay calm and it barely touches you.'],['Legend.','Your career started before the coming overhaul, and keeps this mark.']];
function welcomeBack(){
 const gone=awayDays()>AWAY,moved=!C.tut.ref,changed=C.legend&&!C.tut.six&&(C.season>1||C.day>1||C.log.length>0);
 if(C.off||C.tut.on||!(gone||moved||changed)||!$('veil').hidden)return false;
 C.tut.ref=1;C.tut.six=1;saveC();
 if(changed){openDlg(`<h2 id="dt">Welcome back, ${esc(C.name)}</h2><p>The game has changed since your last shot.</p>${lines(NEWS)}<div class="acts"><button class="go" id="go">Show me my path</button><button class="alt" id="alt2">Full refresher</button><button class="alt" id="alt1">Carry on</button></div>`,'go');
  on('go',pathDlg);on('alt2',()=>deck(refresher(),0,hub,hub));on('alt1',hub);return true}
 openDlg(`<h2 id="dt">Welcome back, ${esc(C.name)}</h2><p>${moved?'The main screen has been rearranged. Planning is up top, your room is under Gear, and everything you only read is under Records.':'It’s been a while.'} Want a quick refresher?</p><div class="acts"><button class="go" id="go">Show me</button><button class="alt" id="alt1">No thanks</button></div>`,'go');
 on('go',()=>deck(refresher(),0,hub,hub));on('alt1',hub);return true}

/* ---------- The club house, one part at a time ---------- */
const narrow=()=>matchMedia('(max-width:900px)').matches;
const wheelsSel=()=>narrow()?'#hswitch':'#hstats .wheels section';
// the first one runs in the first junior week, so the basics are known before they matter
const TUT_JR=[
 ['#hday','Two junior seasons','You start at 16. Each junior season is 14 weeks with one thing to do each week. The marked weeks are meets, and nothing rides on them but confidence and pocket money. Your adult career begins at 18.'],
 ['#htime .grid','Practice builds two things','Each practice task raises a proficiency and a skill together. Its two drills take turns. The Suggested tile is your weakest.'],
 ['#htime .freshline','Watch your freshness','Practice and meets wear you down, and tired practice teaches less. A week off fills the bar.'],
 [wheelsSel,'Your two wheels','Proficiencies are how you shoot: breathing, control, stress and efficiency. Skills are your tools: trigger, focus, vision, balance and adaptability. Matches lean on all of them, and results move your confidence.'],
 ['#hnext','Your meets',()=>`You shoot ${cls().name}, the start of your ${PATHS[cls().path].name.toLowerCase()} path. The other paths open at 18, and each has two more formats to grow into.`],
 ['#hinbox','Your inbox','Messages after a meet or a match collect here. A number means something is new or waiting for your answer.'],
 ['#hnav','The club house','Junior kit spends your allowance. Coaches, team, sponsors and the world open at 18. To go over any of this again, press Menu, then How to play.']];
// the second runs as the first adult season starts, and only covers what is new by then
const TUT_HUB=[
 ['#hday','Your season','An adult season is 100 days. Matches fall on fixed days and the rest are yours. Under the calendar is your goal, your path through the six stages, and a suggestion for what to do next.'],
 ['#htime .freehead','Plan your days','Training now takes days rather than weeks. Each tile is a button: press one, see what it costs, then do it.'],
 ['#htime .freshline','Watch your freshness','Training, shifts and matches wear you down. Under 30, training pays about half and you shake more in matches.',1],
 ['#htime .quick','Rest is a move too','Rest a day to fill the bar, or rest until the next match. Arrive at matches rested.',1],
 ['#htime .seg','Three kinds of days','Training makes you better. With others is your squad and coaches. Rest and work gets you fresh and paid.'],
 [wheelsSel,'Your stats','Your overall and two wheels: proficiencies and skills. Matches lean on all of them.',1],
 ['#hnext','What’s next','Your next match. When its day arrives you enter from here. Good results move you up through six stages.'],
 ['#hnav .navdo','Things you can do','Gear to buy, Shooter for your disciplines, People for coaches, World for leagues. Some open as you climb.'],
 ['#hnav .view','Things to read','Records holds your stats, standings and leaderboard. To go over any of this again, press Menu, then How to play.',1]];
let tourSteps=TUT_HUB,tourJr=false;
let tourAt=0,tourOn=false;
function hubTour(){if(tourOn){tourPaint();return}tourOn=true;tourAt=0;showView('plan');
 // a step marked 1 was already learned as a junior
 tourJr=!!C.jr;tourSteps=tourJr?TUT_JR:TUT_HUB.filter(s=>!(s[3]&&C.tut.jr));
 const el=document.createElement('div');el.id='tour';
 el.innerHTML=`<div id="tspot" aria-hidden="true"></div><div id="tcard" class="paper" role="dialog" aria-modal="true" aria-labelledby="thead"></div>`;
 document.body.appendChild(el);addEventListener('resize',tourPaint);addEventListener('keydown',tourKey,true);$('hub').addEventListener('scroll',tourPlace);tourPaint()}
function tourEnd(skipped){if(!tourOn)return;tourOn=false;$('tour')?.remove();removeEventListener('resize',tourPaint);removeEventListener('keydown',tourKey,true);$('hub').removeEventListener('scroll',tourPlace);
 // finishing the junior tour leaves the short adult one to come; skipping either ends them both
 if(tourJr)Object.assign(C.tut,{jr:1,range:1},skipped===true?{on:0,hub:1}:{});else Object.assign(C.tut,{on:0,range:1,hub:1});
 saveC();$('hub').scrollTop=0;if(!tourJr)introCheck()}
function tourKey(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();tourEnd(true)}
 else if(e.key==='Tab'){const b=[...$('tcard').querySelectorAll('button')],i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()}}
const tourSel=()=>{const s=tourSteps[tourAt][0];return typeof s==='function'?s():s};
function tourPaint(){
 if(!tourOn)return;
 if(scr!=='hub'){tourOn=false;$('tour')?.remove();return} // left for the title screen: it starts again next time
 const [,title,t_]=tourSteps[tourAt],text=typeof t_==='function'?t_():t_,sel=tourSel(),last=tourAt===tourSteps.length-1;
 $('tcard').innerHTML=`<p class="step">${tourAt+1} of ${tourSteps.length}</p><h2 id="thead">${title}</h2><p>${text}</p><div class="acts"><button class="go" id="tnext">${last?'Start playing':'Next'}</button>${last?'':'<button class="alt" id="tskip">Skip</button>'}</div>`;
 on('tnext',()=>{if(last)tourEnd();else{tourAt++;tourPaint()}});on('tskip',()=>tourEnd(true));
 document.querySelector(sel)?.scrollIntoView({block:'center'});tourPlace();$('tnext').focus({preventScroll:true})}
/* the lit box sits over the part being described, and the card goes wherever there's room */
function tourPlace(){
 if(!tourOn)return;const t=document.querySelector(tourSel());if(!t)return;
 const r=t.getBoundingClientRect(),H_=innerHeight,W_=innerWidth,card=$('tcard'),pad=6;
 const top=Math.max(4,r.top-pad),bottom=Math.min(H_-4,r.bottom+pad);
 Object.assign($('tspot').style,{left:`${Math.max(2,r.left-pad)}px`,top:`${top}px`,width:`${Math.min(W_-4,r.width+pad*2)}px`,height:`${bottom-top}px`});
 const ch=card.offsetHeight,cw=card.offsetWidth,below=H_-bottom,above=top;
 card.style.left=`${clamp(r.left,12,Math.max(12,W_-cw-12))}px`;
 card.style.top=`${below>=ch+16?bottom+12:above>=ch+16?top-ch-12:H_-ch-12}px`}
