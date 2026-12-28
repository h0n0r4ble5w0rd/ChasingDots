// Everything around the matches: chemistry, teams, scouting, weekly events, standings and the stats page
const onTeam=()=>!!C&&!!C.team, chemX=()=>onTeam()?(C.chem-50)/50:0;
const effStat=(k,q=C)=>clamp((k in q.stats?q.stats[k]:k in q.adv?q.adv[k]:k in q.skill?q.skill[k]:q.soc[k])+(FX[k]?gearFx(k,q.gear):0),0,k in SOC?100:statCap(q));
const tire=n=>Math.round(n*gearFx('tired'));
const classOpen=id=>{const g=CLASSES[id].gate;return !g||C.stats[g[0]]>=g[1]};
const skiFloor=()=>{if(classOpen('bia'))C.adv.ski=Math.max(C.adv.ski,20)}; // anyone fit enough can already ski a bit
const gateText=g=>`${STAT[g[0]]} ${g[1]}`;
const weekFresh=()=>Math.round(8+gearFx('fresh')+(perk('fresh')?4:0)+(onTeam()&&C.chem>=75?3:0)+synFx('fresh')+3*tu('suite')+(C.rested===C.season?4:0));
const weekMoney=()=>tier().pay-coachPay()-(onTeam()?duesOf(teamOf()):0)+grant()+PSHOP[tu('pshop')]+sponsorPay();
const money=n=>(n<0?'−':'+')+cash(Math.abs(n));
const signed=v=>(v>0?'+':'')+v;
const note=t=>{C.news=[C.news,t].filter(Boolean).join(' ').replace(/(\b[A-Z])\.\.(?!\.)/g,'$1.')};
const keepScroll=f=>{const y=$('veil').scrollTop;f();$('veil').scrollTop=y};

/* ---------- Team chemistry, in one place so the game and the stats page agree ---------- */
const chemEffects=()=>{const x=chemX(),p=v=>Math.round(Math.abs(v)*100),c=C.chem;return [
 {on:1,t:!p(x*.2)?'At 50 it neither helps nor hurts your nerves and training. Above 50 helps, below hurts':x>0?`${p(x*.2)}% less pressure in every match, and drills teach ${p(x*.2)}% more`:`${p(x*.2)}% more pressure in every match, and drills teach ${p(x*.2)}% less`},
 {on:1,t:`Teammates shoot ${(c/100*.5).toFixed(2)} a shot better for it`},
 {on:c>=60,at:60,t:'A teammate calls the wind for you at 50 m and 300 m'},
 {on:c>=75,at:75,t:'One more sighter, and +3 freshness a week from shared lifts and meals'},
 {on:c>=90,at:90,t:'You start every match with 10 more arm strength'},
 {on:c<25,at:'under 25',t:'Teammates start looking at other clubs'}]};

/* ---------- Teams ---------- */
const teamOf=()=>clubOf(C.team),teamName=t=>t.name;
const rating=()=>mean(ORDER,k=>C.stats[k]);
// bigger clubs recruit from anywhere, so a teammate may have come a long way
function newMate(off,t=teamOf()){const taken=new Set([NAMES[C.rival],...allRivals().map(r=>NAMES[r.i]),...(C.squad||[]).map(m=>m.n)]),
 land=t.tier>1&&Math.random()<.3?anyOf(ALLLANDS().filter(x=>x!==t.land)):t.land;
 return {n:NAMES[pickShooters(land,1,taken,0)[0]],k:clamp(rating()+off+gauss()*3,30,98),...(land!==t.land&&{from:subName(land)})}}
// in a player club the squad is the two best of the others; stand-ins fill any gap
function newSquad(t){C.squad=[];
 if(t.id==='mp'){for(const q of C.mp.list.slice(0,2))C.squad.push({n:q.n,k:clamp(q.k,30,100),u:q.u});while(C.squad.length<2)C.squad.push({...newMate(-6,t),stand:true})}
 else for(let i=0;i<2;i++)C.squad.push(newMate(t.mates[i],t));
 return C.squad}
const dropTeamWeeks=()=>{C.cal=C.cal.filter(e=>!(e.k>20&&e.k<24&&!(e.d in C.done)))};
function bookTeamWeeks(){ // the championship is on the calendar as soon as you have a team
 if(!onTeam()||C.teamOut||C.off)return;
 for(let s=C.teamQ;s<3;s++){if(C.cal.some(e=>e.k===21+s))continue;
  const prev=C.cal.find(e=>e.k===20+s),from=Math.max(C.day+1,prev?prev.d+5:1),len=s===2?3:2;
  const booked=C.cal.filter(e=>!optional(e)),d=findSlot(booked,Math.max(from,TEAMDAY[s]),from,len)??Math.max(from,...booked.map(e=>e.d+5));
  C.cal=[...makeRoom(C.cal,d,len),{d,k:21+s}].sort(byDay)}}
function joinTeam(t){ // you can't carry a championship run from one club to another
 if(C.champs.length){C.teamOut=true;dropTeamWeeks()}
 C.team=t.id;C.club=t.name.slice(0,40);C.squad=[];newSquad(t);C.chem=40;bookTeamWeeks();saveC()}
function ensureClub(){if(!C||C.kid!=null||C.off&&!C.team)return;if(!C.team&&C.tier>0)C.team='home';if(!C.team)return;
 if(!C.club)C.club=teamName(teamOf()).slice(0,40);if(!C.squad||!C.squad.length)newSquad(teamOf());bookTeamWeeks()}
// a club a long way off wants to see a bit more before it takes you
const needOf=t=>t.need+(clubAway(t)?10:0),tierOf=t=>Math.max(t.tier,clubAway(t)?2:1);
const canJoin=t=>C.tier>=tierOf(t)&&rating()>=needOf(t);
const duesText=t=>t.dues>0?`Dues ${cash(duesOf(t))} a week`:t.dues<0?`Pays you ${cash(-t.dues)} a week`:'No dues';
const switchWarn=()=>`${onTeam()?`Chemistry goes from ${C.chem} back to 40, and you get new teammates.`:'You get teammates, and chemistry starts at 40.'}${C.champs.length?' Your new club can’t enter you in this season’s championship.':''}`;
let teamTab=0,teamLand=null;
const squadText=()=>C.squad.map(m=>`${esc(m.n)} ${Math.round(m.k)}${m.from?`, from ${m.from}`:m.stand?', stand-in':''}`).join('. ');
function clubCard(t){const mine=t.id===C.team,locked=!mine&&!canJoin(t),avg=rating(),why=C.tier<tierOf(t)?`Opens as a ${TIERS[tierOf(t)].name.toLowerCase()}`:avg<needOf(t)?`Needs an average of ${needOf(t)}`:'Will take you';
 return `<article class="card${mine?' mine':''}${locked?' locked':''}">${crest(t.col)}<div class="who"><h3>${esc(t.name)}</h3><span>${duesText(t)}${travelDues(t)?', travel included':''}</span></div><p class="perk">${t.note}</p>${mine?`<p class="nums">${squadText()}</p>`:`<p class="nums">Teammates about ${Math.round(clamp(avg+mean(t.mates,x=>x),30,98))}</p>`}<footer><span>${mine?'Your team':why}</span>${mine?'':`<button class="${locked?'alt':'go'}" data-j="${t.id}"${locked?' disabled':''} aria-label="Join ${esc(t.name)}">Join</button>`}</footer></article>`}
function teamsDlg(tab=teamTab){
 teamTab=tab;ensureClub();const head=`<h2 id="dt">Teams</h2><p class="purse">You have <b>${cash(C.money)}</b></p>${tabsHTML(['Clubs','Upgrades','Player clubs'],tab)}`,done=()=>{$('no').dataset.esc=1;secBar('teams');on('no',hub);bindTabs(teamsDlg)};
 if(tab===1){openDlg(`${head}${upgradesHTML()}${acts([['no','Back to the season']])}`,'no',true);done();bindUpgrades(teamsDlg);return}
 if(tab===2){openDlg(`${head}<div id="mpclubs">${mpHTML()}</div>${acts([['no','Back to the season']])}`,'no',true);done();mpBind();mpRefresh();return}
 const land=teamLand&&LANDS[teamLand]?teamLand:homeLand(),mine=onTeam()?teamOf():null,L=clubsIn(land);
 if(mine&&!L.some(t=>t.id===mine.id))L.unshift(mine);
 openDlg(`${head}<p>${onTeam()?`You shoot for ${esc(C.club)}. Your results count for the club in every competition, and the championship is on your calendar.`:'You shoot alone for now. Teams open once you move up to club shooter, or sooner if a scout likes what they see.'}</p>${onTeam()?`<h3>Chemistry is ${C.chem}</h3><ul class="fxlist">${chemEffects().map(e=>`<li class="${e.on?'':'off'}">${e.t}${e.on?'':` <b>at ${e.at}</b>`}</li>`).join('')}</ul>`:''}
 <label class="pick">Show the clubs of <select id="tland">${REGIONS.map(q=>`<optgroup label="${q.name}">${q.subs.map(s=>`<option value="${landOf(s)}"${landOf(s)===land?' selected':''}>${s.name}${landOf(s)===homeLand()?' (home)':''}</option>`).join('')}</optgroup>`).join('')}</select></label>
 ${land===homeLand()?'':`<p>Clubs a long way off take squad shooters and better, ask a little more, and add travel to the dues until you’re well past what they ask.</p>`}
 <div class="cards">${L.map(clubCard).join('')}</div>${acts([['no','Back to the season']])}`,'no',true);done();
 $('tland').onchange=e=>{audio();teamLand=e.target.value;keepScroll(teamsDlg);$('tland').focus({preventScroll:true})};
 $('dlg').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{audio();const t=clubOf(b.dataset.j);if(!canJoin(t))return;
  openDlg(`<h2 id="dt">Join ${esc(t.name)}?</h2><p>${switchWarn()} ${t.dues>0?`Dues are ${cash(t.dues)} a week.`:''}</p>${acts([['yes','Join the team'],['no','Not now']])}`,'no');$('no').dataset.esc=1;on('no',teamsDlg);on('yes',()=>{C.paid='';joinTeam(t);playSound('bolt');teamsDlg()})})}

/* ---------- Scouts ---------- */
function makeOffer(){ // a team a step up from where you are, even if you're a little short of what they ask
 const now=onTeam()?teamOf().rank:-1,up=L=>L.filter(t=>t.id!==C.team&&t.slot>0&&t.rank>now&&rating()>=t.need-15&&C.tier>=t.tier-1);
 // from squad level on, clubs from the other side of the world come looking too, and they cover your travel
 let list=up(clubsIn(homeLand())),far=false;
 if(C.tier>=2&&(!list.length||Math.random()<.35)){const F=up(clubsIn(anyOf(ALLLANDS().filter(x=>x!==homeLand()))));if(F.length){list=F;far=true}}
 if(!list.length)return false;
 const low=list.filter(t=>t.rank<3),t=low.length?anyOf(low):list[0];
 C.offer={id:t.id,bonus:Math.round([80,200,450,900][C.tier]*(far?1.5:1)),left:3};return true}
function scoutNotice(place){if(!C.offer&&Math.random()<[.55,.4,.3][place-1]&&makeOffer())note(`A scout from ${clubOf(C.offer.id).name} was watching.`)}
const offerHTML=()=>{if(!C.offer)return'';const t=clubOf(C.offer.id);return `<div class="offer">${crest(t.col)}<div><b>${esc(t.name)} want you</b><span>${clubAway(t)?`From ${subName(t.land)}, travel paid. `:''}${cash(C.offer.bonus)} to sign. ${duesText({...t,dues:t.dues-travelDues(t)})}. Open for ${plural(C.offer.left,'more week')}.</span></div><button class="go" id="osign">Sign</button><button class="alt" id="ono">Turn down</button></div>`};
function bindOffer(){
 on('ono',()=>{C.offer=null;saveC();hub()});
 on('osign',()=>{const t=clubOf(C.offer.id);openDlg(`<h2 id="dt">Sign for ${esc(t.name)}?</h2><p>${t.note}. ${switchWarn()}</p>${acts([['yes',`Sign and take ${cash(C.offer.bonus)}`],['no','Not yet']])}`,'no');$('no').dataset.esc=1;on('no',hub);on('yes',()=>{C.money+=C.offer.bonus;C.offer=null;C.paid=t.id;joinTeam(t);playSound('cheer');hub()})})}

/* ---------- Things that happen during the week ---------- */
const bump=(k,n)=>{C.stats[k]=clamp(C.stats[k]+n*(1-C.stats[k]/(statCap()+15)),1,statCap())},tired=n=>{C.fresh=clamp(C.fresh-n,0,100)},bond=n=>{C.chem=clamp(C.chem+Math.round(n>0?n*teamOf().rate*charmX()*chemUp():n/charmX()),0,100)};
const EVENTS=[ // w: how often, when: whether it can happen, make: the story and your choices
 {id:'click',w:9,make(){const k=anyOf(ORDER);return ['Something clicks',`In an ordinary dry-fire session your ${STAT[k].toLowerCase()} suddenly makes sense.`,[['Nice',()=>{bump(k,3);return `${STAT[k]} went up.`}]]]}},
 {id:'late',w:8,make(){return ['A long week',anyOf(['The neighbours had a party three nights running.','Your train home broke down twice.','You helped a friend move flat, up four flights.','You couldn’t stop replaying your last bad shot at 2 a.m.']),[['Push through',()=>{tired(Math.round(14*gearFx('tired')));return 'You lost freshness.'}]]]}},
 {id:'cold',w:3,make(){return ['You’ve caught a cold','Your nose runs and your hold wobbles.',[['Stay in bed',()=>{tired(18);return 'A few days in bed.'}],['Train through it',()=>{tired(32);bump('s',1.5);return 'You trained through it, and it took a lot out of you.'}]]]}},
 {id:'sponsor',w:()=>7*(.4+soc('charm')/60),when:()=>C.deals.length<3&&C.sponsors.length<sponsorSlots(),make(){const d=makeDeal();if(!d)return null;return [`${d.n} get in touch`,`They’re offering ${dealTerms(d)}. You’ll find it under People, then Sponsors.`,[['Good to know',()=>'']]]}},
 {id:'scout',w:5,when:()=>!C.offer&&rating()>=40,make(){if(!makeOffer())return null;const t=clubOf(C.offer.id);return [`${t.name} get in touch`,'Their coach has heard about you and wants to talk. You’ll find the offer on your home screen.',[['Good to know',()=>'']]]}},
 {id:'ask',w:9,when:()=>onTeam(),make(){const m=anyOf(C.squad);return [`${m.n} asks for advice`,'Their groups have fallen apart and there’s a match coming.',[['Stay late and help',()=>{tired(8);bond(8);bump('s',1.2);m.k=clamp(m.k+2,30,98);return `You helped ${m.n} and the squad noticed.`}],['Say you’re busy',()=>{bond(-7);return `${m.n} took it badly.`}]]]}},
 {id:'give',w:9,when:()=>onTeam()&&C.chem>=40,make(){const m=anyOf(C.squad),k=anyOf(ORDER),n=1.5+C.chem/40;return [`${m.n} has a tip for you`,`They’ve watched you shoot and think they see something in your ${STAT[k].toLowerCase()}.`,[['Try it',()=>{bump(k,n);return `${m.n}’s tip helped your ${STAT[k].toLowerCase()}.`}],['Stick to your own way',()=>{bond(-3);return ''}]]]}},
 {id:'dinner',w:5,when:()=>onTeam(),make(){const cost=[15,30,60,100][C.tier];return ['Team dinner','Someone books a long table for Friday night.',[[`Go along, ${cash(cost)}`,()=>{if(C.money<cost){bond(-2);return 'You couldn’t cover your share.'}C.money-=cost;bond(9);tired(3);return 'A good night. The squad is tighter for it.'}],['Stay home',()=>{bond(-4);C.fresh=clamp(C.fresh+6,0,100);return 'You had an early night while the others went out.'}]]]}},
 {id:'row',w:10,when:()=>onTeam()&&C.team!=='mp'&&C.chem<55,make(){const [a,b]=C.squad;return ['A row in the squad',`${a.n} and ${b.n} are arguing about who let the team down last time.`,[['Step in and settle it',()=>{tired(9);bond(10);bump('s',1);return 'You calmed things down.'}],['Keep out of it',()=>{bond(-9);return 'The argument festered.'}]]]}},
 {id:'poach',w:5,when:()=>onTeam()&&C.team!=='mp',make(){const i=Math.random()<.5?0:1,m=C.squad[i];if(C.chem>=70-(soc('charm')-40)/4)return [`${m.n} turns down another club`,'A scout made them a good offer. They say they like it here too much.',[['Glad to hear it',()=>{bond(3);return ''}]]];
   const next=newMate(teamOf().mates[i]);return [`${m.n} is leaving`,`A bigger club scouted them after a run of good scores. ${next.n} takes the spot, and has to settle in.`,[['Wish them luck',()=>{C.squad[i]=next;C.chem=clamp(C.chem-12,0,100);return `${m.n} left, and your new teammate is ${next.n}`}]]]}},
 {id:'knock',w:5,when:()=>!perk('zero')&&!isBia(),make(){const cost=[25,50,100,180][C.tier];return ['Your rifle took a knock','The case slid off a bench. The sights may have shifted.',[[`Have it checked, ${cash(cost)}`,()=>{if(C.money<cost){C.bump=1;return 'You couldn’t pay for the check. Watch your sighters.'}C.money-=cost;return 'Checked and true.'}],['Chance it',()=>{C.bump=1;return 'Your next match starts with the sights a little off.'}]]]}},
 {id:'kid',w:5,make(){const cash_=[30,45,60,80][C.tier];return ['A junior wants a lesson','A kid from the club has been watching you, and their parents offer to pay.',[[`Teach them, +${cash(cash_)}`,()=>{C.money+=cash_;tired(9);bump('s',1.8);gainSoc('charm',2);return 'Explaining it steadied your own nerves.'}],['Not this week',()=>'']]]}},
 {id:'press',w:4,when:()=>C.medals.some(Boolean)&&!C.hype,make(){return ['You’re in the local paper','They ran a photo. More people will be watching your next match.',[['Frame it',()=>{C.hype=1;gainSoc('charm',2.5);if(onTeam())bond(2);return 'Expect extra pressure at your next match.'}]]]}},
 {id:'pellets',w:3,when:()=>C.gear.pellets<5,make(){return ['A dealer has a free sample','The pellet rep at the range lets you keep a better lot than you’d buy.',[['Thank you',()=>{C.gear.pellets++;return `You now shoot ${levelName(KIT.find(q=>q.id==='pellets'),C.gear.pellets).toLowerCase()}.`}]]]}},
 {id:'snow',w:6,when:()=>classOpen('bia'),make(){return ['Fresh tracks','Snow overnight, and the trails are fast.',[['Ski until dark',()=>{C.adv.ski=clamp(C.adv.ski+4*(1-C.adv.ski/(statCap()+10)),0,statCap());tired(12);return 'Your skiing came on.'}],['Save your legs',()=>'']]]}},
 {id:'overtime',w:6,make(){const pay=WAGE();return ['Your boss needs cover','Two late shifts, paid well.',[[`Take them, +${cash(pay)}`,()=>{C.money+=pay;tired(12);return 'The extra shifts paid off and wore you out.'}],['Say no',()=>'']]]}},
 {id:'fresh',w:6,make(){return ['A quiet weekend','Sun, no alarm, nothing to do.',[['Enjoy it',()=>{C.fresh=clamp(C.fresh+18,0,100);return 'You feel rested.'}]]]}}];
function rollEvent(then){
 if(C.season===1&&C.week<2||Math.random()>.45){then();return}
 const L=EVENTS.filter(e=>e.id!==C.lastEvent&&(!e.when||e.when()));const W=e=>typeof e.w==='function'?e.w():e.w;let r=Math.random()*L.reduce((a,e)=>a+W(e),0);const e=L.find(e=>(r-=W(e))<0)||L[0],story=e.make();
 if(!story){then();return}const [title,text,choices]=story;C.lastEvent=e.id;
 if(PILOT){const t=choices[0][1]();if(t)note(t);PILOT.notes.push(`${esc(title)}: ${esc(t||choices[0][0])}`);then();return}
 openDlg(`<h2 id="dt">${esc(title)}</h2><p>${esc(text)}</p><div class="acts">${choices.map((c,i)=>`<button class="${i?'alt':'go'}" id="${i?'alt'+i:'go'}">${c[0]}</button>`).join('')}</div>`,'go');
 choices.forEach((c,i)=>on(i?'alt'+i:'go',()=>{const was=snap(),t=c[1]();if(t)note(t);reportDlg(esc(title),t&&esc(t),was,then)}))}

/* ---------- Weeks you sit out ---------- */
function missedEvent(ev){
 M=setup(ev);let text='';const worst=isBia()?v=>v*1.08:v=>v*.93;
 if(ev.kind==='league')text=`The ${defOf(ev.lg).name} shot a round without you. `+scoreRound(ev,null,M.field.map(o=>isBia()?-o.v:o.v));
 if(ev.kind==='tour'){order(M.field.map(o=>({n:o.n,v:o.v}))).slice(0,8).forEach((q,j)=>{const k=NAMES.indexOf(q.n);C.tour[k]=(C.tour[k]||0)+PTS[j]});text=`The ${ev.name} went ahead without you.`}
 if(onTeam()){const L=order([...M.clubs.map(c=>({n:c.n,v:c.v})),{n:C.club,v:r1(sum(M.mates.map(m=>m.v))+worst(mean(M.mates,m=>m.v))),me:1}]),tp=L.findIndex(q=>q.me)+1;
  L.slice(0,8).forEach((q,j)=>C.cpts[q.n]=(C.cpts[q.n]||0)+Math.round(PTS[j]*(ev.kind==='team'?2:ev.kind==='league'?.5:1)));
  C.chem=clamp(C.chem-(ev.kind==='team'?9:2),0,100);
  if(ev.kind==='team'){C.champs=[...C.champs.filter(c=>c.t!==ev.stage),{t:ev.stage,c:C.cls,L:L.map(q=>[q.n,q.v,q.me?1:0])}];const r=TEAMROUNDS[ev.stage];
   if(tp<=r.need&&ev.stage<2)C.teamQ=ev.stage+1;else{C.teamOut=true;dropTeamWeeks()}
   text=`${C.club} shot the ${ev.name.toLowerCase()} with a reserve in your place and came ${ordinal(tp)}.`}}
 M=null;return text}

/* ---------- Standings ---------- */
const tourTable=()=>Object.entries(C.tour).map(([k,v])=>({n:k==='me'?C.name:NAMES[k],v,me:k==='me'})).sort((a,b)=>b.v-a.v||(a.me?-1:b.me?1:0));
const clubTable=()=>Object.entries(C.cpts).map(([n,v])=>({n,v,me:n===C.club})).sort((a,b)=>b.v-a.v||(a.me?-1:b.me?1:0));
const posOf=L=>L.findIndex(q=>q.me)+1;
const pointsList=L=>`<ul class="log table">${L.map((q,i)=>`<li${q.me?' class="me"':''}><b>${i+1}. ${esc(q.n)}</b><span>${plural(q.v,'point')}</span></li>`).join('')}</ul>`;
const tabsHTML=(L,now)=>`<div class="tabs" role="tablist">${L.map((t,i)=>`<button role="tab" data-tab="${i}" aria-selected="${i===now}">${t}</button>`).join('')}</div>`;
const bindTabs=f=>$('dlg').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{audio();keepScroll(()=>f(+b.dataset.tab))});
let standTab=0;
function standDlg(tab=standTab){
 standTab=tab;let body='';
 if(tab===0){const L=tourTable();body=`<h3>Season tour</h3><p>The main league: every open match on your calendar pays points to its first eight (${PTS.join(', ')}). Championship rounds and private leagues score separately. The top three share a bonus when the season ends.</p>${L.length?pointsList(L.slice(0,12))+(posOf(L)>12?`<p>You’re ${ordinal(posOf(L))}.</p>`:''):'<p>No points yet. They start with the first match of the season.</p>'}${L.length&&!posOf(L)?'<p>You have no points yet.</p>':''}`}
 if(tab===1){const L=clubTable();body=`<h3>Club league</h3><p>${onTeam()?'Three shooters a club, in every competition. Tour matches count in full, championship rounds count double and private league rounds count half.':'Join a team and your results start counting for a club.'}</p>${L.length?pointsList(L):onTeam()?'<p>No club points yet.</p>':''}`}
 if(tab===2){body=`<h3>Team championship</h3><p>${!onTeam()?'The championship is for club teams.':C.teamOut?'Your club is out of this season’s championship.':C.teamQ>=3?'Your club has finished this season’s championship.':`Next for ${esc(C.club)}: the ${TEAMROUNDS[C.teamQ].name.toLowerCase()}${C.cal.some(e=>e.k===21+C.teamQ)?`, day ${C.cal.find(e=>e.k===21+C.teamQ).d}`:''}. ${TEAMROUNDS[C.teamQ].goal}`}</p><p>Titles: ${C.teamTitles.postal} postal, ${C.teamTitles.regional} regional, ${C.teamTitles.national} national.</p>${C.champs.slice().sort((a,b)=>b.t-a.t).map(r=>`<h3>${TEAMROUNDS[r.t].name}</h3><ul class="log table">${r.L.map((q,i)=>`<li${q[2]?' class="me"':''}><b>${i+1}. ${esc(q[0])}</b><span>${r.c==='bia'?raceTime(q[1]):q[1].toFixed(1)}</span></li>`).join('')}</ul>`).join('')}`}
 if(tab===3)body=privateHTML();
 if(tab===4){const L=C.log.slice().reverse();body=`<h3>Your results</h3><p>${C.medals[0]} gold, ${C.medals[1]} silver, ${C.medals[2]} bronze. Best single shot ${C.high.toFixed(1)}.</p>${C.hist.length?`<h3>Past seasons</h3><ul class="log">${C.hist.slice().reverse().map(h=>`<li><b>Season ${h.s}</b><span>${[h.tour&&`tour ${ordinal(h.tour)}`,h.club&&`club ${ordinal(h.club)}`].filter(Boolean).join(', ')||'no points'}</span></li>`).join('')}</ul>`:''}${L.length?`<div class="scroll"><table class="sheet"><thead><tr><th>Season</th><th>Competition</th><th>Class</th><th>You</th><th>Score</th><th>Team</th></tr></thead><tbody>${L.map(q=>`<tr><td>${q.s}</td><td>${esc(q.e)}</td><td>${CLASSES[q.cls].short}</td><td>${q.p?ordinal(q.p):'–'}</td><td>${q.cls==='bia'?raceTime(q.a)+' a loop':q.a.toFixed(2)}${q.auto?', auto':''}</td><td>${q.tp?ordinal(q.tp):''}</td></tr>`).join('')}</tbody></table></div>`:'<p>Nothing shot yet.</p>'}`}
 openDlg(`<h2 id="dt">Standings</h2>${tabsHTML(['Season tour','Club league','Championship','Private leagues','Results'],tab)}${body}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('stand');
 on('no',hub);bindTabs(standDlg);$('dlg').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{audio();join(LEAGUES[b.dataset.l]);playSound('bolt');keepScroll(()=>standDlg(3))})}

/* ---------- Classes ---------- */
const choices=()=>Object.keys(CLASSES).filter(id=>classOpen(id)).length+heat();
function classDlg(pick){ // the discipline is chosen once, as a season starts
 const cards=Object.entries(CLASSES).map(([id,c])=>{const mine=!pick&&id===C.cls,open=classOpen(id),r=rankOf(id),next=MASTERY[r],crown=C.crowns[id];
  const btn=h=>`<button class="${h?'alt':'go'}" data-c="${id}" data-h="${h}" aria-label="Shoot ${c.name}${h?`${VERSION[h]},`:''} this season">${['Choose','Hardened','Extreme'][h]}</button>`;
  return `<article class="card${mine?' mine':''}${open?'':' locked'}">${ic(c.icon)}<div class="who"><h3>${c.name}</h3><span>${c.adv?`Builds ${ADV[c.adv]} ${Math.round(effStat(c.adv))}`:'The core event'}</span></div><p class="perk">${c.about}</p>${trackHTML(id)}<p class="nums">${crown?`<b>Hardened:</b> ${HARD[id]}`:'A world title opens a hardened version.'}</p>${crown?`<p class="nums">${exOpen(id)?`<b>Extreme:</b> ${EXTREME[id]}`:`${EXWINS} hardened match wins open an extreme version (${C.hwins[id]} so far).`}</p>`:''}<footer><span>${mine?`This season${VERSION[hardLv()]}`:!open?`Opens at ${gateText(c.gate)} (you have ${Math.floor(C.stats[c.gate[0]])})`:pick?'':'From next season'}</span>${pick&&open?`<span style="display:flex;flex-wrap:wrap;justify-content:flex-end;margin-left:auto;gap:6px">${btn(0)}${crown?btn(1):''}${crown&&exOpen(id)?btn(2):''}</span>`:''}</footer></article>`}).join('');
 openDlg(`<h2 id="dt">${pick?`Choose for season ${C.season}`:'Your class'}</h2><p>You shoot one class in every competition, from the season tour to the championship. ${pick?'Choose carefully: it stays until the season ends.':'You choose again when next season starts.'}</p><p>Your stats can reach ${statCap()}.${heat()?` You have unlocked ${plural(heat(),'hardened version')}, so every class is tougher. Shooting a hardened one adds more sway, pressure and a shorter clock. Extreme goes further on all of it.`:''}</p><div class="cards">${cards}</div><div class="acts"><button class="alt" id="no">${pick?'Main menu':'Back to the season'}</button></div>`,'no',true);if(!pick)$('no').dataset.esc=1;
 if(!pick)secBar('class');on('no',pick?title:hub);$('dlg').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{audio();C.cls=b.dataset.c;C.hard=b.dataset.h!=='0';C.extreme=b.dataset.h==='2';C.picked=C.season;skiFloor();playSound('bolt');saveC();hub()})}
const masteryHTML=()=>`<h3>Mastery</h3><p>Each discipline has three tracks of five stars. Match wins (at ${MASTERY.join(', ')}) lift your stat limit by 10 each and make opponents better. Your best match and your form, the average of your last ten, lift it by 2 each. The limit is now ${statCap()}. A world title opens a discipline’s hardened version.</p><div class="cards">${Object.entries(CLASSES).map(([id,c])=>`<article class="card">${ic(c.icon)}<div class="who"><h3>${c.name}</h3><span>${C.crowns[id]?'Hardened is open':'Hardened needs a world title'}</span></div>${trackHTML(id)}</article>`).join('')}</div>`;

/* ---------- The stats page ---------- */
let statTab=0;
const pctOf=(k)=>{const v=gearFx(k);return v===1||v===0?'':`Gear ${fxText(k,v)}`};
const statSrc=k=>{const g=k in FX?gearFx(k):0,raw=k in C.stats?C.stats[k]:C.adv[k];return `${STAT[k]||ADV[k]} ${Math.round(effStat(k))}${g?` (${Math.round(raw)} trained, ${signed(g)} gear)`:''}`};
const giftsHTML=()=>{const got=earned();return `<h3>Milestone gear, ${got.length} of ${Object.keys(GIFTS).length*MILES.length}</h3><p>Not for sale. Each discipline hands out five pieces, and every one you earn helps in all of them.</p><div class="cards">${Object.entries(CLASSES).map(([id,c])=>`<article class="card">${ic(c.icon)}<div class="who"><h3>${c.name}</h3><span>${got.filter(g=>g.id===id).length} of ${MILES.length}</span></div><ul class="gifts">${MILES.map((m,i)=>{const has=got.some(g=>g.id===id&&g.i===i),[name,fx]=GIFTS[id][i];return `<li class="${has?'on':''}"><i style="--g:${GCOLOR[id]}"></i><span><b>${name}</b> ${giftText(fx)}<em>${has?'Earned':m[1]}</em></span></li>`}).join('')}</ul></article>`).join('')}</div>`};
const limitText=(g,k)=>`${Math.round(gained(g,k))} of ${roomFor(g)}`;
const sheet=(head,rows)=>`<div class="scroll"><table class="sheet"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const why=L=>`<ul class="why">${L.filter(Boolean).map(t=>`<li>${t}</li>`).join('')}</ul>`;
function lineRows(){
 const F=classFeel(),mm=v=>(v*10).toFixed(1)+' mm',x=chemX(),hold=isOut()?`${statSrc('hold')} at long range`:'';
 const rows=[
  ['Steady breath',F.window.toFixed(1)+' s',why([statSrc('b'),pctOf('window'),hold])],
  ['Sway while holding',mm(F.held),why([statSrc('c'),pctOf('sway'),hold])],
  ['Sway while breathing',mm(F.wobble),why([statSrc('c'),pctOf('sway'),hold])],
  ['Flinch at the break',mm(F.flinch),why([statSrc('c'),pctOf('flinch')])],
  ['Rifle and pellet spread',mm(F.spread),why([`${levelName(KIT[0],C.gear.rifle)}`,levelName(KIT.find(q=>q.id==='pellets'),C.gear.pellets),pctOf('spread')])],
  ['Pressure you feel',Math.round(F.nerve*100)+'%',why([statSrc('s'),pctOf('nerve'),perk('calm')&&'Coaching 22% less',onTeam()&&Math.round(x*20)!==0&&`Chemistry ${C.chem}: ${Math.abs(Math.round(x*20))}% ${x>=0?'less':'more'}`])],
  ['Settling the sights',F.settle.toFixed(2)+' s',why([statSrc('e'),pctOf('settle')])],
  ['Arms last',Math.round(100/F.drain)+' s',why([statSrc('e'),pctOf('drain')])],
  ['Arms come back',Math.round(F.recover*10)/10+' a second',why([statSrc('e'),pctOf('recover')])],
  ['Heart calms at rest',F.calm.toFixed(1)+' s',why([pctOf('calm')])]];
 rows.push(['Sight help',['None','Which way','Exact clicks'][advNow()],why([`Intel ${Math.floor(soc('intel'))}`,gearFx('advice')>0&&'Sighting device',perk('call')&&'Coaching'])],['Sight-in',autoOn()?'Automatic':'By hand',why([autoOpen()?'Set under Setup':'Locked, see Setup'])]);
 if(isOut())rows.push(['Wind drift',Math.round(F.wind*100)+'%',why([pctOf('wind'),C.chem>=60&&onTeam()&&!C.hard&&'A teammate calls it'])]);
 if(C.cls==='p3')rows.push(['Stance sway','Prone 50%, kneeling 85%, standing '+Math.round(p3Sway(2)*100)+'%',why([statSrc('position')])]);
 if(isBia())rows.push(['One ski loop',raceTime(loopTime(effStat('ski'))),why([statSrc('ski'),C.fresh<50&&'Slower while you’re tired'])],['Standing sway',Math.round(p3Sway(2)*100)+'%',why([statSrc('position')])]);
 return rows}
function statsDlg(tab=statTab){
 statTab=tab;let body='';const staff=staffOf(),x=chemX(),h=homeSub();
 if(tab===0){const avg=Object.entries(CLASSES).map(([id,c])=>{const L=C.log.filter(q=>q.cls===id);return L.length?[c.name,L.length,id==='bia'?raceTime(mean(L.slice(-5),q=>q.a))+' a loop':mean(L.slice(-5),q=>q.a).toFixed(2),id==='bia'?raceTime(Math.min(...L.map(q=>q.a))):Math.max(...L.map(q=>q.a)).toFixed(2)]:null}).filter(Boolean);
  body=`<h3>What you feel on the line in ${cls().name}</h3><p>These are the numbers the match actually uses, and what goes into each. At difficulty ×${diffX()}, ${Math.round(worth()*100)}% of your stats counts. Sizes are at the target on the 10 m scale.</p>${sheet(['','Now','Shaped by'],lineRows())}${avg.length?`<h3>Your form</h3>${sheet(['Class','Matches','Last five','Best'],avg)}`:''}`}
 if(tab===1){const g=gearFx('train');
  body=`<h3>This season’s limit</h3><p>Each number can climb only so far in one season: ${roomFor('stats')} for a proficiency, ${roomFor('skill')} for a skill, ${roomFor('adv')} for hold, position and skiing, ${roomFor('soc')} for Intel and Charm. It starts fresh next season.</p><h3>Proficiencies</h3>${sheet(['','Trained','Gear','Counts on the line','Gained this season','Best from a steady drill'],[...ORDER.map(k=>[STAT[k],Math.round(C.stats[k]),gearFx(k)?signed(gearFx(k)):'',Math.round(lineStat(k)),limitText('stats',k),'+'+(gainOf(k,1)*2/7).toFixed(1)]),...Object.keys(ADV).map(k=>[ADV[k],Math.round(C.adv[k]),k==='ski'&&gearFx(k)?signed(gearFx(k)):'',Math.round(lineStat(k)),limitText('adv',k),'+'+(gainAdv(k,1)*3/7).toFixed(1)])])}${masteryHTML()}<h3>Why drills teach what they do</h3>${why([`${tier().name} standard ×${tier().coach}`,...staff.map(q=>`${q.name}: ${STAT[q.spec].toLowerCase()} ×${q.best}, the rest ×${q.all}`),...synergies().filter(o=>o.p[3].train).map(o=>`${o.p[2]} +${Math.round(o.p[3].train*o.str)}%`),tu('lab')&&`Performance lab +${6*tu('lab')}%`,staff.length>1&&'Best bonus counts in full, the others by a quarter',staff.length?`Bond +${C.staff.length?12:C.bond}%`:'No coach',g&&`Practice gear +${g}%`,h&&h.lv!==3&&`${h.name} ${signed((h.lv-3)*5)}%`,onTeam()&&Math.round(x*20)!==0&&`Chemistry ${signed(Math.round(x*20))}%`,C.fresh<30?'Too tired: a little over half':'Fresh enough to learn'])}<h3>Every seven days</h3>${sheet(['','Amount'],[['Freshness back','+'+weekFresh()],['A match costs',tire(isBia()?28:22)+' freshness'],['Money',money(weekMoney())],...C.sponsors.map(s=>[`${s.n} sponsorship`,`${cash(s.pay)}, ${plural(s.left,'week')} left`])])}`}
 if(tab===2)body=onTeam()?`<h3>${esc(C.club)}, chemistry ${C.chem}</h3><ul class="fxlist">${chemEffects().map(e=>`<li class="${e.on?'':'off'}">${e.t}${e.on?'':` <b>at ${e.at}</b>`}</li>`).join('')}</ul><h3>Squad</h3>${sheet(['Shooter','Level','Shoots about'],[[esc(C.name),Math.round(rating()),C.log.length?'your own shots':'–'],...C.squad.map(m=>[esc(m.n),Math.round(m.k),clamp(tmAvg(m.k)+(isBia()?0:cls().shift),6,10.6).toFixed(2)+(isBia()?'':' a shot')])])}<h3>What moves chemistry</h3>${why(['Squad sessions build it fastest','Winning or placing with the club builds it, more in championship rounds','Shooting well below your teammates, skipping events or quitting costs it','It slips by 1 every seven days if nothing tops it up','Things that happen between matches can swing it either way'])}`:'<p>You don’t have a team yet. Chemistry, club results and the championship start when you join one.</p>';
 if(tab===3){const L=Object.keys(FX).filter(k=>FX[k][0]!=='set').map(k=>fxText(k,gearFx(k))).filter(Boolean),owned=KIT.reduce((a,q)=>a+C.gear[q.id],0),all=KIT.reduce((a,q)=>a+q.ups.length,0);
  body=`<h3>Everything your gear adds up to</h3><p>You own ${owned} of ${all} upgrades.</p>${L.length?why(L):'<p>Nothing yet. The shop is where this fills in.</p>'}${giftsHTML()}`}
 if(tab===4){const T=C.teamTitles,d=diffX(),p=payX();
  body=`<h3>How hard rivals push</h3><fieldset aria-label="How hard rivals push">${PACE.map((p,i)=>`<button type="button" class="word" data-pace="${i}" aria-pressed="${C.pace===i}">${p.name}</button>`).join('')}</fieldset><p>${PACE[C.pace].about}.${paceEdge(tier().ev[6].avg)>.005?` At your tier the field is shooting about ${paceEdge(tier().ev[6].avg).toFixed(2)} a shot above its usual level.`:''}</p><h3>Difficulty ×${d}</h3><p>The higher this is, the better the field shoots, the less your stats count (${Math.round(worth()*100)}% right now) and the more a heartbeat or a badly timed breath costs you.</p><p>Prize money is multiplied by ${p}. Above ×1, every entry costs more, including the ones that were free.</p>${why([C.pace>1&&`${PACE[C.pace].name} rivals +${[0,0,.2,.4][C.pace]}`,C.scene&&`${CIRCUIT[C.scene].name} +${(.2*C.scene).toFixed(2)}`,heat()&&`Hardened unlocks +${(heat()*.25).toFixed(2)}`,mastery()&&`Mastery levels +${(mastery()*.02).toFixed(2)}`,C.tier&&`${tier().name} +${(C.tier*.2).toFixed(2)}`,C.hard&&`${C.extreme?'Extreme':'Hardened'} season +${[0,.35,1][hardLv()].toFixed(2)}`,d===1&&'Standard'])}<h3>Career</h3>${sheet(['','Total'],[['Seasons',C.season],['Matches shot',C.life.matches],['Match wins',Object.values(C.wins).reduce((a,b)=>a+b,0)],['Medals',`${C.medals[0]} gold, ${C.medals[1]} silver, ${C.medals[2]} bronze`],['World titles',C.champ],['Season tour titles',C.tourTitles],['Club league titles',C.clubTitles],['Private league titles',C.titles],['Team titles',`${T.postal} postal, ${T.regional} regional, ${T.national} national`],['Best single shot',C.high.toFixed(1)],['Prize money won',cash(C.life.prize)],['Buy-ins paid',cash(C.life.fees)]])}<h3>By discipline</h3>${sheet(['Discipline','Wins','Mastery','Best match average'],Object.entries(CLASSES).map(([id,c])=>{const b=C.life.best[id];return [c.name,C.wins[id],`${rankOf(id)} of ${MASTERY.length}`,b?id==='bia'?raceTime(b)+' a loop':b.toFixed(2):'–']}))}<p>Prize money and buy-ins are counted from this update on. Earlier matches and bests come from your last 60 results.</p>`}
 if(tab===5){const i=Math.floor(soc('intel')),c=Math.floor(soc('charm'));
  body=`${socBars()}<h3>Intel ${i}</h3>${why([`Optic choice at ${OPTIC_AT}`,'Fine tuning from 20',`Sight advice at 40 and 70`,`Extra sighter at 55`,`Auto sight-in needs 70`,`Sabotage attempts ${Math.round(Math.min(.6,i*.006)*100)}% rarer`,`Catch a saboteur ${Math.round(clamp((i-20)/100,0,.75)*100)}% of the time`])}<h3>Charm ${c}</h3>${why([`Sponsors pay ${Math.round(Math.max(0,c-30))}% more`,`Team chemistry ×${charmX().toFixed(2)}`,`Teammate 1v1s at ${CHARM_MATE}`,`Rival 1v1s at ${CHARM_RIVAL}`,`Rivals drift towards ${moodOf({f:relTarget('even')}).toLowerCase()}`])}`}
 openDlg(`<h2 id="dt">Stats</h2>${tabsHTML(['On the line','Training','Team','Gear','Career and difficulty','Intel and Charm'],tab)}${body}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('stats');
 on('no',hub);bindTabs(statsDlg);$('dlg').querySelectorAll('[data-pace]').forEach(b=>b.onclick=()=>{audio();C.pace=+b.dataset.pace;playSound('click');saveC();keepScroll(statsDlg)})}

/* ---------- The end of a season ---------- */
function seasonWrap(){
 const t=tourTable(),c=clubTable(),tp=posOf(t),cp=onTeam()?posOf(c):0,m=[1,3,7,15][C.tier];let out='';
 const pay=(p,base)=>{const v=pays((base[p-1]||0)*m);C.money+=v;C.life.prize+=v;return v};
 if(tp){const v=pay(tp,[120,60,30]);if(tp===1){C.tourTitles++;award('tour')}out+=`<p>${tp===1?'You won the season tour':`You finished ${ordinal(tp)} on the season tour`}${v?`, worth ${cash(v)}`:''}.</p>`}
 if(cp){const v=pay(cp,[80,40,20]);if(cp===1){C.clubTitles++;award('club')}out+=`<p>${esc(C.club)} ${cp===1?'won the club league':`finished ${ordinal(cp)} in the club league`}${v?`, and your share is ${cash(v)}`:''}.</p>`}
 out+=seriesWrap();
 C.hist=[...C.hist,{s:C.season,tour:tp,club:cp}].slice(-12);C.tour={};C.cpts={};C.champs=[];C.teamQ=0;C.teamOut=false;return out}
