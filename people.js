// People and know-how: Intel, Charm, the setup bench, auto sight-in, rivals, 1v1s and sabotage
const soc=k=>effStat(k);
const gainSoc=(k,n)=>{const v=C.skill[k],g=n*(1-v/(socCap()+10))*offBoost()*traitTrain(k);C.skill[k]=clamp(v+g,0,socCap());return g};
const charmX=()=>clamp(1+(soc('charm')-40)/150,.75,1.4); // team chemistry rises faster and falls slower
const weekKey=()=>C.season*100+C.week;


/* ---------- What just changed, up and down ---------- */
const snap=()=>({stats:{...C.stats},skill:{...C.skill},fresh:C.fresh,conf:C.conf,chem:C.chem,money:C.money,feel:Object.fromEntries(allRivals().map(r=>[r.i,r.f])),mates:Object.fromEntries((C.squad||[]).map(m=>[m.n,m.k]))});
function changes(was,skip={}){
 const L=[],add=(name,d,money)=>{if(Math.abs(d)>=.05)L.push([name,d,money])};
 if(!skip.train){for(const k of ORDER)add(STAT[k],C.stats[k]-was.stats[k]);for(const k of CRAFT)add(SKILL[k],C.skill[k]-was.skill[k])}
 if(!skip.soc)for(const k in SOCIAL)add(SKILL[k],C.skill[k]-was.skill[k]);
 add('Freshness',C.fresh-was.fresh);add('Confidence',C.conf-was.conf);if(onTeam())add('Team chemistry',C.chem-was.chem);add('Money',C.money-was.money,1);
 for(const r of allRivals())if(r.i in was.feel)add(`${NAMES[r.i]}’s regard for you`,r.f-was.feel[r.i]);
 for(const m of C.squad||[])if(m.n in was.mates)add(`${m.n}’s level`,m.k-was.mates[m.n]);
 return L}
const changesHTML=L=>L.length?`<ul class="chg">${L.map(([n,d,money])=>`<li class="${d>0?'up':'down'}"><span>${esc(n)}</span><b>${d>0?'+':'−'}${money?cash(Math.abs(d)):+Math.abs(d).toFixed(1)}</b></li>`).join('')}</ul>`:'';
function reportDlg(title,text,was,then){const L=changes(was);saveC();if(!L.length){then();return}
 openDlg(`<h2 id="dt">${title}</h2>${text?`<p>${text}</p>`:''}${changesHTML(L)}${acts([['go','Continue']])}`,'go');on('go',then)}

/* ---------- Sighting in by hand: the sights were off, and your dialing brought them home ---------- */
const handSighted=S=>{const L=S.filter(s=>!s.miss);if(stage.autosight||!L.length)return false;const off=f=>Math.abs(mean(L,f));
 return (off(s=>s.dx-s.w)>1.5||off(s=>s.dy-s.e)>1.5)&&off(s=>s.dx)<=1.5&&off(s=>s.dy)<=1.5};

/* ---------- Moments around a competition: none some days, a crowd of them others. The best reply comes first ----------
 {mate} and {rival} are filled in from your squad and rivals, and those moments only come up when you have one */
const TALK={
 before:[
  ['The shooter on the next lane says they barely slept.','“Take it one shot at a time. You’ve done this before.”','“Good luck.”','“Great, one less to worry about.”'],
  ['A range officer asks you to shift your kit a little.','Move it and thank them','Move it without a word','Sigh and ask why it’s always you'],
  ['A junior wants a photo while you’re setting up.','Take a quick one and wish them well','Ask them to come back afterwards','Wave them off'],
  ['A rival asks how your week has been.','“Not bad. How about yours?”','“Fine.”','“Why, worried?”'],
  ['An organiser is short one volunteer to hand out cards.','Hand out a few before you settle','Point them to someone free','Pretend to check your sights'],
  ['Someone has taken your usual spot in the prep area.','Say hello and set up beside them','Find another corner in silence','Tell them that’s your place'],
  ['A sponsor’s rep stops by to ask if you’re ready.','“Ready enough. Thanks for coming.”','“We’ll see.”','“Not now.”'],
  ['A newcomer can’t work out where to check in.','Walk them to the desk','Point across the hall','Say you have your own match to worry about'],
  ['The shooter beside you has forgotten their ear protection.','Lend them your spare','Tell them the shop might have some','Keep your eyes on your own kit'],
  ['Your jacket zip sticks and a stranger offers to help.','Accept and thank them properly','“I’ve got it, thanks.”','Snap that you don’t need help'],
  ['A parent asks whether their child is too young to start.','Tell them what the club offers juniors','“Ask at the desk.”','“I’m trying to warm up.”'],
  ['Someone’s phone goes off in the prep area, for the third time.','Ask them kindly to switch it off','Put your ear protection on','Stare until they notice'],
  ['A range officer is new and unsure of a rule.','Point it out quietly, to them alone','Let someone else sort it','Correct them loudly'],
  ['A photographer asks you to pose mid warm-up.','“After I shoot? I’ll find you.”','Give them one quick frame','Turn your back'],
  ['The shooter on your other side is humming.','Smile and put your plugs in','Ignore it','Ask if they could not'],
  ['Someone admits your last result inspired them to enter.','“That’s the best thing I’ve heard all week.”','“Nice. Good luck.”','“Don’t expect to beat me.”'],
  ['The caterer asks you to taste the soup before the doors open.','Try it and say something kind','“Maybe later.”','“I don’t have time for soup.”'],
  ['{mate} can’t settle and keeps talking.','Breathe through it with them for a minute','Say you’ll talk after','Tell them to go somewhere else'],
  ['{mate} has drawn the lane you usually get.','“It’s a good one. Make it count.”','Say nothing about it','Ask them to swap'],
  ['{mate} asks what you think of their new sling.','Look properly and say what you see','“Looks fine.”','“Bit late to be changing things.”'],
  ['{rival} wishes you luck, a little stiffly.','“You too. I mean it.”','Nod','“You’ll need it more.”'],
  ['{rival} has dropped a tin of pellets everywhere.','Help pick them up','Step around them','Laugh']],
 good:[
  ['A reporter asks how it felt out there.','Credit the field for pushing you','“Good.”','“I never doubted it.”'],
  ['The shooter you just beat offers a handshake.','Take it and praise their best shot','Take it and move on','Tell them where they went wrong'],
  ['A junior asks to see your medal.','Let them hold it','Show it from a distance','Keep packing'],
  ['The organisers ask you to say a few words.','Thank the volunteers first','Keep it to one short thank you','Complain about the lighting'],
  ['A rival says you got lucky.','“Maybe. Come and test it next time.”','Shrug','“Luck? Check the scoreboard.”'],
  ['Your family has come to watch and wants a photo of everyone.','Gather the others in as well','Smile for one and go','“Not now, I’m packing.”'],
  ['A first-timer who came last is near tears by the door.','Sit down and tell them about your worst day','Say well done on finishing','Walk past quietly'],
  ['The range officer says it was a good day to run.','“Thanks to you. It ran perfectly.”','“Yes, not bad.”','“It started late.”'],
  ['A club secretary asks you to present the junior prizes.','Stay and do it, names and all','Hand them out quickly','Say you have a train'],
  ['Someone asks to see how you set your sling.','Take it off and show them','Describe it while you pack','“Work it out.”'],
  ['A sponsor’s rep offers to buy a round.','Invite the whole table along','Accept and keep it short','Ask what else is on offer'],
  ['A reporter gets your club’s name wrong.','Correct it gently and spell it','Let it go','Tell them to do their homework'],
  ['{mate} shot a personal best and it’s been lost in your result.','Make sure everyone hears about theirs','Say well done in the car','Talk through your own final again'],
  ['{rival} congratulates you with a straight face.','“You pushed me all the way.”','“Thanks.”','“Told you.”'],
  ['A junior wants your used target card.','Sign it and hand it over','Hand it over','Throw it in the bin'],
  ['The organisers ask if you’ll come back next year.','“Count on it, and I’ll bring others.”','“We’ll see.”','“Depends on the prize money.”']],
 rest:[
  ['The winner is celebrating beside you.','Congratulate them and mean it','Give a nod','Mutter that the draw helped them'],
  ['A supporter says they thought you’d do better.','“So did I. Next time.”','“It happens.”','“Then you shoot it.”'],
  ['A range officer is stacking chairs alone.','Stay and help for a few minutes','Say goodnight as you pass','Slip out quietly'],
  ['A shooter asks what went wrong for you.','Tell them honestly and ask about theirs','“Just one of those days.”','Blame the range'],
  ['A reporter catches you at the door.','Praise the podium and stop for a moment','“No comment.”','Say the scoring was off'],
  ['A parent says their child picked you to cheer for.','Find the child and thank them','Wave on your way out','“Should’ve picked someone else.”'],
  ['Your case catches the leg of the trophy table.','Steady it and stay to help reset it','Apologize and go','Blame whoever put it there'],
  ['A volunteer has been scoring since dawn and looks done in.','Bring them a hot drink','Thank them as you pass','Query one of your shots'],
  ['A shooter offers to go through your card with you.','Take them up on it and listen','“Another time.”','“I know what happened.”'],
  ['The bus home leaves with one seat beside a chatty stranger.','Hear them out','Put your headphones in','Ask them to move'],
  ['A supporter wants a word although you just want to leave.','Give them two good minutes','Give a short wave','Pretend not to see them'],
  ['{mate} apologizes for letting the side down.','“We shoot together and we miss together.”','“It’s fine.”','“Yes, well. Practice more.”'],
  ['{mate} asks if you want to talk about it.','Say yes, and mean it','“Not tonight.”','“What would you know?”'],
  ['{rival} offers some advice you didn’t ask for.','Hear it out and thank them','Nod and forget it','“Coming from you?”'],
  ['The hall needs hands to take down the targets.','Stay until it’s done','Take down your own lane','Head for the car'],
  ['Someone you beat last time is pleased to have beaten you.','“You earned that one.”','“Good for you.”','“I wasn’t trying.”']]};
// how many moments this match has: often one or two, sometimes none, now and then five or six. Big days draw more
function talkPlan(ev){
 const r=seeded(worldSeed(),'talk',C.season,ev.day,ev.name),v=r(),base=[.15,.37,.59,.75,.87,.95,1].findIndex(c=>v<c),big=ev.final||ev.kind==='team';
 const total=Math.min(6,base+(big&&r()<.45?1:0)),before=Math.round(r()*total);return {before,after:total-before}}
function pickTalk(set,n){
 const mates=C.squad||[],foes=classRivals(),who={mate:squadHere()&&mates.length?anyOf(mates).n:null,rival:foes.length?NAMES[anyOf(foes).i]:null};
 const fits=TALK[set].map((q,i)=>({q,id:set[0]+i})).filter(x=>Object.keys(who).every(k=>who[k]||!x.q[0].includes(`{${k}}`)));
 // ones you haven't had lately come first
 const mix=fits.sort(()=>Math.random()-.5),fresh=[...mix.filter(x=>!C.heard.includes(x.id)),...mix.filter(x=>C.heard.includes(x.id))].slice(0,n);
 C.heard=[...C.heard,...fresh.map(x=>x.id)].slice(-30);
 return fresh.map(x=>x.q.map(t=>t.replace(/\{(mate|rival)\}/g,(_,k)=>esc(who[k]))))}
function charmTalk(set,label,then,count){
 const picked=pickTalk(set,count);if(!picked.length){then();return}
 const title=set==='before'?'Before the match':'After the match',was=snap();let n=0;
 const step=()=>{const [q,...a]=picked[n],opts=a.map((t,i)=>({t,v:[.85,.2,-1][i]})).sort(()=>Math.random()-.5);
  openDlg(`<h2 id="dt">${title}</h2><p class="said">${q}</p>${picked.length>1?`<p>${n+1} of ${picked.length}</p>`:''}<div class="paces">${opts.map((o,i)=>choiceBtn(i,`<b>${o.t}</b>`)).join('')}</div>`,'dt');
  $('dlg').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{audio();gainSoc('charm',opts[+b.dataset.a].v);playSound('click');if(++n<picked.length){step();return}
   saveC();const L=changes(was);openDlg(`<h2 id="dt">${title}</h2>${L.length?changesHTML(L):'<p>Your Charm holds steady.</p>'}${acts([['go',label]])}`,'go');on('go',then)})};
 step()}

/* ---------- What Intel does on the line ---------- */
const OPTIC_AT=30;
const intelAdvice=()=>soc('intel')>=70?2:soc('intel')>=40?1:0;
const intelSighter=()=>soc('intel')>=55?1:0;
const knockEase=()=>1-Math.min(.6,soc('intel')/150);
const opticNow=(q=C)=>q.optic!=null&&effStat('intel',q)>=OPTIC_AT?Math.min(q.optic,q.gear.sights):q.gear.sights;
const shown=()=>({...C.gear,sights:opticNow()}); // what you look through. Effects always use the best you own

// the rig takes over late on: until the continental circuit, you sight in yourself
const AUTOREQ=[['Career stage (continental circuit)',()=>stageOf(),4],['Shop upgrades owned',()=>ownedOf(KIT)[0],90],['Sights level',()=>C.gear.sights,4],['Intel',()=>Math.floor(soc('intel')),70]];
const autoOpen=()=>AUTOREQ.every(([,have,need])=>have()>=need),autoOn=()=>C.auto&&!C.versus&&autoOpen(); // nothing in multiplayer is ever automated

/* ---------- Fine tuning: each dial is a trade, and more Intel shrinks the price ---------- */
const TUNE=[
 {id:'trig',name:'Trigger weight',need:20,opts:['Light','Standard','Heavy'],about:['Shorter squeeze, more flinch','Less flinch, longer squeeze'],fx:(v,p)=>v<0?{squeeze:.82,flinch:1+.12*p}:{flinch:.85,squeeze:1+.18*p}},
 {id:'cheek',name:'Cheekpiece',need:30,opts:['Low','Standard','High'],about:['Sights settle faster, a little more sway','Less sway, slower to settle'],fx:(v,p)=>v<0?{settle:.82,sway:1+.06*p}:{sway:.93,settle:1+.2*p}},
 {id:'sling',name:'Sling tension',need:45,opts:['Loose','Standard','Tight'],about:['Arms last longer, a little more sway','Less sway, arms tire faster'],fx:(v,p)=>v<0?{drain:.82,sway:1+.06*p}:{sway:.92,drain:1+.18*p}},
 {id:'bal',name:'Balance weights',need:60,opts:['Rear','Standard','Front'],about:['Arms recover faster, a little more wobble','Steadier between breaths, arms tire faster'],fx:(v,p)=>v<0?{recover:1.2,wobble:1+.07*p}:{wobble:.9,drain:1+.14*p}},
 {id:'eye',name:'Eye relief',need:75,opts:['Close','Standard','Long'],about:['Longer steady breath, slower to settle','Sights settle fast, shorter steady breath'],fx:(v,p)=>v<0?{window:1.09,settle:1+.15*p}:{settle:.85,window:1-.07*p}}];
function applyFx(f,m){const o={...f};for(const k in m){if(k==='sway'){o.wobble*=m[k];o.held*=m[k]}else if(k==='squeeze')o.squeeze=o.squeeze.map(x=>x*m[k]);else o[k]*=m[k]}return o}
function tuned(f,q=C){const intel=effStat('intel',q);return TUNE.reduce((o,t)=>{const v=q.tune?.[t.id]|0;return v&&intel>=t.need?applyFx(o,t.fx(v,clamp(1-(intel-t.need)/100,.35,1))):o},f)}

/* ---------- Extremes: the rifle is set for the day, before every match ----------
 The day upsets three of the dials and says how it feels. Answer one and you get its good side for free;
 miss it and the hold is shakier. Intel has one or two of them written down already */
const DAYSAY={ // [needs the first option, needs the last]. Each line points at one dial: finger, head, arm, muzzle, eye
 trig:[['The hall is cold and your finger has to haul at the trigger.','The trigger feels stiff and slow to give.'],['You’re jumpy today and keep flinching as the trigger goes.','Two dry shots went off before your finger meant them to.']],
 cheek:[['You’re craning your neck down to get behind the sights.','Your cheek has to hunt down for the stock.'],['Your head is loose on the stock and wanders.','Nothing is holding your cheek still today.']],
 sling:[['Your support arm is going numb under the sling.','Your arm is still sore from the week.'],['The rifle keeps sliding about on your arm.','The sling hangs slack and your arm carries the rifle badly.']],
 bal:[['The muzzle feels like lead every time you lift it.','The front of the rifle is dragging you down.'],['The muzzle bobs about between breaths.','The front of the rifle feels light and skittish.']],
 eye:[['The sight picture fades before you’re ready to fire.','Your eye can’t hold the picture as long as you’d like.'],['The rearsight fogs when your eye comes close.','Your eye takes an age to find the rings.']]};
function dayTune(){
 const R=seeded(worldSeed(),'tune',C.season,C.day,M.ev.name),L=shuffled(TUNE,R).slice(0,3),known=L.slice(0,intelAdvice()).map(t=>t.id);
 const call=Object.fromEntries(L.map(t=>[t.id,R()<.5?-1:1]));
 return {call,known,set:Object.fromEntries(known.map(id=>[id,call[id]])),say:L.map(t=>DAYSAY[t.id][call[t.id]<0?0:1][R()<.5?0:1])}}
function dayTuned(f,d){const intel=effStat('intel');return TUNE.reduce((o,t)=>{const v=d.set[t.id]|0,want=d.call[t.id];
  if(want)return v===want?applyFx(o,t.fx(v,0)):applyFx(o,{sway:1.05});
  return v?applyFx(o,t.fx(v,clamp(1-(intel-t.need)/100,.35,1))):o},f)}
// your shot as it will be on the line: at extreme, the day's dials in place of the bench's
function matchFeel(){const d=M?.tuneDay;if(!d)return classFeel();const keep=C.tune;C.tune={};try{return dayTuned(classFeel(),d)}finally{C.tune=keep}}
// shows the dials and returns true when the match has to wait for them
function tuneFirst(next){
 if(!atX()||isBia()||M.tuned)return false;
 const d=M.tuneDay=M.tuneDay||dayTune();
 const draw=()=>{openDlg(`<h2 id="dt">Set up for today</h2><p>At extreme you set the rifle before every match, then sight in with ${plural(M.sg??XSIGHT,'sighter')}. See how the day feels and answer it on the dials.</p><ul class="fxlist">${d.say.map(s=>`<li>${s}</li>`).join('')}</ul>
  ${TUNE.map(t=>{const v=d.set[t.id]|0;return `<fieldset><legend>${t.name}${d.known.includes(t.id)?', from your notes':''}</legend>${t.opts.map((o,i)=>`<button type="button" class="word" data-day="${t.id}" data-v="${i-1}" aria-pressed="${v===i-1}">${o}</button>`).join('')}</fieldset><p class="nums">${v?`${t.about[v<0?0:1]}.`:'Standard setting.'}</p>`}).join('')}${acts([['go','Walk out']])}`,'go');
  $('dlg').querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{audio();d.set[b.dataset.day]=+b.dataset.v;playSound('click');keepScroll(draw)});
  on('go',()=>{M.tuned=1;
   // moving the dials moves the zero, which is what the sighters are for
   const by=(perk('zero')?2:4)*knockEase(),j=()=>Math.round((Math.random()*2-1)*by);M.off={x:M.off.x+j(),y:M.off.y+j()};next()})};
 draw();return true}

// one line: the next thing Intel (and then the rig) will open on the bench
function setupNext(){
 const intel=Math.floor(soc('intel')),L=[...TUNE.map(t=>[t.need,t.name]),[OPTIC_AT,'Optic choice'],...SIGHTREADS.map(([n,name])=>[n,name])].filter(([n])=>n>intel);
 if(L.length){const at=Math.min(...L.map(q=>q[0]));return `Next: ${andList(L.filter(q=>q[0]===at).map(q=>q[1].toLowerCase()))} at Intel ${at}.`}
 const left=need=>need.filter(([,have,n])=>have()<n).map(([n,have,x])=>`${n.toLowerCase()} ${have()} of ${x}`).join(', ');
 if(!autoOpen())return `Next: auto sight-in. Still needed: ${left(AUTOREQ)}.`;
 const m=MODS.find(m=>!modOpen(m.id));return m?`Next: ${m.name.toLowerCase()}. Still needed: ${left(m.need)}.`:''}
function setupDlg(){
 const intel=Math.floor(soc('intel')),open=autoOpen(),sel=(attr,v,on,label)=>`<button type="button" class="word" ${attr} data-v="${v}" aria-pressed="${on}">${label}</button>`;
 const sights=KIT.find(q=>q.id==='sights'),now=opticNow(),tunes=TUNE.filter(t=>intel>=t.need),reads=SIGHTREADS.filter(([n])=>intel>=n),next=setupNext();
 openDlg(`<h2 id="dt">Setup bench</h2><p>Your Intel is ${intel}. Raise it for more adjustments.</p>${next?`<p class="nextlock">${next}</p>`:''}
 ${open?`<div data-piece="auto"><h3>Auto sight-in</h3><p>Your rig sets and corrects the sights for you, and you skip sighting. Extreme turns it off in a discipline until you have every mastery there and a title won at extreme.</p><fieldset aria-label="Auto sight-in">${sel('data-au','1',C.auto,'On')}${sel('data-au','0',!C.auto,'Off')}</fieldset></div>`:''}
 ${modsHTML()}
 ${intel>=OPTIC_AT&&C.gear.sights?`<div data-piece="optic"><h3>Optic on the rifle</h3><p>Looks only. You keep your best optic’s effects.</p><div class="swap">${gearPic('sights',now,C.gear)}</div><fieldset aria-label="Optic">${Array.from({length:C.gear.sights+1},(_,i)=>sel('data-op',i,i===now,levelName(sights,i))).join('')}</fieldset></div>`:''}
 ${tunes.length?`<h3>Fine tuning</h3><p>Your usual settings. At extreme you set the rifle afresh before each match.</p>${tunes.map(t=>{const v=C.tune[t.id]|0;return `<div data-piece="tu_${t.id}"><fieldset><legend>${t.name}</legend>${t.opts.map((o,i)=>sel(`data-tu="${t.id}"`,i-1,v===i-1,o)).join('')}</fieldset><p class="nums">${v?`${t.about[v<0?0:1]}.`:'Standard setting.'}</p></div>`}).join('')}`:''}
 ${reads.length?`<div data-piece="read"><h3>Reading your sights</h3><ul class="fxlist">${reads.map(([,,what])=>`<li>${what}</li>`).join('')}<li>Knocks to your rifle are ${Math.round((1-knockEase())*100)}% smaller</li></ul></div>`:''}
 ${acts([['no','Back to the season']])}`,'no',true);
 $('no').dataset.esc=1;secBar('setup');on('no',hub);
 const set=f=>b=>b.onclick=()=>{audio();f(b);playSound('click');saveC();keepScroll(setupDlg)};
 bindMods();
 $('dlg').querySelectorAll('[data-au]').forEach(set(b=>C.auto=b.dataset.v==='1'));
 $('dlg').querySelectorAll('[data-op]').forEach(set(b=>C.optic=+b.dataset.v>=C.gear.sights?null:+b.dataset.v));
 $('dlg').querySelectorAll('[data-tu]').forEach(set(b=>C.tune[b.dataset.tu]=+b.dataset.v))}

/* ---------- Rivals: the same faces in your class, week after week ---------- */
const relTarget=kind=>clamp((soc('charm')-50)*1.3+(kind==='schemer'?-45:kind==='sport'?25:0),-90,90);
const feelUp=(r,n)=>r.f=clamp(r.f+n,-100,100);
const moodOf=r=>r.f<=-35?'Hostile':r.f<-5?'Cold':r.f<35?'Civil':'Respects you';
const allRivals=()=>Object.values(C.rivals).flat();
const competed=()=>Object.keys(CLASSES).filter(id=>C.life.best[id]>0||C.log.some(q=>q.cls===id));
function rivalsFor(id){
 if(!C.rivals[id]){const taken=new Set([...(C.squad||[]).map(m=>m.n),...allRivals().map(r=>NAMES[r.i])]),r=seeded(worldSeed(),'rival',id),pool=shuffled(pickShooters(homeLand(),6,new Set([...taken,NAMES[C.rival]]),C.tier,r),r);
  const ids=id==='ar10'&&!taken.has(NAMES[C.rival])?[C.rival,pool[0],pool[1]]:pool.slice(0,3);
  C.rivals[id]=ids.map((i,j)=>{const kind=['even','sport','schemer'][j];return {i,kind,f:clamp(relTarget(kind)+gauss()*8,-90,90),heat:0,lv:0,sw:0,sl:0,form:[],w:0,l:0,up:0,down:0,asked:0}})}
 return C.rivals[id]}
const classRivals=(id=C.cls)=>isLocked('rivals')?[]:rivalsFor(id).filter(r=>!(C.squad||[]).some(m=>m.n===NAMES[r.i]));
const turnsUp=r=>(r.i*37+weekKey()*31)%100<82; // they follow most of the matches you do
const rivalsHere=()=>classRivals().filter(r=>turnsUp(r)&&!(C.sabWeek?.k===weekKey()&&C.sabWeek.out===r.i));
const driftRivals=()=>allRivals().forEach(r=>{feelUp(r,(relTarget(r.kind)-r.f)*.08);r.heat=Math.max(0,r.heat-1)});
const NEMPAY=paidAll([30,70,160,400]),SERIESPAY=paidAll([60,150,350,900]);
const nemesis=(id=C.cls)=>rivalsFor(id).filter(r=>r.heat>=50).sort((a,b)=>b.heat-a.heat)[0];
const nemesisHere=()=>{const n=nemesis();return !!n&&rivalsHere().includes(n)};
const rivalEdge=i=>.025*(classRivals().find(r=>r.i===i)?.lv|0); // the ones who keep at it get better
const partner=()=>classRivals().filter(r=>r.f>=45).sort((a,b)=>b.f-a.f)[0];
function meet(r,won,close){r[won?'sw':'sl']++;r.form=[...r.form,won?1:0].slice(-5);r.heat=clamp(r.heat+(close?12:5)+(r.kind==='schemer'?3:0),0,100)}
function seriesWrap(){ // settled at the end of each season
 const out=[];for(const r of allRivals()){if(r.sw+r.sl>=3){const n=NAMES[r.i];
   if(r.sw>r.sl){const v=pays(SERIESPAY[C.tier]);C.money+=v;C.life.prize+=v;C.series++;gainSoc(r.kind==='schemer'?'intel':'charm',1.5);r.lv=Math.min(8,r.lv+1);out.push(`You took the season series with ${n}, ${r.sw} to ${r.sl}. That’s worth ${cash(v)}, and they’ll train harder for it.`)}
   else if(r.sl>r.sw){r.heat=clamp(r.heat+15,0,100);out.push(`${n} took the season series, ${r.sl} to ${r.sw}.`)}}
  if(C.season%2===0)r.lv=Math.min(8,r.lv+1);r.sw=r.sl=0}
 return out.length?`<h3>Rivalries</h3>${out.map(t=>`<p>${t}</p>`).join('')}`:''}
function afterRivals(list,order0,place){ // who beat whom, and how they took it
 const said=[],nem=nemesis();let extra='';for(const r of list){const p=order0.findIndex(q=>q.n===NAMES[r.i])+1;if(!p)continue;said.push(`${NAMES[r.i]} ${ordinal(p)}`);
  meet(r,p>place,Math.abs(p-place)<=2);if(r===nem&&p>place){const v=pays(NEMPAY[C.tier]);C.money+=v;C.life.prize+=v;gainSoc('charm',1);extra=` You beat your nemesis, and local backers pay a ${cash(v)} bonus.`}
  if(p<place){r.down++;feelUp(r,1.5)}else{r.up++;feelUp(r,soc('charm')>=65?1:-4*(1-soc('charm')/130))}}
 return said.length?` Your rivals: ${said.join(', ')}.${extra}`:''}

/* ---------- Sabotage ---------- */
const SAB={
 sights:{for:['ar10','p3','rapid','pr50','r50','r300','ft','hft','lr','rt'],t:'Your sights had been knocked out of true.',near:'bent over your rear sight'},
 air:{for:['ar10','p3','rapid','ft','hft','rt'],fx:{spread:1.7,flinch:1.6},t:'Your air cylinder had been bled down.',near:'with a hand on your air cylinder'},
 ammo:{for:['pr50','r50','r300','lr','sb','bia'],fx:{spread:1.7},t:'Your match ammunition had been swapped for a bad lot.',near:'going through your ammunition box'},
 trigger:{for:Object.keys(CLASSES),fx:{squeeze:1.7,flinch:1.25},t:'Your trigger had been wound heavy.',near:'fiddling with your trigger'},
 sling:{for:Object.keys(CLASSES),fx:{sway:1.22,drain:1.3},t:'A stitch had been cut in your sling.',near:'handling your sling'},
 wax:{for:['bia'],t:'Someone had got at the wax on your skis.',near:'in your wax box'}};
const sabNow=()=>M?.sab?.kind||null;
const sabFeel=f=>{const k=sabNow(),m=k&&SAB[k].fx;return m?applyFx(f,m):f};
function rollSabotage(){ // one roll a week, so backing out and coming in again changes nothing
 if(C.sabWeek?.k===weekKey())return C.sabWeek;
 const intel=soc('intel'),wary=1-Math.min(.6,intel*.006);let out={k:weekKey(),kind:null,by:0,caught:0,out:-1};
 if(C.season>1)for(const r of rivalsHere()){const base=r.kind==='schemer'?.15:r.f<=-35?.24:0;
  if(base&&Math.random()<base*wary){out={...out,kind:anyOf(Object.keys(SAB).filter(k=>SAB[k].for.includes(C.cls))),by:r.i,caught:Math.random()<clamp((intel-20)/100,0,.75)?1:0};break}}
 C.sabWeek=out;saveC();return out}
function caughtDlg(sab,then){
 const n=NAMES[sab.by],r=allRivals().find(r=>r.i===sab.by),done=(title,was)=>{sab.kind=null;sab.caught=0;reportDlg(title,'',was,then)};
 openDlg(`<h2 id="dt">You catch ${n}</h2><p>You find ${n} ${SAB[sab.kind].near}. You got there in time, so your kit is fine.</p><div class="acts"><button class="go" id="go">Let it slide</button><button class="alt" id="alt1">Tell the officials</button></div><p class="hint">Let it go to win them over, or report them out of this match.</p>`,'go');
 on('go',()=>{const was=snap();if(r)feelUp(r,24);gainSoc('charm',2);done('You let it slide',was)});on('alt1',()=>{const was=snap();if(r)feelUp(r,-20);sab.out=sab.by;gainSoc('intel',1);done('You told the officials',was)})}

/* ---------- 1v1 ---------- */
const STAKES=()=>{const b=[20,60,150,400][C.tier];return [0,b,b*3]};
const CHARM_MATE=30,CHARM_RIVAL=45;
let rivTab=0;
function rivalsDlg(tab=rivTab){
 if(isLocked('rivals'))return lockedDlg('rivals');
 rivTab=tab;const charm=Math.floor(soc('charm')),done=C.dueled===weekKey(),need=tab?CHARM_MATE:CHARM_RIVAL,list=competed();
 const btn=(attr,who,busy)=>{const why=charm<need?`Needs Charm ${need}`:!list.length?'Shoot a match first':done?'One 1v1 a week':!freeDays()?'No free day':busy?'Asked this week':'';return `<footer><span>${why}</span><button class="${why?'alt':'go'}" ${attr} aria-label="Challenge ${who}"${why?' disabled':''}>Challenge</button></footer>`};
 let body='';
 if(!tab){const ids=[...new Set([C.cls,...list])];
  body=ids.map(id=>`<h3>${CLASSES[id].name}</h3><div class="cards">${classRivals(id).map(r=>`<article class="card${nemesis(id)===r?' nemesis':''}">${shooterFace(r.i)}<div class="who"><h3>${NAMES[r.i]}</h3><span class="mood m-${r.f<=-35?'bad':r.f>=35?'good':'mid'}">${moodOf(r)}</span></div><div class="tracks"><div><b>Heat</b>${dots(Math.round(r.heat/20),5)}<span>${nemesis(id)===r?'Your nemesis':r.f>=45?'Training partner':r.heat>=50?'Fierce':r.heat>=20?'Simmering':'Quiet'}</span></div><div><b>Form</b>${dots(r.lv,8)}<span>${r.lv?`Improved ${plural(r.lv,'step')}`:'As you met them'}</span></div></div><p class="nums">This season: you ${r.sw}, them ${r.sl}${r.form.length?`. Last ${r.form.length}: ${r.form.map(v=>v?'W':'L').join(' ')}`:''}. All time ${r.up+r.w} to ${r.down+r.l}.</p>${btn(`data-ri="${id}:${r.i}"`,NAMES[r.i],r.asked===weekKey())}</article>`).join('')}</div>`).join('');
  body=`<p>Beat them often for payouts. Higher Charm makes them friendlier.${C.series?` Season series won: ${C.series}.`:''}</p>${body}`}
 else body=!onTeam()?'<p>Join a team to challenge a teammate.</p>':`<p>A friendly 1v1. With low Charm, winning can sting.</p><div class="cards">${C.squad.map((m,i)=>`<article class="card">${portrait([(i*2+1)%5,(i+m.n.length)%5,i%6,i%4])}<div class="who"><h3>${esc(m.n)}</h3><span>Level ${Math.round(mateK(m))}${m.out?`, ${m.inj?'injured':'ill'}`:''}</span></div>${m.out?`<footer><span>Not fit for a 1v1</span></footer>`:btn(`data-ma="${i}"`,esc(m.n))}</article>`).join('')}</div>`;
 openDlg(`<h2 id="dt">Rivals and 1v1s</h2><p class="purse">Charm <b>${charm}</b>. Your 1v1 record is ${C.duels.w} won, ${C.duels.l} lost.</p>${tabsHTML(['Rivals','Teammates'],tab)}${body}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('rivals');on('no',hub);bindTabs(rivalsDlg);saveC();
 $('dlg').querySelectorAll('[data-ri]').forEach(b=>b.onclick=()=>{audio();const [id,i]=b.dataset.ri.split(':'),r=rivalsFor(id).find(r=>r.i===+i);challengeDlg({name:NAMES[r.i],r,cls:list.includes(id)?id:list[0]})});
 $('dlg').querySelectorAll('[data-ma]').forEach(b=>b.onclick=()=>{audio();const m=C.squad[+b.dataset.ma];challengeDlg({name:m.n,mate:m,cls:list.includes(C.cls)?C.cls:list[0]})})}
function challengeDlg(d,stakeAt=1){
 const S=STAKES(),at=C.money>=S[stakeAt]?stakeAt:0,sel=(attr,v,on,label,off)=>`<button type="button" class="word" ${attr}="${v}" aria-pressed="${on}"${off?' disabled':''}>${label}</button>`;
 openDlg(`<h2 id="dt">Challenge ${esc(d.name)}</h2><p>${isRace(d.cls)?`One ${CLASSES[d.cls].foot?'running':'ski'} loop, then five targets prone. Fastest time wins.`:`${d.cls==='p3'?'Six shots, two in each position':'Five shots'}, shot for shot. Highest total wins.`} Takes a day.</p><fieldset><legend>Class</legend>${competed().map(id=>sel('data-cl',id,id===d.cls,CLASSES[id].short)).join('')}</fieldset><fieldset><legend>Stake</legend>${S.map((v,i)=>sel('data-st',i,i===at,v?cash(v):'Friendly',C.money<v)).join('')}</fieldset>${acts([['go','Send the challenge'],['no','Back']])}`,'go');$('no').dataset.esc=1;
 on('no',rivalsDlg);$('dlg').querySelectorAll('[data-cl]').forEach(b=>b.onclick=()=>{audio();challengeDlg({...d,cls:b.dataset.cl},at)});$('dlg').querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{audio();challengeDlg(d,+b.dataset.st)});
 on('go',()=>{const stake=S[at];
  if(d.r){const worth=.45+[-.15,0,.2][at]+(C.medals[0]?.15:0)+(d.r.f<=-35?.25:d.r.f>=35?.15:0)+C.tier*.05;d.r.asked=weekKey();
   if(Math.random()>clamp(worth,.2,.95)){saveC();openDlg(`<h2 id="dt">Turned down</h2><p>${d.name} doesn’t think it’s worth their time this week. A bigger stake or a few gold medals would change their mind.</p>${acts([['go','Back to rivals']])}`,'go');on('go',rivalsDlg);return}}
  startDuel({...d,stake,back:()=>{hub();rivalsDlg()}})})}
function rivalCalls(then){ // now and then a rival decides you're worth their time
 if(PILOT||C.dueled===weekKey()||C.season<2&&C.week<4||Math.random()>.12||!(C.medals.some(Boolean)||rating()>=45))return false;
 const L=competed().flatMap(id=>classRivals(id).map(r=>({r,id})));if(!L.length)return false;
 const {r,id}=anyOf(L),n=NAMES[r.i],stake=C.money>=STAKES()[1]?STAKES()[1]:0;
 openDlg(`<h2 id="dt">${n} calls you out</h2><p>${r.f<=-35?'“Let’s see if you’re any good without your friends around.”':r.f>=35?'“I’ve been wanting to shoot against you properly.”':'“Fancy a 1v1 after training?”'} ${CLASSES[id].name}, ${stake?`${cash(stake)} to the winner`:'for pride'}.</p><div class="acts"><button class="go" id="go">Accept</button><button class="alt" id="alt1">Decline</button></div>`,'go');
 on('go',()=>startDuel({name:n,r,cls:id,stake,back:()=>{if(freeDays()){C.day++;saveC()}then()}}));on('alt1',()=>{const was=snap();feelUp(r,soc('charm')>=55?-2:-10);C.dueled=weekKey();reportDlg('You declined','',was,then)});return true}
function startDuel(d){
 if(C.money<d.stake)return;
 const was={cls:C.cls,hard:C.hard,extreme:C.extreme};C.cls=d.cls;C.hard=C.extreme=false; // nothing is saved until the class is put back
 const ev={kind:'duel',name:`1v1 with ${esc(d.name)}`,n:5,bouts:1,avg:tier().ev[6].avg+shift(homeSub())+sceneEdge(),press:.45+.08*C.tier,venue:venueFor()};
 M={ev,field:[],mates:[],clubs:[],hits:0,off:isBia()||rigOn()?{x:0,y:0}:dayZero()};
 M.duel={...d,was,o:simulate(d.mate?tmAvg(mateK(d.mate)):ev.avg+skill(d.r.i)+.1+.025*d.r.lv,ev,d.mate?1:0)};
 if(isBia())return duelBia();
 openDlg(`<h2 id="dt">${esc(CLASSES[d.cls].name)} 1v1</h2>${versus(C.name,d.name)}<p>${d.cls==='p3'?'Six shots, two in each position':'Five shots'}, shot for shot. ${d.stake?`${cash(d.stake)} rides on it.`:'Nothing but pride on it.'}</p>${acts([['go','Walk out'],['no','Concede']])}`,'go');
 on('go',duelLine);on('no',()=>endDuel(null))}
function duelLine(){
 const ev=M.ev,n=shotsFor(ev),sg=M.sg=sighters(2);
 if(tuneFirst(duelLine))return;
 const time=(n+sg)*(isOut()?30:24);timeField([M.duel.o,M.duel.ally].filter(Boolean),n,time);
 const st=lineStage({name:M.duel.title||`1v1 with ${M.duel.name}`,line:duelFiring(),n,sight:sg,time,board:duelBoard,onLand:duelBoard,tick:duelBoard,quit:()=>{shut();endDuel(null)},quitText:'Concede',done:()=>{M.zeroed=handSighted(me());endDuel(r3(total()),r3(exactTotal()),myIns())}});
 st.opt=sighted(st,{F:matchFeel(),pressure:ev.press,arms:startArms(),off:M.off});begin(st,st.opt);shut()}
// the one you're shooting against stands beside you. In a team defence, a clubmate on the other side
function duelFiring(){
 const D=M.duel,r=seeded(worldSeed(),'duel-line',C.season,C.day,D.name),who=[];
 if(D.ally){const m=teamLineup()[0];who.push({name:m.n,mate:1,state:firing(D.ally,null)})}
 who.push({name:D.name,...(D.belt&&BELTS[D.belt.id].team&&{bib:D.name.split(/[ ,]/)[0],club:1}),state:firing(D.o,D.belt&&BELTS[D.belt.id].team?null:scoreDp())});
 return spotted(who,who.length+1,r,onTeam()&&clubOf(C.team).col[0])}
function duelBoard(){const k=me().length,D=M.duel,them=sofar(D.o,run.t),A=D.ally&&sofar(D.ally,run.t),L=order([{...them,n:D.name},{n:D.side||C.name,v:r3(total()+(A?A.v:0)),x:r3(exactTotal()+(A?A.x||0:0)),ins:myIns()+(A?A.ins||0:0),k,me:1}]);
 paintBoard(k||them.k?`<ol>${around(L)}</ol>`:`<p>${D.belt?'Title defence':'1v1'} against ${esc(D.name)}. Scores fill in as you both fire.</p>`)}
function duelBia(){
 const D=M.duel,base=loopTime(effStat('move'))*(C.fresh<50?1.05:1);D.theirs=r1(D.o.q[0]+D.o.q[1]);
 openDlg(`<h2 id="dt">${esc(D.title||`1v1 with ${D.name}`)}</h2>${versus(D.side||C.name,D.name,!!D.ally)}<p>One ski loop, then five targets prone. Every miss adds ${pen()} seconds. About ${raceTime(base)} for the loop.</p>${acts([['go','Ski in and shoot'],['no','Concede']])}`,'go');
 on('no',()=>endDuel(null));on('go',()=>{const t=base*(1+gauss()*.008);
  const st={...A10,crowd:1,venue:CLASSES[D.cls]?.foot?'meadow':'snow',pal:CLASSES[D.cls]?.foot?'noon':'winter',air:0,field:7,name:D.title||`1v1 with ${D.name}`,tins:'disc',unit:'round',n:5,time:60,at:BIA_AT,span:[6,4],ring:ringNow(),career:1,sway:()=>.45,quit:()=>{shut();endDuel(null)},quitText:'Concede',
   done:r=>endDuel(r1(t+60-r.clock+(5-r.plates.filter(q=>q.down).length)*pen()))};
  st.opt={F:classFeel(),pressure:M.ev.press,arms:startArms(),puff:.4};begin(st,st.opt);shut()})}
function endDuel(mine,exact,ins){
 if(M.duel.belt){endDefence(mine==null?null:r3(mine+(M.duel.ally?(isBia()?M.duel.ally.q[0]+M.duel.ally.q[1]:M.duel.ally.v):0)),exact!=null?r3(exact+(M.duel.ally?.x||0)):null,ins!=null?ins+(M.duel.ally?.ins||0):null);return}
 const pre=snap(),D=M.duel,bia=isBia(),theirs=bia?D.theirs:D.o.v,whole=wholeCard(),back=!bia&&exact!=null?Math.sign((whole?ins-D.o.ins:0)||exact-D.o.x):0,res=mine==null?-1:mine===theirs?back:(bia?mine<theirs:mine>theirs)?1:-1;
 const dp=scoreDp(),show=(v,t)=>v==null?'conceded':bia?raceTime(v):v.toFixed(dp)+(whole&&t!=null?`-${t}`:''),shot=CLASSES[D.cls].name;
 C.cls=D.was.cls;C.hard=D.was.hard;C.extreme=D.was.extreme;C.dueled=weekKey();if(res)C.conf=clamp(confOf()+(res>0?4:-3),floorOf(),100);C.money=Math.max(0,C.money+res*D.stake);C.fresh=clamp(C.fresh-tire(8),0,100);
 if(res>0){C.duels.w++;C.life.prize+=D.stake}else if(res<0){C.duels.l++;C.life.fees+=D.stake}
 if(mine!=null){gainSoc('charm',res>0?2:.8);gainSoc('intel',.8)}
 const zeroed=M.zeroed&&mine!=null;if(zeroed)gainSoc('intel',1.2);
 let after='';
 if(D.mate){const was=C.chem;bond(soc('charm')>=50?3:res>0?-2:1);after=`Team chemistry ${was===C.chem?'stays at':C.chem>was?'rose to':'fell to'} ${C.chem}.`}
 else{const r=D.r,warm=soc('charm')>=55;if(res)meet(r,res>0,true);
  if(res>0){r.w++;feelUp(r,warm?9:-11);after=warm?`${D.name} shook your hand and meant it.`:`${D.name} didn’t take that well.`}
  else if(res<0){r.l++;feelUp(r,4);after=`${D.name} enjoyed that.`}else{feelUp(r,4);after='A tie. You both want another go.'}}
 saveC();M=null;
 openDlg(`<h2 id="dt">${res>0?'You won the 1v1':res<0?'You lost the 1v1':'Dead heat'}</h2><div class="res"><div><div class="big">${show(mine,ins)}</div><div>you, in ${shot}</div></div><div><div class="big">${show(theirs,D.o.ins)}</div><div>${esc(D.name)}</div></div></div>${D.stake&&res?`<p>${res>0?'You collect':'You pay'} ${cash(D.stake)}.</p>`:''}<p>${after}</p>${zeroed?'<p>You sighted in by hand and got it right, which added to your Intel.</p>':''}${changesHTML(changes(pre))}${acts([['go','Done']])}`,'go');
 on('go',D.back)}

/* ---------- Days spent on Intel or Charm. Each calls done with how it went, 0 to 1 ---------- */
const choiceBtn=(i,html)=>`<button class="alt" data-a="${i}">${html}</button>`;
const clickText=(x,y)=>[y&&`${Math.abs(y)} ${y>0?'up':'down'}`,x&&`${Math.abs(x)} ${x>0?'right':'left'}`].filter(Boolean).join(', ')||'leave them';
const groupCard=(x,y)=>`<svg class="zero" viewBox="-60 -60 120 120" role="img" aria-label="A group ${[y&&`${Math.abs(y)} clicks ${y>0?'high':'low'}`,x&&`${Math.abs(x)} clicks ${x>0?'right':'left'}`].filter(Boolean).join(' and ')} of center"><rect x="-60" y="-60" width="120" height="120" fill="#fdf8e6"/>${[-48,-32,-16,16,32,48].map(v=>`<path d="M${v} -60V60M-60 ${v}H60" stroke="#c9d3d8" stroke-width="1"/>`).join('')}<path d="M0 -60V60M-60 0H60" stroke="#8896ad" stroke-width="1.5"/><circle r="11" fill="none" stroke="#14213d" stroke-width="2"/>${[[0,0],[3,-2],[-3,1],[1,3],[-1,-3]].map(([a,b])=>`<circle cx="${x*8+a}" cy="${-y*8+b}" r="2.6" fill="#cf1f2b"/>`).join('')}</svg>`;
function homework(done){
 let n=0,right=0;const step=()=>{const pick=()=>anyOf([-6,-4,-2,0,2,4,6]);let x=pick(),y=pick();if(!x&&!y)y=4;
  const good=clickText(-x,-y),set=new Set([good]);for(const [a,b] of [[x,y],[-x,y],[x,-y],[-y,-x],[-x-2,-y],[-x,-y+2]]){if(set.size>3)break;set.add(clickText(a,b))}
  const opts=[...set].sort(()=>Math.random()-.5);
  openDlg(`<h2 id="dt">Group ${n+1} of 5</h2>${groupCard(x,y)}<div class="paces">${opts.map((o,i)=>choiceBtn(i,`<b>Dial ${o}</b>`)).join('')}</div>`,'dt');
  $('dlg').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{audio();const ok=opts[+b.dataset.a]===good;if(ok)right++;n++;playSound(ok?'click':'tin');
   openDlg(`<h2 id="dt">${ok?'Right':'Not quite'}</h2>${groupCard(x,y)}<p>${ok?'That brings it home.':`It needed: dial ${good}.`} The dials move the shot, so you turn against the error.</p>${acts([['go',n<5?'Next group':'Finish']])}`,'go');
   on('go',()=>{if(n<5){step();return}done(right/5)})})};
 step()}
const SCENES=[ // the best reply first
 ['A junior asks how you stay calm.','Show them your breathing routine','“Practice, mostly.”','“Ask your coach.”'],
 ['A rival had a bad match and is packing up quietly.','“Tough one today. You’ll get it back.”','Leave them to it','Tell them what you shot'],
 ['The club secretary is stacking target frames alone.','Stay until they’re all in','Carry one on your way out','Slip out the side door'],
 ['A reporter asks who you owe your season to.','Name your coach and your squad','“Hard work.”','“Nobody but me.”'],
 ['A pellet rep asks what you think of their new lot.','Give an honest answer, kindly','“They’re fine.”','Complain about the price'],
 ['A teammate is telling that story again.','Laugh at the good part anyway','Nod along','“We’ve heard this one.”'],
 ['Someone borrowed your cleaning rod and bent it.','“It happens. Help me find another?”','“Be more careful next time.”','Demand a new one, loudly'],
 ['The club raffle is short of a prize.','Offer an hour of coaching','Buy a few tickets','Pretend you didn’t hear'],
 ['A newcomer is standing alone by the door.','Take them round and introduce them','Say hello on your way past','Check your phone']];
function evening(done){
 const three=SCENES.slice().sort(()=>Math.random()-.5).slice(0,3);let n=0,score=0;
 const step=()=>{const [q,...a]=three[n],opts=a.map((t,i)=>({t,v:2-i})).sort(()=>Math.random()-.5);
  openDlg(`<h2 id="dt">Clubhouse evening</h2><p>${q}</p><div class="paces">${opts.map((o,i)=>choiceBtn(i,`<b>${o.t}</b>`)).join('')}</div>`,'dt');
  $('dlg').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{audio();score+=opts[+b.dataset.a].v;playSound('click');if(++n<3){step();return}
   done(score/6)})};
 step()}

/* ---------- Things that happen because of people ---------- */
const rivalWith=f=>classRivals().filter(f);
EVENTS.push(
 {id:'borrow',w:5,when:()=>C.season>1&&classRivals().length>0,make(){const r=anyOf(classRivals()),n=NAMES[r.i];return [`${n} is short of pellets`,'Their tin went missing and the match is tomorrow. They’re asking around.',[['Lend them a tin',()=>{feelUp(r,14);gainSoc('charm',1.5);return `${n} won’t forget that.`}],['Say you need yours',()=>{feelUp(r,-12);return ''}]]]}},
 {id:'talk',w:6,when:()=>C.season>1&&rivalWith(r=>r.f<-5).length>0,make(){const r=anyOf(rivalWith(r=>r.f<-5)),n=NAMES[r.i];return [`${n} has been talking`,'Word is they say your last result was luck.',[['Let your shooting answer',()=>{feelUp(r,6);gainSoc('charm',2);return 'You let it go, and people noticed.'}],['Say something back',()=>{feelUp(r,-16);bump('s',1.5);return `${n} heard about it. You feel surprisingly steady.`}]]]}},
 {id:'note',w:5,when:()=>rivalWith(r=>r.f>=35).length>0,make(){const r=anyOf(rivalWith(r=>r.f>=35)),n=NAMES[r.i];return [`${n} shares their range notes`,'Years of wind and light, in small handwriting.',[['Thank them',()=>{gainSoc('intel',4);return `${n}’s notes taught you something.`}]]]}},
 {id:'manual',w:4,make(){return ['A paper on sight geometry','It turns up in the club library and it is very long.',[['Read all of it',()=>{gainSoc('intel',3.5);tired(6);return 'You understand your sights better.'}],['Put it back',()=>'']]]}});

/* ---------- Saves ---------- */
function peopleOf(o){
 const int=(v,a,b,d=a)=>Math.round(num(v,a,b,d)),w=o.sabWeek;
 return {tune:Object.fromEntries(TUNE.map(t=>[t.id,int(o.tune?.[t.id],-1,1,0)])),optic:o.optic==null?null:int(o.optic,0,9),auto:o.auto!==false,
  rivals:Object.fromEntries(Object.keys(CLASSES).filter(id=>Array.isArray(o.rivals?.[id])).map(id=>[id,o.rivals[id].slice(0,3).map(r=>({i:int(r?.i,0,NAMES.length-1),kind:['even','sport','schemer'].includes(r?.kind)?r.kind:'even',f:num(r?.f,-100,100,0),heat:int(r?.heat,0,100),lv:int(r?.lv,0,8),sw:int(r?.sw,0,999),sl:int(r?.sl,0,999),form:(Array.isArray(r?.form)?r.form:[]).slice(-5).map(v=>v?1:0),w:int(r?.w,0,9999),l:int(r?.l,0,9999),up:int(r?.up,0,9999),down:int(r?.down,0,9999),asked:int(r?.asked,0,1e6)}))])),
  duels:{w:int(o.duels?.w,0,9999),l:int(o.duels?.l,0,9999)},dueled:int(o.dueled,0,1e6),
  sabWeek:w?{k:int(w.k,0,1e6),kind:Object.hasOwn(SAB,w.kind)?w.kind:null,by:int(w.by,0,NAMES.length-1),caught:w.caught?1:0,out:int(w.out,-1,NAMES.length-1,-1)}:null}}
