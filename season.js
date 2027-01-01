// Everything around the matches: chemistry, teams, scouting, weekly events, standings and the stats page
const onTeam=()=>!!C&&!!C.team, chemX=()=>onTeam()?(C.chem-50)/50:0;
const CHEMLOW=35,CHEMNERVE=.3,CHEMTRAIN=.25; // below the first, a squad is working against itself
const mateLift=c=>.25+(c-50)/100; // what chemistry is worth to each teammate, in points a shot
const effStat=(k,q=C)=>clamp(((k in q.stats?q.stats[k]:q.skill[k])+(FX[k]?gearFx(k,q.gear):0))*traitEdge(k,q),0,SOCIAL[k]?socCap(q):statCap(q))*(SOCIAL[k]?1:1-ailCut(q));
const tire=n=>Math.round(n*gearFx('tired')*(C?.dd?DD_TIRE:1));
/* A discipline opens when the one before it on its path is open and has been won STEPWINS times (its first mastery),
   and the path's proficiency has reached it. One you have already competed in stays open */
const STEPWINS=MASTERY[0],winsAt=(id,q=C)=>q.wins?.[id]|0;
const classOpen=(id,q=C)=>{const c=CLASSES[id],p=prevOf(id);
 return !c.need||(q.life?.tally?.[id]?.n|0)>0||winsAt(id,q)>0||classOpen(p,q)&&winsAt(p,q)>=STEPWINS&&q.stats[PATHS[c.path].stat]>=needFor(id,q)};
const gateText=id=>`${plural(STEPWINS,'win')} in ${CLASSES[prevOf(id)].name} and ${STAT[PATHS[CLASSES[id].path].stat]} ${needFor(id)}`;
// how far along that you are
const gateNow=id=>{const stat=PATHS[CLASSES[id].path].stat;return `${plural(Math.min(STEPWINS,winsAt(prevOf(id))),'win')} and ${STAT[stat]} ${Math.floor(C.stats[stat])}`};
const weekFresh=()=>Math.round((8+gearFx('fresh')+(perk('fresh')?4+perkLv('fresh'):0)+(onTeam()&&C.chem>=75?3:0)-(onTeam()&&C.chem<CHEMLOW?3:0)+synFx('fresh')+3*tu('suite')+(C.rested===C.season?4:0))*(C.dd?DD_RECOVER:1)-(ddWorn()?DD_SLOW:0));
const weekMoney=()=>tier().pay-coachPay()-(onTeam()&&!C.dd?duesOf(teamOf()):0)+grant()+PSHOP[tu('pshop')]+sponsorPay()-(C.dd?ddRent():0);
const money=n=>(n<0?'−':'+')+cash(Math.abs(n));
const signed=v=>(v>0?'+':'')+v;
/* ---------- The inbox. Whatever arrives after the shooting is over waits here instead of popping up ---------- */
const INBOXMAX=40;
function post(k,t,seen){const text=String(t||'').replace(/<[^>]*>/g,'').replace(/(\b[A-Z])\.\.(?!\.)/g,'$1.').trim();
 if(text)C.inbox=[{s:C.season,d:Math.max(1,Math.min(C.day,SEASON)),k,t:text.slice(0,400),r:seen?1:0},...(C.inbox||[])].slice(0,INBOXMAX)}
// the line on the home screen is only what you just did (C.news). Everything else is mail
const note=(t,seen,k='News')=>post(k,t,seen);
// offers and challenges that are still open
const openOffers=()=>C.jr||C.off?0:(C.offer?1:0)+(dealsHTML()?1:0)+(challengeHTML()?1:0);
const unread=()=>(C.inbox||[]).filter(m=>!m.r).length+openOffers();
const inboxButton=()=>{const n=unread();return `<button id="hinbox" aria-label="Inbox${n?`, ${n} new`:''}">${ic('mail')}<span class="lbl">Inbox</span>${n?`<em>${n}</em>`:''}</button>`};
// messages grouped by season, then by day. The newest season and anything unread is open
const dayName=d=>d>SEASON?'End of season':`Day ${d}`;
function inboxHTML(){
 const S=[];
 for(const m of C.inbox||[]){let s=S.at(-1);if(!s||s.s!==m.s)S.push(s={s:m.s,n:0,fresh:0,days:[]});
  let d=s.days.at(-1);const day=Math.min(m.d,SEASON+1);if(!d||d.d!==day)s.days.push(d={d:day,L:[]});d.L.push(m);s.n++;if(!m.r)s.fresh++}
 return S.map((s,i)=>`<details class="mail"${!i||s.fresh?' open':''}><summary><b>Season ${s.s}</b><span>${plural(s.n,'message')}${s.fresh?`, ${s.fresh} new`:''}</span></summary><ul class="inbox">${s.days.map(d=>`<li class="${d.L.some(m=>!m.r)?'new':''}"><span>${dayName(d.d)}</span>${d.L.map(m=>`<p><b>${esc(m.k)}</b> ${esc(m.t)}</p>`).join('')}</li>`).join('')}</ul></details>`).join('')}
function inboxDlg(){
 const back=C.jr?jrHub:hub,open=openOffers()?challengeHTML()+offerHTML()+dealsHTML():'',list=inboxHTML();
 openDlg(`<h2 id="dt">Inbox</h2>${open?`<h3>Waiting for your answer</h3>${open}`:''}${list?`${open?'<h3>Messages</h3>':''}${list}`:'<p>Nothing yet. Offers, scout notes, rival news and milestones land here after your matches.</p>'}<div class="acts"><button class="go" id="no">Close</button>${list?'<button class="alt" id="iclear">Clear messages</button>':''}</div>`,'no',true);
 $('no').dataset.esc=1;on('no',back);on('iclear',()=>{C.inbox=[];saveC();inboxDlg()});
 if(open){bindOffer();on('dnow',startDefence);on('seedeals',sponsorDlg)}
 if((C.inbox||[]).some(m=>!m.r)){C.inbox.forEach(m=>m.r=1);saveC()}}
const keepScroll=f=>{const y=$('veil').scrollTop;f();$('veil').scrollTop=y};

/* ---------- Team chemistry, in one place so the game and the stats page agree ---------- */
const chemEffects=()=>{const x=chemX(),p=v=>Math.round(Math.abs(v)*100),c=C.chem,lift=mateLift(c);return [
 {on:1,t:!p(x)?'Above 50 helps your nerves and training. Below 50 hurts':x>0?`${p(x*CHEMNERVE)}% less pressure in every match, and practice teaches ${p(x*CHEMTRAIN)}% more`:`${p(x*CHEMNERVE)}% more pressure in every match, and practice teaches ${p(x*CHEMTRAIN)}% less`},
 {on:1,t:!p(x)?'Above 50 your teammates shoot better and team prizes grow':`Teammates shoot ${Math.abs(lift).toFixed(2)} a shot ${lift>=0?'better':'worse'}, and team prizes are ${p(x*.5)}% ${x>=0?'bigger':'smaller'}`},
 {on:c>=60,at:60,t:'A teammate calls the wind for you outdoors'},
 {on:c>=75,at:75,t:'One more sighter, and +3 freshness a week from shared lifts and meals'},
 {on:c>=90,at:90,t:'You start every match with 10 more arm strength'},
 {on:c<CHEMLOW,at:`under ${CHEMLOW}`,t:'A tense clubhouse: 3 less freshness every week'},
 {on:c<25,at:'under 25',t:'Teammates start looking at other clubs'}]};
// how fast it slips in a week nobody spent with the squad
const chemDrop=()=>Math.max(0,3-(tu('social')>=1?1:0)-(tu('social')>=4?1:0)-(tu('troom')>=3?1:0)-(soc('charm')>=60&&C.week%2?1:0));

/* ---------- Teams ---------- */
const teamOf=()=>clubOf(C.team),teamName=t=>t.name;
const rating=()=>mean(ORDER,k=>C.stats[k]);
// bigger clubs recruit from anywhere, so a teammate may have come a long way
function newMate(off,t=teamOf()){const taken=new Set([NAMES[C.rival],...allRivals().map(r=>NAMES[r.i]),...(C.squad||[]).map(m=>m.n)]),
 land=t.tier>1&&Math.random()<.3?anyOf(ALLLANDS().filter(x=>x!==t.land)):t.land;
 const n=NAMES[pickShooters(land,1,taken,0)[0]];return {n,k:clamp(rating()+off+gauss()*3,30,mateTop(n)),...(land!==t.land&&{from:subName(land)})}}
// in a player club the squad is the best of the others; stand-ins fill any gap. Reserves come after
function newSquad(t){C.squad=[];
 if(t.id==='mp'){for(const q of C.mp.list.slice(0,rosterSize(t)))C.squad.push(mateOf({n:q.n,k:clamp(q.k,30,100),u:q.u}));while(C.squad.length<2)C.squad.push(mateOf({...newMate(-6,t),stand:true}))}
 else for(let i=0;i<2;i++)C.squad.push(mateOf(newMate(t.mates[i],t)));
 for(const m of C.squad)m.sp=specialtyOf(m.n);
 while(C.squad.length<rosterSize(t))C.squad.push(reserveMate(t,C.squad.length));
 C.squad=C.squad.map(mateOf);return C.squad}
const dropTeamWeeks=()=>{C.cal=C.cal.filter(e=>!(e.k>20&&e.k<25&&!(e.d in C.done)))};
// the championship is on the calendar as soon as you have a team. The cup is booked once you've earned it
function bookTeamDate(k,target,from,len){
 const booked=C.cal.filter(e=>!optional(e)),d=findSlot(booked,Math.max(from,target),from,len);
 if(d!=null)C.cal=[...makeRoom(C.cal,d,len),{d,k}].sort(byDay);return d}
function bookTeamWeeks(){
 if(!onTeam()||C.teamOut||C.off)return;
 for(let s=C.teamQ;s<(C.teamQ===3?4:3);s++){if(C.cal.some(e=>e.k===21+s&&(s||!(e.d in C.done))))continue; // a series can be part shot
  if(s===0){ // the local series: one day a round, as many of the three as there's still time for
   const rounds=SERIESDAYS.filter(d=>d>C.day);for(const d of rounds.length?rounds:[C.day+2])bookTeamDate(21,d,C.day+1,1);continue}
  const before=C.cal.filter(e=>e.k===20+s).map(e=>e.d),from=Math.max(C.day+1,before.length?Math.max(...before)+5:1);
  bookTeamDate(21+s,TEAMDAY[s],from,TEAMLEN[s])}}
function joinTeam(t){ // your own place doesn't move with you: see roundFor
 if(C.champs.length){const q=roundFor(t);C.teamOut=q==null;if(C.teamOut)dropTeamWeeks();else C.teamQ=q}
 C.team=t.id;C.club=t.name.slice(0,40);C.squad=[];C.chem=40;C.tpts=0;C.pick=[];newSquad(t);bookTeamWeeks();saveC()}
function ensureClub(){if(!C||C.kid!=null||C.off&&!C.team)return;if(!C.team&&C.tier>0)C.team='home';if(!C.team)return;
 if(!C.club)C.club=teamName(teamOf()).slice(0,40);if(!C.squad||!C.squad.length)newSquad(teamOf());else fillSquad();bookTeamWeeks()}
// a club a long way off wants to see a bit more before it takes you
const needOf=t=>t.need+(clubAway(t)?10:0),tierOf=t=>Math.max(t.tier,clubAway(t)?2:1);
// a story or trait can open a club's door while you're still a county shooter
const clubLevel=()=>Math.max(C.tier,door('teams')?1:0);
const canJoin=t=>clubLevel()>=tierOf(t)&&rating()>=needOf(t);
const duesText=t=>t.dues>0?`Dues ${cash(duesOf(t))} a week`:t.dues<0?`Pays you ${cash(-t.dues)} a week`:'No dues';
const champWarn=t=>{if(!C.champs.length)return'';const q=roundFor(t);
 return q!=null?` ${esc(t.name)} are still in the championship, so you’d shoot the ${q===3?TEAMROUNDS[q].name:TEAMROUNDS[q].name.toLowerCase()} with them.`
  :t.id==='mp'?' A player club can’t take you into a championship part way, so yours ends here for this season.':` ${esc(t.name)} aren’t still in this season’s championship, so yours ends here.`};
const switchWarn=t=>`${onTeam()?`Chemistry goes from ${C.chem} back to 40, and you get new teammates.`:'You get teammates, and chemistry starts at 40.'}${champWarn(t)}`;
let teamTab=null,teamLand=null;
const squadText=()=>{const out=C.squad.filter(m=>m.out).length;return `${C.squad.length} teammates, ${out?`${out} out`:'all fit'}`};
// past the first tier everyone has a club, so leaving means going back to your local one
const canLeave=t=>t.id!=='home'&&t.id!=='mp'||t.id==='home'&&!C.tier;
function leaveTeam(){
 C.paid='';
 if(C.tier>0){joinTeam(clubOf('home'));return}
 dropTeamWeeks();Object.assign(C,{team:null,club:'',squad:[],chem:40,tpts:0,pick:[],teamQ:0,teamOut:false});saveC()}
function leaveDlg(){
 const t=teamOf(),home=C.tier>0?clubOf('home'):null;
 openDlg(`<h2 id="dt">Leave ${esc(t.name)}?</h2><p>${home?`You’ll go back to your local club, ${esc(home.name)}, which charges no dues. ${switchWarn(home)}`:'You’ll shoot alone until you join another club.'}</p>${acts([['yes','Leave the club'],['no','Stay']])}`,'no');
 $('no').dataset.esc=1;on('no',teamsDlg);on('yes',()=>{leaveTeam();playSound('click');teamsDlg(1)})}
function clubCard(t){const mine=t.id===C.team,avg=rating();
 return `<article class="card${mine?' mine':''}">${crest(t.col)}<div class="who"><h3>${esc(t.name)}</h3><span>${duesText(t)}${travelDues(t)?', travel included':''}</span></div><p class="perk">${t.note}</p>${mine?`<p class="nums">${squadText()}</p>`:`<p class="nums">Teammates about ${Math.round(clamp(avg+mean(t.mates,x=>x),30,93))}</p>`}<footer><span>${mine?'Your team':'Will take you'}</span>${mine?canLeave(t)?`<button class="alt" data-leave aria-label="Leave ${esc(t.name)}">Leave</button>`:'':`<button class="go" data-j="${t.id}" aria-label="Join ${esc(t.name)}">Join</button>`}</footer></article>`}
function teamsDlg(tab=teamTab){
 if(isLocked('teams'))return lockedDlg('teams');
 ensureClub();const mp=featureOpen('mpclubs');tab=tab??(onTeam()?0:1);if(tab===2&&!onTeam()||tab===3&&!mp)tab=1;teamTab=tab;const head=`<h2 id="dt">Teams</h2><p class="purse">You have <b>${cash(C.money)}</b></p>${tabsHTML(['Squad','Clubs',onTeam()&&'Upgrades',mp&&'Player clubs'],tab)}`,done=()=>{$('no').dataset.esc=1;secBar('teams');on('no',hub);bindTabs(teamsDlg)};
 const bindPick=()=>$('dlg').querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{audio();playSound('click');togglePick(b.dataset.pick);keepScroll(()=>teamsDlg(0))});
 if(tab===0){openDlg(`${head}${onTeam()?`${squadHTML()}<h3>Chemistry is ${C.chem}</h3><ul class="fxlist">${chemEffects().map(e=>`<li class="${e.on?'':'off'}">${e.t}${e.on?'':` (${typeof e.at==='number'?`from ${e.at}`:e.at})`}</li>`).join('')}</ul>`:'<p>You shoot alone for now. Look under Clubs.</p>'}${acts([['no','Back to the season']])}`,'no',true);done();bindPick();return}
 if(tab===2){openDlg(`${head}${upgradesHTML()}${acts([['no','Back to the season']])}`,'no',true);done();bindUpgrades(teamsDlg);return}
 if(tab===3){openDlg(`${head}<div id="mpclubs">${mpHTML()}</div>${acts([['no','Back to the season']])}`,'no',true);done();mpBind();mpRefresh();return}
 const land=teamLand&&LANDS[teamLand]?teamLand:homeLand(),mine=onTeam()?teamOf():null,all=clubsIn(land),L=all.filter(t=>t.id===mine?.id||canJoin(t));
 if(mine&&!L.some(t=>t.id===mine.id))L.unshift(mine);
 const next=all.filter(t=>!L.includes(t)).sort((a,b)=>Math.max(0,tierOf(a)-clubLevel())-Math.max(0,tierOf(b)-clubLevel())||needOf(a)-needOf(b))[0];
 const nextLine=next?`<p class="nextlock">Next club: ${esc(next.name)}, ${clubLevel()<tierOf(next)?`once you earn your ${LADDER[[0,2,3,5][tierOf(next)]].place}${rating()<needOf(next)?` and average ${needOf(next)}`:''}`:`at an average of ${needOf(next)}. Yours is ${Math.floor(rating())}`}.</p>`:'';
 openDlg(`${head}<p>${onTeam()?`You shoot for ${esc(C.club)}.`:'You shoot alone for now.'}</p>
 <label class="pick">Show the clubs of <select id="tland">${REGIONS.map(q=>`<optgroup label="${q.name}">${q.subs.map(s=>`<option value="${landOf(s)}"${landOf(s)===land?' selected':''}>${s.name}${landOf(s)===homeLand()?' (home)':''}</option>`).join('')}</optgroup>`).join('')}</select></label>
 ${land===homeLand()?'':`<p>Far-off clubs ask more and add travel to dues.</p>`}
 ${nextLine}${mp?'':`<p class="nextlock">Clubs run by other players open at Overall ${CLUB_AT}.</p>`}<div class="cards">${L.map(clubCard).join('')}</div>${acts([['no','Back to the season']])}`,'no',true);done();
 $('tland').onchange=e=>{audio();teamLand=e.target.value;keepScroll(teamsDlg);$('tland').focus({preventScroll:true})};
 $('dlg').querySelectorAll('[data-leave]').forEach(b=>b.onclick=()=>{audio();leaveDlg()});
 $('dlg').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{audio();const t=clubOf(b.dataset.j);if(!canJoin(t))return;
  openDlg(`<h2 id="dt">Join ${esc(t.name)}?</h2><p>${switchWarn(t)} ${t.dues>0?`Dues are ${cash(t.dues)} a week.`:''}</p>${acts([['yes','Join the team'],['no','Not now']])}`,'no');$('no').dataset.esc=1;on('no',teamsDlg);on('yes',()=>{C.paid='';joinTeam(t);playSound('bolt');teamsDlg()})})}

/* ---------- Scouts ---------- */
function makeOffer(){ // a team a step up from where you are, even if you're a little short of what they ask
 const now=onTeam()?teamOf().rank:-1,up=L=>L.filter(t=>t.id!==C.team&&t.slot>0&&t.rank>now&&rating()>=t.need-15&&C.tier>=t.tier-1);
 // from squad level on, clubs from the other side of the world come looking too, and they cover your travel
 let list=up(clubsIn(homeLand())),far=false;
 if(C.tier>=2&&(!list.length||Math.random()<.35)){const F=up(clubsIn(anyOf(ALLLANDS().filter(x=>x!==homeLand()))));if(F.length){list=F;far=true}}
 if(!list.length)return false;
 const low=list.filter(t=>t.rank<3),t=low.length?anyOf(low):list[0];
 C.offer={id:t.id,bonus:paid([80,200,450,900][C.tier]*(far?1.5:1)),left:3};return true}
function scoutNotice(place){if(!isLocked('teams')&&!C.offer&&Math.random()<[.55,.4,.3][place-1]&&makeOffer())note(`A scout from ${clubOf(C.offer.id).name} was watching.`,0,'Scout')}
const offerHTML=()=>{if(!C.offer)return'';const t=clubOf(C.offer.id);return `<div class="offer">${crest(t.col)}<div><b>${esc(t.name)} want you</b><span>${clubAway(t)?`From ${subName(t.land)}, travel paid. `:''}${cash(C.offer.bonus)} to sign. ${duesText({...t,dues:t.dues-travelDues(t)})}. Open for ${plural(C.offer.left,'more week')}.</span></div><button class="go" id="osign">Sign</button><button class="alt" id="ono">Turn down</button></div>`};
function bindOffer(){
 on('ono',()=>{C.offer=null;saveC();hub()});
 on('osign',()=>{const t=clubOf(C.offer.id);openDlg(`<h2 id="dt">Sign for ${esc(t.name)}?</h2><p>${t.note}. ${switchWarn(t)}</p>${acts([['yes',`Sign and take ${cash(C.offer.bonus)}`],['no','Not yet']])}`,'no');$('no').dataset.esc=1;on('no',hub);on('yes',()=>{C.money+=C.offer.bonus;C.offer=null;C.paid=t.id;joinTeam(t);playSound('cheer');hub()})})}

/* ---------- Things that happen during the week ---------- */
const bump=(k,n)=>{C.stats[k]=clamp(C.stats[k]+n*(1-C.stats[k]/(statCap()+15)),1,statCap())},tired=n=>{C.fresh=clamp(C.fresh-n,0,100)},bond=n=>{C.chem=clamp(C.chem+Math.round(n>0?n*teamOf().rate*charmX()*chemUp():n/charmX()),0,100)};
const EVENTS=[ // w: how often, when: whether it can happen, make: the story and your choices
 {id:'click',w:9,make(){const k=anyOf(ORDER);return ['Something clicks',`In an ordinary dry-fire session your ${STAT[k].toLowerCase()} suddenly makes sense.`,[['Nice',()=>{bump(k,3);return `${STAT[k]} went up.`}]]]}},
 {id:'late',w:8,make(){return ['A long week',anyOf(['The neighbours had a party three nights running.','Your train home broke down twice.','You helped a friend move flat, up four flights.','You couldn’t stop replaying your last bad shot at 2 a.m.']),[['Push through',()=>{tired(Math.round(14*gearFx('tired')));return 'You lost freshness.'}]]]}},
 {id:'cold',w:3,make(){return ['You’ve caught a cold','Your nose runs and your hold wobbles.',[['Stay in bed',()=>{tired(18);return 'A few days in bed.'}],['Train through it',()=>{tired(32);bump('s',1.5);return 'You trained through it, and it took a lot out of you.'}]]]}},
 {id:'sponsor',w:()=>7*(.4+soc('charm')/60),when:()=>!isLocked('sponsors')&&C.deals.length<3&&C.sponsors.length<sponsorSlots(),make(){const d=makeDeal();if(!d)return null;return [`${d.n} get in touch`,`They’re offering ${dealTerms(d)}. You’ll find it under People, then Sponsors.`,[['Good to know',()=>'']]]}},
 {id:'scout',w:5,when:()=>!isLocked('teams')&&!C.offer&&rating()>=40,make(){if(!makeOffer())return null;const t=clubOf(C.offer.id);return [`${t.name} get in touch`,'Their coach has heard about you and wants to talk. You’ll find the offer on your home screen.',[['Good to know',()=>'']]]}},
 {id:'ask',w:9,when:()=>onTeam(),make(){const m=anyOf(C.squad);return [`${m.n} asks for advice`,'Their groups have fallen apart and there’s a match coming.',[['Stay late and help',()=>{tired(8);bond(8);bump('s',1.2);growMate(m,2);return `You helped ${m.n} and the squad noticed.`}],['Say you’re busy',()=>{bond(-7);return `${m.n} took it badly.`}]]]}},
 {id:'give',w:9,when:()=>onTeam()&&C.chem>=40,make(){const m=anyOf(C.squad),k=anyOf(ORDER),n=1.5+C.chem/40;return [`${m.n} has a tip for you`,`They’ve watched you shoot and think they see something in your ${STAT[k].toLowerCase()}.`,[['Try it',()=>{bump(k,n);return `${m.n}’s tip helped your ${STAT[k].toLowerCase()}.`}],['Stick to your own way',()=>{bond(-3);return ''}]]]}},
 {id:'dinner',w:5,when:()=>onTeam(),make(){const cost=[15,30,60,100][C.tier];return ['Team dinner','Someone books a long table for Friday night.',[[`Go along, ${cash(cost)}`,()=>{if(C.money<cost){bond(-2);return 'You couldn’t cover your share.'}C.money-=cost;bond(9);tired(3);return 'A good night. The squad is tighter for it.'}],['Stay home',()=>{bond(-4);C.fresh=clamp(C.fresh+6,0,100);return 'You had an early night while the others went out.'}]]]}},
 {id:'row',w:10,when:()=>onTeam()&&C.team!=='mp'&&C.chem<55,make(){const [a,b]=C.squad;return ['A row in the squad',`${a.n} and ${b.n} are arguing about who let the team down last time.`,[['Step in and settle it',()=>{tired(9);bond(10);bump('s',1);return 'You calmed things down.'}],['Keep out of it',()=>{bond(-9);return 'The argument festered.'}]]]}},
 {id:'poach',w:5,when:()=>onTeam()&&C.team!=='mp',make(){const i=Math.random()<.5?0:1,m=C.squad[i];if(C.chem>=70-(soc('charm')-40)/4)return [`${m.n} turns down another club`,'A scout made them a good offer. They say they like it here too much.',[['Glad to hear it',()=>{bond(3);return ''}]]];
   const next=newMate(teamOf().mates[i]);return [`${m.n} is leaving`,`A bigger club scouted them after a run of good scores. ${next.n} takes the spot, and has to settle in.`,[['Wish them luck',()=>{C.squad[i]=next;C.chem=clamp(C.chem-12,0,100);return `${m.n} left, and your new teammate is ${next.n}`}]]]}},
 {id:'knock',w:5,when:()=>!perk('zero')&&!isBia(),make(){const cost=[25,50,100,180][C.tier];return ['Your rifle took a knock','The case slid off a bench. The sights may have shifted.',[[`Have it checked, ${cash(cost)}`,()=>{if(C.money<cost){C.bump=1;return 'You couldn’t pay for the check. Watch your sighters.'}C.money-=cost;return 'Checked and true.'}],['Chance it',()=>{C.bump=1;return 'Your next match starts with the sights a little off.'}]]]}},
 {id:'kid',w:5,make(){const cash_=paid([30,45,60,80][C.tier]);return ['A junior wants a lesson','A kid from the club has been watching you, and their parents offer to pay.',[[`Teach them, +${cash(cash_)}`,()=>{C.money+=cash_;tired(9);bump('s',1.8);gainSoc('charm',2);return 'Explaining it steadied your own nerves.'}],['Not this week',()=>'']]]}},
 {id:'press',w:4,when:()=>C.medals.some(Boolean)&&!C.hype,make(){return ['You’re in the local paper','They ran a photo. More people will be watching your next match.',[['Frame it',()=>{C.hype=1;gainSoc('charm',2.5);if(onTeam())bond(2);return 'Expect extra pressure at your next match.'}]]]}},
 {id:'pellets',w:3,when:()=>C.gear.pellets<5,make(){return ['A dealer has a free sample','The pellet rep at the range lets you keep a better lot than you’d buy.',[['Thank you',()=>{C.gear.pellets++;return `You now shoot ${levelName(KIT.find(q=>q.id==='pellets'),C.gear.pellets).toLowerCase()}.`}]]]}},
 {id:'snow',w:6,when:()=>classOpen('bia'),make(){return ['Fresh tracks','Snow overnight, and the trails are fast.',[['Ski until dark',()=>{C.stats.move=clamp(C.stats.move+4*(1-C.stats.move/(statCap()+10)),0,statCap());tired(12);return 'Your movement came on.'}],['Save your legs',()=>'']]]}},
 {id:'overtime',w:6,make(){const pay=WAGE();return ['Your boss needs cover','Two late shifts, paid well.',[[`Take them, +${cash(pay)}`,()=>{C.money+=pay;tired(12);return 'The extra shifts paid off and wore you out.'}],['Say no',()=>'']]]}},
 {id:'fresh',w:6,make(){return ['A quiet weekend','Sun, no alarm, nothing to do.',[['Enjoy it',()=>{C.fresh=clamp(C.fresh+18,0,100);return 'You feel rested.'}]]]}}];
EVENTS.push(
 {id:'lost',w:4,make(){return ['Your pellet tin is missing','You had it at the last session. Probably.',[['Buy another',()=>{C.money=Math.max(0,C.money-15);return 'A new tin, and a label with your name on it.'}],['Turn the house over',()=>{tired(6);gainSoc('intel',1.5);return 'You found it, along with last year’s score cards.'}]]]}},
 {id:'letter',w:4,make(){return ['A letter from a young shooter','They watched you shoot and want to know how you got started.',[['Write back properly',()=>{gainSoc('charm',2);tired(3);return 'You wrote two pages.'}],['Send a signed card',()=>{gainSoc('charm',.8);return ''}]]]}},
 {id:'heat',w:3,make(){return ['A heatwave','The range is an oven and your jacket is worse.',[['Train early, sleep late',()=>{bump('e',1.5);tired(5);return 'You beat the worst of it.'}],['Stay home',()=>{C.fresh=clamp(C.fresh+10,0,100);return 'A lazy, sensible week.'}]]]}},
 {id:'dream',w:3,make(){const k=anyOf(ORDER);return ['You dreamed about a shot','A perfect one. You can still feel how it went.',[['Chase it at the range',()=>{bump(k,2.2);tired(7);return `Some of it was real: your ${STAT[k].toLowerCase()} improved.`}],['Keep it as a dream',()=>{bump('s',1);return 'It left you calm all day.'}]]]}},
 {id:'found',w:3,make(){const n=paid(anyOf([20,30,45,60]));return ['An envelope in your range bag',`${cash(n)} you’d forgotten about.`,[['Lovely',()=>{C.money+=n;return ''}]]]}},
 {id:'noise',w:3,make(){return ['Building works next door','Hammering all week, right through your dry-firing.',[['Practice through it',()=>{bump('s',2.4);tired(8);return 'If you can hold through that, a final is easy.'}],['Wait for quiet',()=>'']]]}},
 {id:'stiff',w:4,make(){return ['A stiff neck','You slept badly on it.',[['Stretch it out',()=>{tired(5);return 'It eased by the weekend.'}],['Ignore it',()=>{tired(16);return 'It hung around all week.'}]]]}},
 {id:'book_',w:4,make(){return ['A retired champion’s notebook','Somebody’s handwriting, forty years old, mostly about feet.',[['Copy out the good parts',()=>{gainSoc('intel',3);bump('b',1);return 'Feet, it turns out, matter a great deal.'}],['Give it back',()=>{gainSoc('charm',1);return ''}]]]}},
 {id:'carpool',w:4,when:()=>onTeam(),make(){const m=anyOf(C.squad);return [`${m.n} needs a lift`,'It’s early, and it’s the wrong side of town.',[['Pick them up',()=>{bond(6);tired(4);return 'The long drive did the squad good.'}],['Too far',()=>{bond(-4);return ''}]]]}},
 {id:'rival_t',w:4,when:()=>classRivals().length>0,make(){const r=anyOf(classRivals()),n=NAMES[r.i];return [`${n} turns up at your range`,'They’re in town and ask if the next lane is free.',[['Shoot alongside them',()=>{feelUp(r,8);bump('s',1.6);tired(4);return 'Nothing sharpens a session like someone watching.'}],['Finish early',()=>{feelUp(r,-6);return ''}]]]}},
 {id:'raffle',w:3,make(){return ['The club raffle','You bought one ticket to be polite.',[['Check the number',()=>{if(Math.random()<.35){C.vouchers=Math.min(30,C.vouchers+1);return 'You won a voucher for the shop.'}gainSoc('charm',.6);return 'No prize, but you stayed for the tea.'}]]]}},
 {id:'flu',w:2,make(){return ['Something going round','Half the range is coughing.',[['Keep your distance',()=>{gainSoc('charm',-.5);return 'You stayed well.'}],['Carry on as normal',()=>{if(Math.random()<.5){tired(24);return 'You caught it.'}return 'You got away with it.'}]]]}});
function rollEvent(then){
 // the week's surprise comes from the world seed, so loading again brings the same one
 const R=seeded(worldSeed(),'week',C.season,C.week,C.lastEvent);
 if(C.season===1&&C.week<2||R()>temperOf().chance){then();return}
 const L=EVENTS.filter(e=>e.id!==C.lastEvent&&(!e.when||e.when()));const W=e=>typeof e.w==='function'?e.w():e.w;let r=R()*L.reduce((a,e)=>a+W(e),0);const e=L.find(e=>(r-=W(e))<0)||L[0],story=e.make();
 if(!story){then();return}const [title,text,choices]=story;C.lastEvent=e.id;
 if(PILOT){const t=choices[0][1]();if(t)note(t,0,'Event');PILOT.notes.push(`${esc(title)}: ${esc(t||choices[0][0])}`);then();return}
 openDlg(`<h2 id="dt">${esc(title)}</h2><p>${esc(text)}</p><div class="acts">${choices.map((c,i)=>`<button class="${i?'alt':'go'}" id="${i?'alt'+i:'go'}">${c[0]}</button>`).join('')}</div>`,'go');
 choices.forEach((c,i)=>on(i?'alt'+i:'go',()=>{const was=snap(),t=c[1]();if(t)note(t,1,'Event');reportDlg(esc(title),t&&esc(t),was,then)}))}

/* ---------- Weeks you sit out ---------- */
function missedEvent(ev){
 M=setup(ev);let text='';const worst=isBia()?v=>v*1.08:v=>v*.93;
 if(ev.kind==='league')text=`The ${defOf(ev.lg).name} shot a round without you. `+scoreRound(ev,null,M.field.map(o=>isBia()?-o.v:forPlacing(o.v,o.x,o.ins)));
 if(ev.kind==='tour'){order(M.field.map(o=>({n:o.n,v:o.v,x:o.x,ins:o.ins}))).slice(0,8).forEach((q,j)=>{const k=NAMES.indexOf(q.n);C.tour[k]=(C.tour[k]||0)+PTS[j]});text=`The ${ev.name} went ahead without you.`}
 if(onTeam()){const L=order([...M.clubs.map(c=>({n:c.n,v:c.v,x:c.x,ins:c.ins})),{n:C.club,v:r3(sum(M.mates.map(m=>m.v))+worst(mean(M.mates,m=>m.v))),x:r3(sum(M.mates.map(m=>m.x||0))+worst(mean(M.mates,m=>m.x||0))),ins:sum(M.mates.map(m=>m.ins||0))+Math.floor(.9*mean(M.mates,m=>m.ins||0)),me:1}]),tp=L.findIndex(q=>q.me)+1;
  if(ev.stage!==3)L.slice(0,8).forEach((q,j)=>C.cpts[q.n]=(C.cpts[q.n]||0)+Math.round(PTS[j]*(ev.kind==='team'?2:ev.kind==='league'?.5:1)));
  C.chem=clamp(C.chem-(ev.kind==='team'?ev.stage?9:4:2),floorOf(),100);
  if(ev.kind==='team'){C.done[ev.day]=0;const q=teamStage(ev,L,false);
   text=`${C.club} shot the ${ev.name} with a reserve in your place and came ${ordinal(tp)}. ${q.after}`}}
 M=null;return text}

/* ---------- Standings ---------- */
const tourTable=()=>Object.entries(C.tour).map(([k,v])=>({n:k==='me'?C.name:NAMES[k],v,me:k==='me'})).sort((a,b)=>b.v-a.v||(a.me?-1:b.me?1:0));
const clubTable=()=>Object.entries(C.cpts).map(([n,v])=>({n,v,me:n===C.club})).sort((a,b)=>b.v-a.v||(a.me?-1:b.me?1:0));
const posOf=L=>L.findIndex(q=>q.me)+1;
const pointsList=L=>`<ul class="log table">${L.map((q,i)=>`<li${q.me?' class="me"':''}><b>${i+1}. ${esc(q.n)}</b><span>${plural(q.v,'point')}</span></li>`).join('')}</ul>`;
const tabsHTML=(L,now)=>`<div class="tabs" role="tablist">${L.map((t,i)=>t?`<button role="tab" data-tab="${i}" aria-selected="${i===now}">${t}</button>`:'').join('')}</div>`; // a hidden tab keeps its place in the numbering
const bindTabs=f=>$('dlg').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{audio();keepScroll(()=>f(+b.dataset.tab))});
function championshipHTML(){
 const q=C.teamQ,r=TEAMROUNDS[q],next=C.cal.find(e=>e.k===21+q&&!(e.d in C.done)),T=C.teamTitles,n=e=>plural(e,'title');
 const state=!onTeam()?'The championship is for club teams.':C.dd?'Your club carries on at home. You’re back in it next season.':C.teamOut?'Your club is out of this season’s championship.':q>=4||q===3&&!next?'Your club has finished this season’s championship.':`Next for ${esc(C.club)}: the ${r.name}${next?`, day ${next.d}`:''}. ${r.goal}`;
 return `<h3>Team championship</h3><ol class="road">${TEAMROUNDS.map((t,i)=>`<li class="${i<q?'done':i===q&&!C.teamOut?'now':''}"><b>${t.name}</b><span>${i<q?'Through':i===q&&!C.teamOut?'Next':''}</span></li>`).join('')}</ol><p>${state}</p>
 <p>Titles: ${n(T.postal)} in the local series, ${T.regional} regional, ${T.national} national, ${T.continental} Continental Cup.</p>${C.champs.slice().sort((a,b)=>b.t-a.t).map(c=>`<h3>${TEAMROUNDS[c.t].name}</h3><ul class="log table">${c.L.map((x,i)=>`<li${x[2]?' class="me"':''}><b>${i+1}. ${esc(x[0])}</b><span>${c.t===0?plural(x[1],'point'):isRace(c.c)?raceTime(x[1]):x[3]!=null?`${x[1]}-${x[3]}`:x[1].toFixed(scoreDp())}</span></li>`).join('')}</ul>`).join('')}`}
let standTab=0;
function standDlg(tab=standTab){
 const clubs=featureOpen('teams'); // the two team tables wait until a team can take you
 standTab=tab=!clubs&&(tab===1||tab===2)?0:tab;let body='';
 if(tab===0){const L=tourTable();body=`<h3>Season tour</h3><p>Top eight in each open match score points. The top three share a season bonus.</p>${L.length?pointsList(L.slice(0,12))+(posOf(L)>12?`<p>You’re ${ordinal(posOf(L))}.</p>`:''):'<p>No points yet.</p>'}${L.length&&!posOf(L)?'<p>You have no points yet.</p>':''}`}
 if(tab===1){const L=clubTable();body=`<h3>Club league</h3><p>${onTeam()?'Championship rounds count double, private leagues half.':'Join a team to score for a club.'}</p>${L.length?pointsList(L):onTeam()?'<p>No club points yet.</p>':''}`}
 if(tab===2)body=championshipHTML();
 if(tab===3){const L=C.log.slice().reverse();body=`<h3>Your results</h3><p>${C.medals[0]} gold, ${C.medals[1]} silver, ${C.medals[2]} bronze. ${C.high?`Best single shot ${onCard(C.high,scoreDp()).toFixed(scoreDp())}.`:''}</p>${C.hist.length?`<h3>Past seasons</h3><ul class="log">${C.hist.slice().reverse().map(h=>`<li><b>Season ${h.s}</b><span>${[h.tour&&`tour ${ordinal(h.tour)}`,h.club&&`club ${ordinal(h.club)}`].filter(Boolean).join(', ')||'no points'}</span></li>`).join('')}</ul>`:''}${L.length?`<div class="scroll"><table class="sheet"><thead><tr><th>Season</th><th>Competition</th><th>Discipline</th><th>You</th><th>Score</th><th>Team</th></tr></thead><tbody>${L.map(q=>`<tr><td>${q.s}</td><td>${esc(q.e)}</td><td>${CLASSES[q.cls].short}</td><td>${q.p?ordinal(q.p):'–'}</td><td>${isRace(q.cls)?raceTime(q.a)+' a loop':q.a.toFixed(Math.max(2,scoreDp()))}${q.auto?', auto':''}</td><td>${q.tp?ordinal(q.tp):''}</td></tr>`).join('')}</tbody></table></div>`:'<p>Nothing shot yet.</p>'}`}
 openDlg(`<h2 id="dt">Standings</h2>${tabsHTML(['Season tour',clubs&&'Club league',clubs&&'Championship','Results'],tab)}${body}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('stand');
 on('no',hub);bindTabs(standDlg)}
function leaguesDlg(){
 openDlg(`<h2 id="dt">Private leagues</h2>${privateHTML()}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('leagues');
 on('no',hub);$('dlg').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{audio();join(LEAGUES.find(d=>d.id===b.dataset.l));playSound('bolt');keepScroll(leaguesDlg)})}

/* ---------- Classes ---------- */
const choices=()=>Object.keys(CLASSES).filter(id=>classOpen(id)).length+heat();
// which proficiencies a discipline leans on, in words
const posText=c=>({rt:'standing at a moving target',sb:'lying and standing, with running between',bia:'lying and standing, with skiing between',p3:'kneeling, lying and standing'})[Object.keys(CLASSES).find(k=>CLASSES[k]===c)]||{prone:'lying down',kneel:'kneeling or sitting',stand:'standing'}[c.pos[0]];
// a short word on a discipline: before you first shoot it, and whenever you want it again
function introDlg(id,label,go,back){
 const c=CLASSES[id],P=PATHS[c.path],steps=Object.keys(CLASSES).filter(k=>CLASSES[k].path===c.path),at=steps.indexOf(id);
 C.seen['i_'+id]=true;saveC();
 openDlg(`<h2 id="dt">${c.name}</h2><p class="said">${P.name} path, step ${at+1} of ${steps.length}</p>${c.intro.map(t=>`<p>${t}</p>`).join('')}
 <ul class="fxlist"><li>Shot ${posText(c)}</li><li>${c.need?`Opens with ${gateText(id)}`:'Open from the start'}</li></ul>
 <div class="acts"><button class="go" id="go">${label}</button><button class="alt" id="try">Try it first</button>${back?'<button class="alt" id="no" data-esc="1">Back</button>':''}</div>`,'go');
 on('go',go);on('try',()=>discPractice(id,()=>introDlg(id,label,go,back)));if(back)on('no',back)}
function classDlg(pick){ // the discipline is chosen once, as a season starts
 const card=id=>{const c=CLASSES[id],mine=!pick&&id===C.cls,open=classOpen(id),crown=C.crowns[id],stat=PATHS[c.path].stat;
  return `<article data-piece="cls_${id}" class="card${mine?' mine':''}${open?'':' locked'}">${ic(c.icon)}<div class="who"><h3>${c.name}</h3><span>${c.pos.map(k=>`${STAT[k]} ${Math.round(effStat(k))}`).join(', ')}</span></div><p class="perk">${c.about}</p>${open?trackHTML(id):''}${crown?`<p class="nums"><b>Hardened:</b> ${HARD[id]}</p><p class="nums">${exOpen(id)?`<b>Extreme:</b> ${EXTREME[id]}`:`After ${EXWINS} hardened match wins it turns extreme (${C.hwins[id]} so far).`}</p>${exOpen(id)&&!isRace(id)?`<p class="nums">${xBack(id)?'Finished: your full sighting and auto sight-in are back.':`Three sighters and a set-up until you have every mastery here (${rankOf(id)} of ${MASTERY.length}) and a title won at extreme (${C.xtitles[id]?'done':'not yet'}).`}</p>`:''}`:''}<footer><span>${mine?`This season${VERSION[hardLv()]}`:!open?`Opens with ${gateText(id)} (you have ${gateNow(id)})`:pick?VERSION[exOpen(id)?2:C.crowns[id]?1:0].replace(', ','Shot ')||'':'From next season'}</span><button type="button" class="link" data-about="${id}">About</button>${pick&&open?`<button class="go" data-c="${id}" style="margin-left:auto" aria-label="Shoot ${c.name} this season">Choose</button>`:''}</footer></article>`};
 // each path folds away, so the page is as long as the one you're reading
 const paths=Object.entries(PATHS).map(([p,P])=>{const ids=Object.keys(CLASSES).filter(id=>CLASSES[id].path===p),shown=CLASSES[C.cls].path===p||C.home===p;
  const open=ids.filter(id=>classOpen(id)),next=ids.find(id=>!classOpen(id));
  return `<details class="path"${shown?' open':''}><summary><b>${P.name} path${C.home===p?', your home ground':''}</b><span>${next?`Next: ${CLASSES[next].name}`:'All open'}</span></summary><p class="nums">${P.text}${C.home===p?` Its next steps open ${HOMEOFF} points sooner.`:''}</p><div class="cards">${open.map(card).join('')}</div>${next?`<p class="nextlock">Next: ${CLASSES[next].name}, with ${gateText(next)}. You have ${gateNow(next)}.</p>`:''}</details>`}).join('');
 openDlg(`<h2 id="dt">${pick?'Pick a discipline':'Disciplines'}</h2><p>${pick?`Yours for all of season ${C.season}.`:'Yours until the season ends.'}</p><p>Stat cap ${statCap()}. ${heat()?`${plural(heat(),'hardened version')} unlocked, so everything is tougher.`:'A world title makes a discipline harder for good.'}</p>${paths}<div class="acts"><button class="alt" id="no">${pick?'Main menu':'Back to the season'}</button></div>`,'no',true);if(!pick)$('no').dataset.esc=1;
 if(!pick)secBar('class');on('no',pick?title:hub);
 const take=id=>{C.cls=id;C.picked=C.season;playSound('bolt');saveC();hub()};
 $('dlg').querySelectorAll('[data-about]').forEach(b=>b.onclick=()=>{audio();playSound('click');const id=b.dataset.about;introDlg(id,'Got it',()=>classDlg(pick))});
 $('dlg').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{audio();const id=b.dataset.c;if(C.seen['i_'+id])take(id);else introDlg(id,'Shoot it this season',()=>take(id),()=>classDlg(pick))})}
/* ---------- The stats page ---------- */
let statTab=0;
const giftsHTML=()=>{const got=earned(),open_=SHELVES.filter(shelfOpen);return `<h3>Milestone gear, ${got.length} of ${open_.length*MILES.length}</h3><p>Fill a shop shelf to earn its three pieces.</p><div class="cards">${open_.map(shelf=>{const items=KIT.filter(k=>k.shelf===shelf),have=i=>got.some(g=>g.id===shelf&&g.i===i);return `<article class="card"><div class="who"><h3>${shelf}</h3><span>${items.filter(k=>(C.gear[k.id]|0)>=k.ups.length).length} of ${items.length} at their best</span></div><ul class="gifts">${MILES.map((m,i)=>{const [name,fx]=GIFTS[shelf][i];return `<li class="${have(i)?'on':''}"><i style="--g:${GCOLOR[shelf]}"></i><span><b>${name}</b> ${giftText(fx)}<em>${have(i)?'Earned':m[1]}</em></span></li>`}).join('')}</ul></article>`}).join('')}</div>`};
const sheet=(head,rows)=>`<div class="scroll"><table class="sheet"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function recordRows(){const T=C.teamTitles,wins=Object.values(C.wins).reduce((a,n)=>a+n,0);
 return [['Medals, gold, silver, bronze',C.medals.join(', ')],['Match wins',wins],['World titles',C.champ],['Season tour titles',C.tourTitles],['Club league titles',C.clubTitles],['Team championships',T.postal+T.regional+T.national+T.continental]].filter((q,i)=>i<3||+q[1]>0)}
function statsDlg(tab=statTab){
 statTab=tab=clamp(tab,0,3);let body='';
 if(tab===0){const form=Object.entries(CLASSES).map(([id,c])=>{const L=C.log.filter(q=>q.cls===id);return L.length?[c.name,L.length,isRace(id)?raceTime(mean(L.slice(-5),q=>q.a))+' a loop':mean(L.slice(-5),q=>q.a).toFixed(2),isRace(id)?raceTime(Math.min(...L.map(q=>q.a))):Math.max(...L.map(q=>q.a)).toFixed(2)]:null}).filter(Boolean);
  body=`<h3>Your form</h3>${form.length?sheet(['Class','Matches','Last five','Best'],form):'<p>Shoot a match and your form shows here.</p>'}<h3>Career</h3>${sheet(['','So far'],recordRows())}`}
 if(tab===1){const row=(name,v,g,k)=>[name,Math.round(v),g?signed(g):'',signed(Math.round(gained(...k)))];
  body=`<div class="nums"><h3>This season</h3><p>One session adds at most ${+sessionCap(1).toFixed(2)} per day it takes.${staffOf().some(q=>coachLv(q))?' Your upgraded coaches raise that.':''}</p><p>Your cap is <b>${statCap()}</b>. Matches alone reach ${Math.round(statCap()*MATCHTOP)}. Practice does the rest.</p>${C.ail?`<p class="lock">${ailText()}</p>`:''}${[['Core',CORE],['Position',POS]].map(([head,keys])=>sheet([head,'Now','From gear','Gained this season'],keys.map(k=>row(STAT[k],C.stats[k],FX[k]?gearFx(k):0,['stats',k])))).join('')}${sheet(['Skill','Now','From gear','Gained this season'],Object.keys(SKILL).map(k=>row(SKILL[k],C.skill[k],FX[k]?gearFx(k):0,['skill',k])))}</div>`}
 if(tab===2)body=skillsNow();
 if(tab===3){const [owned,all]=ownedOf(openKit());
  body=`<p>You own ${owned} of ${all} shop upgrades.</p>${giftsHTML()}`}
 openDlg(`<h2 id="dt">Stats</h2>${tabsHTML(['Form','Training','Skills','Milestones'],tab)}${body}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('stats');
 on('no',hub);bindTabs(statsDlg);}

/* ---------- The end of a season ---------- */
function seasonWrap(){
 const t=tourTable(),c=clubTable(),tp=posOf(t),cp=onTeam()?posOf(c):0,m=[1,3,7,15][C.tier];let out='';
 const pay=(p,base)=>{const v=pays((base[p-1]||0)*m*PAYCUT);C.money+=v;C.life.prize+=v;return v};
 if(tp){const v=pay(tp,[120,60,30]);if(tp===1){C.tourTitles++;award('tour')}out+=`<p>${tp===1?'You won the season tour':`You finished ${ordinal(tp)} on the season tour`}${v?`, worth ${cash(v)}`:''}.</p>`}
 if(cp){const v=pay(cp,[80,40,20]);if(cp===1){C.clubTitles++;award('club')}out+=`<p>${esc(C.club)} ${cp===1?'won the club league':`finished ${ordinal(cp)} in the club league`}${v?`, and your share is ${cash(v)}`:''}.</p>`}
 out+=seriesWrap();
 C.hist=[...C.hist,{s:C.season,tour:tp,club:cp}].slice(-12);C.tour={};C.cpts={};C.champs=[];C.teamQ=0;C.teamOut=false;return out}
