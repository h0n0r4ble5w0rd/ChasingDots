// Double Duty: in place of the break, a second season somewhere else in the world, in another kind of discipline.
// It runs under the next season's number, between the two: C.dd holds what has to be put back afterwards.

// the second season: where freshness starts, what tires you, how much comes back, what entries cost, how often you fall ill
const DD_FRESH=60,DD_TIRE=1.25,DD_RECOVER=.5,DD_REST=10,DD_FEE=1.5,DD_ILL=1.5;
// what's added to every opposing shot: during the second season, and all through the season after it
const DD_FIELD=.04,DD_AFTER=.08,DD_SLOW=2,DD_ADP=6,DD_APART=8; // the last: chemistry lost by being away

const squadHere=()=>onTeam()&&!C.dd; // your team stays home while you're out there
const ddWorn=(q=C)=>!q?.dd&&!!q?.worn&&q.worn===q.season; // the season a second one made harder
const ddEdge=(q=C)=>q?.dd?DD_FIELD:ddWorn(q)?DD_AFTER:0;
const ddRegion=([r,s])=>REGIONS[r].subs[s];
const pathOf=id=>CLASSES[id].path;
// what you can shoot out there: anything open to you from the other three paths
const ddClasses=()=>Object.keys(CLASSES).filter(id=>classOpen(id)&&pathOf(id)!==pathOf(C.cls));
const ddPlaces=()=>REGIONS.flatMap((R,r)=>r===C.reg?[]:R.subs.map((S,s)=>({r,s,S,region:R.name})));
// paid before you go, every week you're there
const ddTrip=lv=>round5(buyIn(FARE[C.tier]*2)*(1+stepUp('fare',lv)));
const ddRent=(q=C)=>round5(FARE[q.tier]*.15*payX(q)*(1+stepUp('fare',ddRegion([q.reg,q.sub]).lv)));
const ddRentAt=lv=>round5(FARE[C.tier]*.15*payX()*(1+stepUp('fare',lv)));
// why it can't be taken at this break, or '' when it can
function ddBlock(){
 if(!C||C.kid!=null||C.jr||C.off||C.reg==null)return'Not now.';
 if(C.worn&&C.worn===C.season-1)return'Not two years running. Take the break, and it’s on offer again next time.';
 if(C.offLast&&C.offLast===C.season-1)return'You’ve had a year away from matches, so there’s no first season to add to.';
 return''}

/* ---------- Choosing it ---------- */
const DD_RULES=()=>[
 'It takes the place of the break. You shoot a second season of 100 days somewhere else in the world, with the same four tour events, optional dates, leagues and away meets.',
 'You shoot a discipline from a different path than the one you’ve just shot.',
 `You land at ${DD_FRESH} freshness, get back half as much each week, and everything tires you more. Illness is likelier.`,
 'You pay the flights up front and rent every week, and any entry fee is half as much again. Your team stays home: no squad time, no dues, and chemistry is a little lower when you’re back.',
 'It’s more prize money, another season tour, more match wins and another shot at your next step up.',
 'The season after is harder: every field is stronger and you recover more slowly.',
 'You can’t do it two years running.'];
const ddRulesHTML=()=>`<ul class="fxlist ddrules">${DD_RULES().map(t=>`<li>${t}</li>`).join('')}</ul>`;
// the page under World: what it is, any time you want to read it
function ddPage(){
 if(isLocked('double'))return lockedDlg('double');
 openDlg(`<h2 id="dt">Double Duty</h2><p class="said">${C.dd?`You’re on it now, in ${ddRegion([C.reg,C.sub]).name}.`:'Offered on the break screen, when a season ends.'}</p>${ddRulesHTML()}${C.dd?'':`<p class="nums">From where you are now, flights run from ${cash(Math.min(...ddPlaces().map(p=>ddTrip(p.S.lv))))} to ${cash(Math.max(...ddPlaces().map(p=>ddTrip(p.S.lv))))}.</p>`}<div class="acts"><button class="alt" id="no" data-esc="1">Back to the season</button></div>`,'no',true);
 secBar('double');on('no',hub)}
// the strip on the break screen
function ddOfferHTML(){
 if(isLocked('double'))return'';const no=ddBlock();
 return `<div class="ddoffer"><div><b>Or skip the break: Double Duty</b><p>${no||'Fly somewhere else and shoot a second season in another discipline. More to win, at a price.'}</p></div>${no?'':'<button type="button" class="alt" id="ddgo">See Double Duty</button>'}</div>`}
const bindDouble=()=>on('ddgo',()=>{audio();playSound('click');ddDlg()});
let ddDraft=null;
function ddDlg(){
 if(!C.brk||ddBlock()){breakDlg();return}
 const places=ddPlaces(),classes=ddClasses();
 if(!ddDraft||ddDraft.season!==C.season)ddDraft={season:C.season,at:`${places[0].r}.${places[0].s}`,cls:classes[0]};
 const D=ddDraft,at=places.find(p=>`${p.r}.${p.s}`===D.at)||places[0];if(!classes.includes(D.cls))D.cls=classes[0];
 const trip=ddTrip(at.S.lv),rent=ddRentAt(at.S.lv),poor=C.money<trip,c=CLASSES[D.cls];
 openDlg(`<h2 id="dt">Double Duty</h2><p>You’ve just shot ${CLASSES[C.cls].name} from ${homeSub().name}. You have ${cash(C.money)}.</p>
 <label class="pick">Where to go <select id="ddwhere">${REGIONS.map((R,r)=>r===C.reg?'':`<optgroup label="${R.name}">${R.subs.map((S,s)=>`<option value="${r}.${s}"${at.r===r&&at.s===s?' selected':''}>${S.name}, ${LEVEL[S.lv].toLowerCase()} field</option>`).join('')}</optgroup>`).join('')}</select></label>
 <label class="pick">What to shoot <select id="ddwhat">${classes.map(id=>`<option value="${id}"${id===D.cls?' selected':''}>${CLASSES[id].name}, ${PATHS[pathOf(id)].name} path</option>`).join('')}</select></label>
 <p class="nums">${at.S.note}. ${c.about}</p>
 <dl class="ddcost"><div><dt>Flights, now</dt><dd>${cash(trip)}</dd></div><div><dt>Rent, each week</dt><dd>${cash(rent)}</dd></div><div><dt>Entry fees, where charged</dt><dd>Half again</dd></div></dl>
 <p class="ddsum">No break. You land tired, your team stays home, and <b>next season is harder</b>.</p>
 ${C.money<trip+rent*4&&!poor?`<p class="nextlock">Money is tight for this. If you can’t cover the rent, you fly home early.</p>`:''}
 <div class="acts"><button class="go" id="ddfly"${poor?' disabled':''}>${poor?`Flights need ${cash(trip)}`:`Fly out, ${cash(trip)}`}</button><button type="button" class="alt" id="ddabout">About ${c.short}</button><button class="alt" id="no" data-esc="1">Back to the break</button></div>
 <details class="ddmore"><summary>Everything that changes</summary>${ddRulesHTML()}</details>`,'no',true);
 $('ddwhere').onchange=e=>{D.at=e.target.value;keepScroll(ddDlg)};
 $('ddwhat').onchange=e=>{D.cls=e.target.value;keepScroll(ddDlg)};
 on('ddabout',()=>{audio();playSound('click');introDlg(D.cls,'Got it',ddDlg,ddDlg)});
 on('no',breakDlg);on('ddfly',ddStart)}
function ddStart(){
 const D=ddDraft;if(!D||!C.brk||C.dd||ddBlock())return;
 const p=ddPlaces().find(q=>`${q.r}.${q.s}`===D.at),cls=D.cls;if(!p||!ddClasses().includes(cls))return;
 const trip=ddTrip(p.S.lv);if(C.money<trip)return;
 C.money-=trip;
 C.dd={home:[C.reg,C.sub],cls:C.cls,prize:C.life.prize,medals:[...C.medals],early:0};
 C.reg=p.r;C.sub=p.s;C.cls=cls;C.picked=C.season;
 C.cal=baseCal(C.season,(worldSeed()^0x5d5d)>>>0);C.day=1;C.week=1;C.done={};C.leagues=[];C.tour={};C.cpts={};C.champs=[];C.teamQ=0;C.teamOut=true;
 C.fresh=DD_FRESH;C.brk=false;C.mark=null;C.deals=[];brkDraft=null;ddDraft=null;
 C.news=`You’ve landed in ${p.S.name}, short of sleep. ${CLASSES[cls].name} it is, until day ${SEASON}.`;
 saveC();playSound('bolt');hub()}

/* ---------- While you're there ---------- */
function ddRentDue(lines){ // every seventh day
 if(!C.dd||C.dd.early)return;
 const r=ddRent();
 if(C.money>=r){C.money-=r;return}
 C.money=0;C.dd.early=1;ddClose();lines.push('You couldn’t cover the rent, so you’re flying home.')}
// nothing left on the calendar, and the last day behind you
function ddClose(){for(const e of C.cal)if(!(e.d in C.done))C.done[e.d]=0;C.day=SEASON+1;C.week=weekOf(C.day)}
const ddBannerHTML=()=>`<div class="nextstep ddnow"><p><b>Double Duty, ${ddRegion([C.reg,C.sub]).name}.</b> Rent ${cash(ddRent())} a week. You tire faster and recover slower.</p><button type="button" class="alt" id="ddhome">Fly home early</button></div>`;
function ddLeaveDlg(){
 openDlg(`<h2 id="dt">Fly home early?</h2><p>You keep what you’ve won, but there’s no season tour prize out here. Next season is still harder.</p>${acts([['yes','Fly home'],['no','Stay']])}`,'no');
 $('no').dataset.esc=1;on('no',hub);on('yes',()=>{C.dd.early=1;ddClose();ddEnd()})}

/* ---------- Coming home ---------- */
function ddEnd(){
 const D=C.dd;if(!D)return;
 const out=ddRegion([C.reg,C.sub]).name,shot=CLASSES[C.cls].name,last=stageOf(),already=C.upAt===C.season;
 const earned=last<5&&!already&&(C.up||(C.tour.me|0)>=UPPTS),up=earned&&upReady();
 if(D.early)C.tour={};
 const hist=C.hist,wrap=seasonWrap();C.hist=hist; // prizes are paid, but the season history counts real seasons only
 const prize=Math.max(0,C.life.prize-D.prize),won=C.medals.map((n,i)=>n-(D.medals[i]|0));
 const chem=C.chem;if(onTeam())C.chem=Math.max(Math.min(C.chem,Math.max(10,floorOf())),C.chem-DD_APART);
 [C.reg,C.sub]=D.home;C.cls=D.cls;C.picked=0;C.dd=null;C.worn=C.season;
 if(up){[C.tier,C.step]=STAGEAT[last+1];C.miss=0;C.upAt=C.season}
 if(!already)C.up=earned&&!up;
 if(!D.early)C.skill.adp=clamp(C.skill.adp+DD_ADP,0,statCap());
 C.week=1;C.day=1;C.done={};C.cal=baseCal();C.leagues=[];C.fresh=85;C.mark=null;
 C.aims=null; // the new season's goals count from today, not from matches shot out there
 C.news=`Home from ${out}. ${up?`You’re now a ${tier().name.toLowerCase()}. `:''}This season will be harder for it.`;
 ensureClub();saveC();go('hub');
 const medals=won.map((n,i)=>n>0?`${plural(n,['gold','silver','bronze'][i])}`:'').filter(Boolean).join(', ');
 openDlg(`<h2 id="dt">${D.early?'Home early':'Double Duty done'}</h2><ul class="log"><li><b>Where</b><span>${out}</span></li><li><b>Shot</b><span>${shot}</span></li><li><b>Total winnings</b><span>${cash(prize)}</span></li>${medals?`<li><b>Medals</b><span>${medals}</span></li>`:''}</ul>${wrap}
 ${onTeam()&&C.chem<chem?`<p>Your squad trained without you. Chemistry is down to ${C.chem}.</p>`:''}
 ${D.early?'':`<p>Living out of a bag has its uses: Adaptability +${DD_ADP}.</p>`}
 <p>${up?`<b>Step up.</b> You’re now a ${tier().name.toLowerCase()}. ${tier().what}`:C.up&&!already?goalText():''}</p>
 <p><b>The season ahead is harder.</b> Every field is stronger and you recover more slowly, with no break behind you.</p>
 ${acts([['go',`Start season ${C.season}`]])}`,'go');
 on('go',hub)}

/* ---------- The save fields that belong here ---------- */
function ddOf(o){
 const int=(v,a,b,d=a)=>Math.round(num(v,a,b,d)),q=o.dd;
 const dd=q&&typeof q==='object'&&Array.isArray(q.home)&&o.reg!=null?{home:[int(q.home[0],0,4),int(q.home[1],0,3)],cls:q.cls in CLASSES?q.cls:'ar10',prize:int(q.prize,0,1e9),medals:[0,1,2].map(i=>int(q.medals?.[i],0,999)),early:q.early?1:0}:null;
 return {dd,worn:int(o.worn,0,9999),upAt:int(o.upAt,0,9999)}}
