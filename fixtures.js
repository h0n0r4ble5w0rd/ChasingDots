// The rest of the season: optional dates between the big competitions. Take them or leave them
const OPEN=41,optional=e=>e.k>=31;
// k: [name, icon, days]
const FIX={
 31:['Coaching clinic','lesson',2],32:['Fitness test','e',2],33:['Range duty','work',1],34:['Club open day','charm',2],
 35:['Equipment day','brush',1],37:['Shoot-off night','s',1],38:['Camp weekend','peak',2],39:['Sponsor day','star',1],41:['Open match','world',2]};
const FIXDAYS=[[3,41],[7,33],[9,31],[13,35],[23,32],[26,41],[34,35],[37,34],[47,37],[49,41],[52,31],[59,38],[63,39],[73,41],[77,33],[80,37],[86,32],[90,41]];
const fixtures=()=>FIXDAYS.map(([d,k])=>({d,k}));
const OPENNAMES=['Saturday open','Village postal match','Church hall open','Riverside open','Lantern open'];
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
  return {kind:'open',name:OPENNAMES[(i+C.season)%OPENNAMES.length],n:e.n,bouts:2,field:9,fee:[5,10,25,50][t],prize:[s,Math.round(s*.6),Math.round(s*.35)],press:tier().ev[6].press*.8,venue:e.venue,avg:e.avg-.05}}
 const F=FIX[x.k];return F&&{kind:'fix',k:x.k,name:F[0],icon:F[1],days:F[2],fee:0,prize:[],venue:tier().ev[3].venue}}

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
 if(k===37)return {text:`Head to head on steel after dark, with a crowd. A good night wins up to ${cash(SHOOTOFF())}. Entry is ${cash(Math.round(SHOOTOFF()/8))}.`,cost:Math.round(SHOOTOFF()/8),
  ways:[['Step up',end=>fixDrill('s',q=>{const win=q>=.45?Math.round(SHOOTOFF()*q/5)*5:0;C.money+=win;C.life.prize+=win;boost(['s'],q,.5);end(win?`You took home ${cash(win)}.`:'No prize tonight, but your nerve got a workout.')})]]};
 if(k===38)return {text:`Two days under canvas: a bit of every proficiency and your two weakest skills. It costs ${cash(CAMPW())}.`,cost:CAMPW(),
  ways:[['Go along',end=>{boost(ORDER,.8,.15);for(const s of Object.keys(SKILL).sort((a,b)=>C.skill[a]-C.skill[b]).slice(0,2))trainSkill(s,gainSkill(s,.8)*.18);end('A good weekend’s work.')}]]};
 if(k===39)return {text:'Sponsors walk the line to see who they want to back.',
  ways:[['Meet them',end=>{const n=findDeals(1);gainSoc('charm',1);end(n?'One of them made you an offer.':'Plenty of talk, no offer this time.')}]]};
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
