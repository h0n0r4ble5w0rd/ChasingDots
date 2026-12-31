// Who your shooter is: how it began, the trait they were born with or grew into, and confidence.
// Shooting form is hidden: it's worked out when a shot needs it, and never saved or shown.

/* ---------- How it began. A new shooter is dealt one of these; the allowance pays for junior kit ---------- */
const STORIES=[
 {id:'family',name:'Shooting runs in the family',allow:50,conf:45,text:'Your mother shot for the county, and so did your grandfather. The old range bag was waiting before you could lift it. The family pays for what you need, and expects something back.'},
 {id:'school',name:'A school taster day',allow:35,conf:50,text:'A coach brought air rifles to your school for one afternoon. You were still there when they packed up, and your parents went home with the club’s number.'},
 {id:'neighbor',name:'A neighbor’s old kit',allow:25,conf:55,text:'The man next door gave up shooting and handed you his bag over the fence. His one condition: use it, don’t store it.'},
 {id:'chose',name:'You asked to try it',allow:20,conf:60,text:'Nobody pushed you. You found the range yourself, walked in and asked. You’re here because you want to be, and you’re paying for some of it with a paper round.'},
 {id:'spark',name:'A final on television',allow:10,conf:68,text:'You caught the last five shots of a world final and haven’t thought about much else since. There’s little money for it yet, but you are certain you belong.'}];
// careers that were already under way when stories arrived, by how far they've come
const LATER=[
 {id:'t0',name:'Still on your own',text:'No club has called yet, and you keep turning up anyway. Somewhere along the way you learned what kind of shooter you are.'},
 {id:'t1',name:'A locker with your name on it',text:'The club took you in, and the people on the next lanes have watched you long enough to say what you’re like.'},
 {id:'t2',name:'In squad colors',text:'The national squad’s coach keeps a page on every shooter. Yours starts with one line about your nature.'},
 {id:'t3',name:'A name on the world circuit',text:'A reporter asks what set you apart, all the way back. You find you know the answer.'}];
const storyOf=(q=C)=>STORIES.find(s=>s.id===q?.story)||LATER.find(s=>s.id===q?.story)||null;

/* ---------- Six traits, one each for the four core proficiencies, Intel and Charm. Each lifts one and holds another back ---------- */
const TRAITS=[
 {id:'lungs',name:'Deep lungs',up:'b',down:'charm',text:'Your breath goes out slowly and stays out. You’d rather be breathing than chatting.'},
 {id:'hands',name:'Steady hands',up:'c',down:'e',text:'You could thread a needle on a bus. Holding that still wears you out.'},
 {id:'ice',name:'Ice in the veins',up:'s',down:'intel',text:'Nothing much raises your pulse. You don’t lose sleep studying, either.'},
 {id:'engine',name:'Never tires',up:'e',down:'c',text:'You can hold all afternoon. Fine movements were never your thing.'},
 {id:'book',name:'Student of the sport',up:'intel',down:'s',text:'You read everything and notice everything. Sometimes you think too much on the line.'},
 {id:'people',name:'Easy company',up:'charm',down:'b',text:'People like having you around. You’re often still talking when you should be settling.'}];
const TRAIT_UP=1.25,TRAIT_DOWN=.75,TRAIT_EDGE=1.08,TRAIT_START=6;
const traitOf=q=>TRAITS.find(t=>t.id===q?.trait)||null;
const traitTrain=(k,q=C)=>{const t=traitOf(q);return !t?1:t.up===k?TRAIT_UP:t.down===k?TRAIT_DOWN:1}; // how fast it trains
const traitEdge=(k,q=C)=>traitOf(q)?.up===k?TRAIT_EDGE:1; // how much it counts for once you have it
const profName=k=>STAT[k]||SKILL[k];
const traitText=t=>`${profName(t.up)} starts higher, counts for ${Math.round((TRAIT_EDGE-1)*100)}% more and trains ${Math.round((TRAIT_UP-1)*100)}% faster. ${profName(t.down)} trains ${Math.round((1-TRAIT_DOWN)*100)}% slower.`;
function takeTrait(id){
 const t=TRAITS.find(q=>q.id===id);if(!t||C.trait)return;C.trait=id;
 if(SOCIAL[t.up]){C.skill[t.up]=clamp(C.skill[t.up]+TRAIT_START+2,0,socCap());return}
 // a core trait brings its position up with it, so the shooter starts level
 for(const k of [t.up,TASKS[t.up].also])C.stats[k]=clamp(C.stats[k]+TRAIT_START,1,statCap())}

/* ---------- The screen that tells the story and asks for the trait ---------- */
function storyScreen(done){
 const fresh=C.jr&&!C.story;
 if(!C.story){C.story=fresh?STORIES[Math.floor(Math.random()*STORIES.length)].id:LATER[clamp(C.tier|0,0,3)].id;if(fresh)C.conf=storyOf().conf;saveC()} // dealt once, so a reload can't reroll it
 const s=storyOf(),early=!!s.allow;
 shut();stage=null;run=null;mood=early?'morning':tier().mood;go('make');
 let pick=null,home=fresh?null:C.home;
 $('make').innerHTML=`<div class="figbox">${figure(C.look,early?{}:shown())}</div><div class="paper big story"><p class="step">${early?'Your story':`${esc(C.name)}’s story`}</p><h2>${s.name}</h2><p>${s.text}</p>${early?`<p class="allow">Your allowance is <b>${s.allow} credits a week</b> while you’re a junior.</p>`:''}
  <h3>What kind of shooter are you?</h3><p>Pick one trait. It’s permanent.</p>
  <div class="traits" role="radiogroup" aria-label="Traits">${TRAITS.map(t=>`<button type="button" role="radio" aria-checked="false" data-trait="${t.id}"><b>${t.name}</b><span>${t.text}</span><small><em>${profName(t.up)} up</em><i>${profName(t.down)} slower</i></small></button>`).join('')}</div>
  ${fresh?`<h3>Where do you start?</h3><p>Your junior discipline. The others open at 18.</p>
  <div class="traits bases" role="radiogroup" aria-label="Starting discipline">${Object.entries(PATHS).map(([p,P])=>{const [id,c]=Object.entries(CLASSES).find(([,c])=>c.path===p&&!c.need);return `<button type="button" role="radio" aria-checked="false" data-home="${p}"><b>${P.name}</b><span>${c.name}. ${c.about}</span><small><em>${STAT[P.stat]} path</em></small></button>`}).join('')}</div>`:''}
  <p id="tmore" role="status"></p><div class="acts"><button class="go" id="tgo" disabled>Choose a trait</button><button class="alt" type="button" id="tback">Main menu</button></div></div>`;
 $('make').querySelectorAll('[data-trait]').forEach(b=>b.onclick=()=>{audio();pick=b.dataset.trait;playSound('click');$('make').querySelectorAll('[data-trait]').forEach(x=>x.setAttribute('aria-checked',x===b));
  const t=TRAITS.find(q=>q.id===pick);$('tmore').textContent=traitText(t);ready()});
 const ready=()=>{const t=TRAITS.find(q=>q.id===pick),ok=t&&(!fresh||home);$('tgo').disabled=!ok;$('tgo').textContent=!t?'Choose a trait':fresh&&!home?'Choose where you start':`Go with ${t.name.toLowerCase()}`};
 $('make').querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>{audio();home=b.dataset.home;playSound('click');$('make').querySelectorAll('[data-home]').forEach(x=>x.setAttribute('aria-checked',x===b));ready()});
 on('tgo',()=>{if(!pick||fresh&&!home)return;audio();takeTrait(pick);if(fresh){C.home=home;C.cls=Object.keys(CLASSES).find(id=>CLASSES[id].path===home&&!CLASSES[id].need)}playSound('cheer');saveC();if(fresh){introDlg(C.cls,'Start the junior years',()=>{shut();done()});return}done()});on('tback',title);layout();$('make').scrollTop=0}

/* ---------- Confidence. Results move it: better than your usual lifts it, worse knocks it ---------- */
const confOf=(q=C)=>Math.round(num(q?.conf,0,100,50));
// the bottom half counts for half as much, so a shaken shooter still shoots like one worth 25
const confFelt=(q=C)=>{const c=confOf(q);return c<50?25+c/2:c},BASICS_TOP=55;
const confWord=v=>v<25?'Shaken':v<40?'Doubting':v<60?'Steady':v<80?'Sure':'Flying';
// avg is this match, a point a shot (biathlon: seconds a loop). Call it before the score joins your recent form
function confAfter({avg,place,field,quit,gentle,past}){
 const R=past||C.life.recent[C.cls]||[],usual=R.length?R.reduce((a,v)=>a+v,0)/R.length:0,was=confOf();
 let d=0;
 if(quit)d=-8;
 else{const race=isRace(C.cls)&&!past,low=usual&&avg&&(race?avg>usual*1.02:avg<usual-.15); // clearly worse than you usually shoot
  if(usual&&avg)d+=clamp(race?(usual-avg)/usual*150:(avg-usual)*24,-8,8);
  // a low finish only stings if you shot badly too: moving up to a stronger field isn't shooting worse
  if(place)d+=place===1?7:place<=3?5:place<=field/2?2:low?(place>field*.75?-4:-1):0}
 if(d<0&&gentle)d*=.5;
 if(d<0)d*=clamp(was/50,.35,1)*(1-.1*tu('mind'))*coachEase('belief',.5,.05); // there's less to lose the lower you are
 C.conf=clamp(Math.round(was+(50-was)*(was<35?.18:.08)+d),floorOf(),100); // and it drifts back toward the middle, quicker from the bottom
 return C.conf-was}
const confNote=d=>`Confidence ${C.conf}${d?` (${d>0?'+':'−'}${Math.abs(d)})`:''}, ${confWord(C.conf).toLowerCase()}.`;
// Overall to one decimal, rounded down so it never reads as a threshold you haven't reached
const ovrHTML=()=>{const v=Math.floor(rating()*10+1e-6)/10,[a,b]=v.toFixed(1).split('.');return `<i class="${+a>99?'three':''}"><span>${a}<small>.${b}</small></span></i>`};
// Confidence and team chemistry share one bar. Each grows out from the middle: confidence to the left, the team to the right
function moodBar(){
 const c=confOf(),team=onTeam(),h=team?C.chem:0;
 const note=[`${confWord(c)}.`,c<BASICS_TOP&&'Good results lift confidence, and so does Back to basics.',team&&`Your team is ${chemX()>=0?'lifting':'dragging on'} your nerves and training.`].filter(Boolean).join(' ');
 return `<div class="mood" role="group" aria-label="Confidence ${c} of 100${team?`, team chemistry ${h} of 100`:''}">
  <div class="mh"><b>Confidence <i>${c}</i></b>${team?`<b>Chemistry <i>${h}</i></b>`:isLocked('teams')?'':'<b class="off">No team</b>'}</div>
  <div class="mt" aria-hidden="true"><span class="l"><u style="width:${c}%"${c<25?' class="lowbar"':''}></u></span><span class="r"><u style="width:${h}%"${team&&h<CHEMLOW?' class="lowbar"':''}></u></span></div>
  <small>${note}</small></div>`}

/* ---------- Shooting form: confidence, freshness, and how developed Focus and Balance are ---------- */
const shootingForm=()=>clamp(.45*confFelt()+.25*C.fresh+.3*clamp((effStat('foc')+effStat('bal'))/2,0,100),0,100);
const formOdds=(f=shootingForm())=>({zone:clamp((f-45)/55,0,1)*.2,whiff:.015+clamp((60-f)/60,0,1)*.07});
// one shot: in the zone, a whiff, or neither. The back yard and the mountain are left alone
function formRoll(){
 if(!C||C.kid!=null||cbCareer||!stage?.venue||stage.lesson)return '';
 const o=formOdds(),r=Math.random();return r<o.zone?'zone':r<o.zone+o.whiff?'whiff':''}
// what form does to a score that's worked out without shooting it, in points a shot
const formShift=()=>clamp((shootingForm()-55)*.003,-.12,.1)-ailCut()*.8;

/* ---------- What the save keeps ---------- */
const mindOf=o=>({story:STORIES.some(s=>s.id===o.story)||LATER.some(s=>s.id===o.story)?o.story:null,trait:TRAITS.some(t=>t.id===o.trait)?o.trait:null,conf:Math.round(num(o.conf,0,100,50))});
