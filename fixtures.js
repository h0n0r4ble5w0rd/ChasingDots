// The rest of the season: optional dates between the big competitions. Take them or leave them
const OPEN=41,optional=e=>e.k>=31;
// k: [name, icon, days]
const FIX={
 31:['Coaching clinic','lesson',2],32:['Fitness test','e',2],33:['Range duty','work',1],34:['Club open day','charm',2],
 35:['Equipment day','brush',1],37:['Shoot-off night','s',1],38:['Camp weekend','peak',2],39:['Sponsor day','star',1],41:['Open match','world',2],
 42:['Postal friendly','c',1],43:['Range rebuild','work',1],44:['Charity shoot','charm',1],45:['Pellet testing','brush',1],46:['Mind coach seminar','s',1],
 47:['Junior open day','lesson',1],48:['Indoor relay','b',2],49:['Kit swap meet','work',1],50:['Roller-ski day','peak',1],51:['Physio session','e',1],
 52:['Film crew visit','star',2],53:['Fairground gallery','c',1],54:['Video analysis','lesson',1]};
/* A season's temper is drawn from the world seed: quiet ones leave room to train, busy ones can't all be taken */
const TEMPER=[{name:'A quiet season',note:'Few optional dates, so there’s more time to train.',n:[6,9],chance:.3},
 {name:'A steady season',note:'The usual run of optional dates.',n:[12,16],chance:.45},
 {name:'A busy season',note:'Dates all over the calendar. Pick the ones worth your days.',n:[19,23],chance:.65}];
const temperOf=(season=C.season,seed=worldSeed())=>{if(season<=1)return TEMPER[1];const v=seeded(seed,'temper',season)();return TEMPER[v<.28?0:v<.72?1:2]};
function fixtures(season=C.season||1,seed=worldSeed()){
 const T=temperOf(season,seed),r=seeded(seed,'cal',season),want=T.n[0]+Math.floor(r()*(T.n[1]-T.n[0]+1)),others=Object.keys(FIX).map(Number).filter(k=>k!==OPEN);
 let deck=[];const out=[],len=k=>FIX[k][2];
 const clear=(d,n)=>Object.values(TOURDAY).every(t=>d+n-1<t-1||d>t+3)&&out.every(f=>d+n<f.d||d>f.d+len(f.k));
 for(let i=0;i<want;i++){if(!deck.length)deck=shuffled(others,r);const k=i%7===0?OPEN:deck.pop();
  for(let tries=0;tries<60;tries++){const d=2+Math.floor(r()*(SEASON-2-len(k)));if(clear(d,len(k))){out.push({d,k});break}}}
 return out.sort(byDay)}
const OPENNAMES=['Saturday open','Village postal match','Church hall open','Riverside open','Lantern open','Orchard open','Harbour invitational','Frost open','Midsummer shoot','Old mill open','Market day shoot','Bridge open','Firehouse open','Hilltop invitational','First frost shoot','Cider press open','Lighthouse open','Station yard open','Foundry open','Sunday card match'];
const spanFix=e=>[e.d,e.d+FIX[e.k][2]-1];
// a league round or a championship takes the date: whatever optional thing sat there is off
const makeRoom=(cal,d,len)=>cal.filter(e=>{if(!optional(e)||e.d in C.done&&e.d<C.day)return true;const [a,b]=spanFix(e),keep=b<d-1||a>d+len;if(!keep)delete C.done[e.d];return keep});
function sweepFix(){if(!C?.cal||C.off)return;for(const e of C.cal)if(optional(e)&&!(e.d in C.done)&&e.d<C.day)C.done[e.d]=0}
// the next optional date still ahead of today
const nextFix=()=>C.off?null:C.cal.find(e=>optional(e)&&!(e.d in C.done)&&e.d>C.day);
const todayFix=()=>C.off?null:C.cal.find(e=>optional(e)&&!(e.d in C.done)&&e.d===C.day);

/* What each one is */
function fixEv(x){
 if(x.k===OPEN){const t=C.tier,e=tier().ev[3],s=[30,60,140,300][t],i=C.cal.filter(q=>q.k===OPEN&&q.d<x.d).length;
  return {kind:'open',name:OPENNAMES[(i+C.season)%OPENNAMES.length],n:e.n,bouts:2,field:9,fee:[5,10,25,50][t],prize:paidAll([s,Math.round(s*.6),Math.round(s*.35)]),press:tier().ev[6].press*.8,venue:e.venue,avg:e.avg-.05}}
 const F=FIX[x.k];return F&&{kind:'fix',k:x.k,name:x.k===39&&isLocked('sponsors')?'Range open day':F[0],icon:F[1],days:F[2],fee:0,prize:[],venue:tier().ev[3].venue}}

const DUTYPAY=()=>Math.round(WAGE()*.4/5)*5,CAMPW=()=>Math.round(CAMP[C.tier]*.4/5)*5,SHOOTOFF=()=>[40,80,180,380][C.tier];
const boost=(keys,m,share)=>{for(const k of keys)C.stats[k]=clamp(C.stats[k]+gainOf(k,m)*share,1,statCap())};
// what you're offered: a line about it, what it costs, and the ways to take part [label, then]
function fixPlan(ev){
 const k=ev.k;
 if(k===31)return {text:'A visiting coach runs two days of small groups. Pick the pair you want worked on.',
  ways:[['Breathing and control',end=>{boost(['b','c'],.9,.45);end('The clinic worked on your breathing and control.')}],['Stress and efficiency',end=>{boost(['s','e'],.9,.45);end('The clinic worked on your nerves and efficiency.')}]]};
 if(k===32)return {text:'Timed holds, balance beam and a long string. Do it well and your efficiency and balance come on.',
  ways:[['Take the test',end=>fixDrill('e',q=>{boost(['e'],q,.6);trainSkill('bal',gainSkill('bal',q)*.3);end(`You scored ${Math.round(q*100)} on the test.`)})],['Go through the motions',end=>{boost(['e'],.25,.4);end('You got through it.')}]]};
 if(k===33)return {text:`A day scoring targets for other people. It pays ${cash(DUTYPAY())}, and you learn a lot from other people’s groups.`,
  ways:[['Do the duty',end=>{C.money+=DUTYPAY();gainSoc('intel',2.5);end('A day behind the line, well spent.')}]]};
 if(k===34)return {text:'The club lets the public in. Coffee, handshakes and a raffle.',
  ways:[['Host the stand',end=>evening(q=>{gainSoc('charm',.6+2.2*q);const pay=DUTYPAY();C.money+=pay;end(`The visitors liked you, and the club paid ${cash(pay)}.`)})],['Show your face',end=>{gainSoc('charm',.8);end('You made an appearance.')}]]};
 if(k===35)return {text:'Strip, clean and rezero everything. Your next match starts with a tighter rifle and a cleaner break.',
  ways:[['Go over the kit',end=>{C.prep=1;C.bump=0;gainSoc('intel',.8);end('Everything is clean and tight for your next match.')}]]};
 if(k===37)return {text:`Head to head on steel after dark, with a crowd. A good night wins up to ${cash(paid(SHOOTOFF()))}. Entry is ${cash(Math.round(SHOOTOFF()/8))}.`,cost:Math.round(SHOOTOFF()/8),
  ways:[['Step up',end=>fixDrill('s',q=>{const win=q>=.45?paid(Math.round(SHOOTOFF()*q/5)*5):0;C.money+=win;C.life.prize+=win;boost(['s'],q,.5);end(win?`You took home ${cash(win)}.`:'No prize tonight, but your nerve got a workout.')})]]};
 if(k===38)return {text:`Two days under canvas: a bit of every proficiency and your two weakest skills. It costs ${cash(CAMPW())}.`,cost:CAMPW(),
  ways:[['Go along',end=>{boost(ORDER,.8,.15);for(const s of CRAFT.slice().sort((a,b)=>C.skill[a]-C.skill[b]).slice(0,2))trainSkill(s,gainSkill(s,.8)*.18);end('A good weekend’s work.')}]]};
 if(k===39){const seen=!isLocked('sponsors');return {text:seen?'Sponsors walk the line to see who they want to back.':'Visitors walk the line and stop to ask about the sport.',
  ways:[['Meet them',end=>{const n=seen?findDeals(1):0;gainSoc('charm',1);end(n?'One of them made you an offer.':seen?'Plenty of talk, no offer this time.':'Plenty of talk. You’re getting easier to talk to.')}]]}}
 return moreFix(k)}
// the second set: quicker dates, mostly a day
function moreFix(k){
 const W=DUTYPAY(),cost=n=>Math.round(CAMPW()*n/5)*5,go=(label,then)=>[label,then];
 if(k===42)return {text:'Shoot a card at home and post it to a club across the country. A good one is worth bragging about.',
  ways:[go('Shoot the card',end=>fixDrill('c',q=>{boost(['c'],q,.6);gainSoc('charm',q);end(`Your card scored ${Math.round(q*100)}.`)}))]};
 if(k===43)return {text:`The backstop needs rebuilding and the club pays ${cash(W)} for a day with a shovel.`,
  ways:[go('Pitch in',end=>{C.money+=W;bond(2);gainSoc('intel',1);end(`Sore arms, ${cash(W)}, and you know the range a lot better.`)})]};
 if(k===44)return {text:'Visitors pay a coin to beat you, and the money goes to the hospital.',
  ways:[go('Take all comers',end=>{gainSoc('charm',3);if(onTeam())bond(3);end('You lost twice, on purpose, to someone’s grandmother.')})]};
 if(k===45)return {text:'A table, a vise and six lots of pellets. Someone has to find the one your rifle likes.',
  ways:[go('Test the lots',end=>{C.prep=1;gainSoc('intel',2.5);end('You found a good lot. Your next match starts a little tighter.')})]};
 if(k===46)return {text:`An evening on nerves, visualization and what to do after a bad shot. It costs ${cash(cost(.4))}.`,cost:cost(.4),
  ways:[go('Sit in',end=>{boost(['s'],1.3,.5);trainSkill('foc',gainSkill('foc',.7)*.2);end('You took notes.')})]};
 if(k===47)return {text:'A hall full of first-timers who keep asking how you hold so still.',
  ways:[go('Run a lane',end=>{gainSoc('charm',2);boost(['c'],.5,.4);end('Showing it slowly taught you something too.')})]};
 if(k===48)return {text:`Two evenings of relay shooting under strip lights, with ${cash(paid(cost(.5)))} for a good leg.`,
  ways:[go('Shoot your leg',end=>fixDrill('b',q=>{const pay=q>=.5?paid(cost(.5)):0;C.money+=pay;boost(['b'],q,.6);if(onTeam())bond(3);end(pay?`A strong leg. ${cash(pay)}.`:'Not your best leg, but you finished it.')}))]};
 if(k===49)return {text:'Old jackets, odd spanners and boxes of sights. You always have something to sell.',
  ways:[go('Run a table',end=>{C.money+=W;gainSoc('charm',1);end(`You cleared out the cupboard for ${cash(W)}.`)}),go('Browse for ideas',end=>{gainSoc('intel',2);end('You picked up more from the talk than the tables.')})]};
 if(k===50)return {text:'Wheels on tarmac, up the same hill until it stops being funny.',
  ways:[go('Skate the hill',end=>{C.stats.move=clamp(C.stats.move+3*(1-C.stats.move/(statCap()+10)),0,statCap());boost(['e'],.7,.5);end('Your legs will remember that.')})]};
 if(k===51)return {text:`A physio works on your shoulders and lower back for ${cash(cost(.3))}.`,cost:cost(.3),
  ways:[go('Get on the table',end=>{C.fresh=clamp(C.fresh+28,0,100);boost(['e'],.4,.4);end('You feel a size taller.')})]};
 if(k===52)return {text:'A local channel wants two days of you looking thoughtful beside a target.',
  ways:[go('Let them film',end=>{const pay=paid(cost(.6));C.money+=pay;gainSoc('charm',2.5);C.hype=1;end(`They paid ${cash(pay)}. More people will watch your next match.`)}),go('Point them at a teammate',end=>{if(onTeam())bond(4);else gainSoc('charm',.5);end('Someone else got the fame.')})]};
 if(k===53)return {text:`Tin ducks and a crooked rifle. Hit them well and the stallholder pays up to ${cash(paid(cost(.5)))}.`,
  ways:[go('Have a go',end=>fixDrill('c',q=>{const pay=q>=.4?paid(Math.round(cost(.5)*q/5)*5):0;C.money+=pay;boost(['c'],q,.4);end(pay?`You walked off with ${cash(pay)} and a stuffed otter.`:'The crooked rifle won.')}))]};
 if(k===54)return {text:'Watch your own hold in slow motion with someone who knows what to look for.',
  ways:[go('Watch the tape',end=>{gainSoc('intel',2);boost([weakest(1)[0]],.9,.5);end('There it was: the habit you couldn’t feel.')})]};
 return null}
function fixDrill(id,then){const a=actOf(id),{st,opt}=a.play();st.ring=ringNow();st.quit=()=>{shut();hub()};st.quitText='Leave';st.done=r=>then(clamp(a.mark(r),0,1));
 st.opt={...opt,arms:60+.4*C.fresh};begin(st,st.opt);shut()}
function takeFix(ev,i){
 const P=fixPlan(ev);if(!P||C.money<(P.cost||0))return;
 const was=snap(),day=ev.day,before=numbersNow();
 P.ways[i][1](line=>{ // the money and the days are only taken once you've been through with it
  limitSession(before,ev.days);C.money-=P.cost||0;C.done[day]=1;C.fresh=clamp(C.fresh-tire(5*ev.days),0,100);C.day+=ev.days;
  const L=changes(was);saveC();
  openDlg(`<h2 id="dt">${ev.name}</h2><p>${line}</p>${changesHTML(L)}${acts([['go','Continue']])}`,'go');on('go',()=>moveOn(`${plural(ev.days,'day')} later: ${line}`))})}
function skipFix(ev){C.done[ev.day]=0;saveC();playSound('click');hub()}
function fixHTML(ev){
 const P=fixPlan(ev),poor=C.money<(P.cost||0);
 return `<div class="event fix"><p class="when">Today, if you want it</p><h2>${ev.name}</h2><p>${P.text} Takes ${plural(ev.days,'day')}.</p><div class="eacts">${P.ways.map(([n],i)=>`<button class="${i?'alt':'go'}" data-fx="${i}"${poor?' disabled':''}>${poor?`Needs ${cash(P.cost)}`:n}</button>`).join('')}<button class="alt" id="hskip">Skip it</button></div></div>`}
