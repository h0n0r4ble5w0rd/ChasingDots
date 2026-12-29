// The break: a season is 100 days, and you choose what happens in the other 265
const BREAKDAYS=365-SEASON;
// a gain that gets harder to come by the better you already are
const grown=(v,base,cap)=>clamp(v+base*Math.max(.12,1-v/(cap+8)),0,cap);
const breakSkills=()=>Object.keys(SKILL),breakAdv=()=>Object.keys(ADV).filter(unlocked);
function trainAll(base){
 for(const k of ORDER)C.stats[k]=grown(C.stats[k],base*traitTrain(k),statCap());
 for(const k of breakSkills())C.skill[k]=grown(C.skill[k],base,statCap());
 for(const k of breakAdv())C.adv[k]=grown(C.adv[k],base,statCap());
 for(const k in SOC)C.soc[k]=grown(C.soc[k],base/3*traitTrain(k),100)}
function rust(stats,skills=0){
 for(const k of ORDER)C.stats[k]=Math.max(1,C.stats[k]-stats);
 if(skills)for(const k of breakSkills())C.skill[k]=Math.max(1,C.skill[k]-skills)}
// the break is planned in two halves, so each pick is worth a bit over half of a whole one
const HALF=.6,HALFDAYS=[Math.floor(BREAKDAYS/2),Math.ceil(BREAKDAYS/2)];
const coachWage=()=>round5(WAGE()*10*HALF),jobPay=()=>round5(WAGE()*25*HALF),campCost=()=>round5(CAMP[C.tier]*3*HALF),clubCost=()=>round5([60,150,350,700][C.tier]*HALF),showPay=()=>round5([80,200,500,1100][C.tier]*(.5+soc('charm')/100)*HALF),tripCost=()=>[50,110,280,600][C.tier];
const tiredOut=n=>C.fresh=clamp(C.fresh-n,0,100);
// somewhere you haven't been, a different one each half. Until travel opens it stays in your own region
function holidayPlace(n){
 const all=places().filter(p=>farness(p.id)&&(!isLocked('travel')||p.reg===C.reg)),fresh=all.filter(p=>!C.pass[p.id]),L=fresh.length>n?fresh:all;
 return L[(C.season*7+n)%L.length]}

const BREAKS=[
 {id:'light',name:'Light training',icon:'b',gain:()=>'A little on every stat',note:()=>'Costs nothing',run:()=>trainAll(3*HALF)},
 {id:'medium',name:'Hard training',icon:'e',gain:()=>'Twice as much on every stat',note:()=>'You start the season 18 freshness down',run:()=>{trainAll(6*HALF);tiredOut(18)}},
 {id:'kit',name:'Rebuild your kit',icon:'shop',gain:()=>'2 free upgrades to your own equipment, to pick in the Shop',note:()=>'1 off every proficiency and skill while you tinker',
  run:()=>{rust(1,1);C.vouchers+=2;return 'Two free upgrades are waiting under Gear, then Shop.'}},
 {id:'junior',name:'Coach the juniors',icon:'intel',gain:()=>`Intel, Charm and Adaptability, a touch on the rest, and ${cash(coachWage())}`,note:()=>'No serious practice of your own',
  run:()=>{C.soc.intel=grown(C.soc.intel,9*HALF,100);C.soc.charm=grown(C.soc.charm,7*HALF,100);C.skill.adp=grown(C.skill.adp,8*HALF,statCap());C.skill.vis=grown(C.skill.vis,3*HALF,statCap());for(const k of ORDER)C.stats[k]=grown(C.stats[k],HALF,statCap());C.money+=coachWage()}},
 {id:'job',name:'Full-time job',icon:'work',gain:()=>`${cash(jobPay())} in the bank`,note:()=>'Your proficiencies slip a little, and you start 9 freshness down',
  run:()=>{rust(HALF);C.money+=jobPay();tiredOut(9)}},
 {id:'altitude',name:'Altitude camp',icon:'peak',gain:()=>`Big gains in Breathing${unlocked('ski')?', Efficiency and Skiing':' and Efficiency'}`,cost:()=>campCost(),note:()=>`${cash(campCost())}, and you start 15 freshness down`,
  run:()=>{C.stats.b=grown(C.stats.b,10*HALF,statCap());C.stats.e=grown(C.stats.e,10*HALF,statCap());if(unlocked('ski'))C.adv.ski=grown(C.adv.ski,10*HALF,statCap());tiredOut(15)}},
 {id:'tour',name:'Sponsor tour',icon:'charm',when:()=>!isLocked('sponsors'),gain:()=>`Charm, ${cash(showPay())} in appearance fees and two sponsorship offers`,note:()=>'Your proficiencies slip a little',
  run:()=>{const fee=showPay();rust(HALF);C.soc.charm=grown(C.soc.charm,11*HALF,100);C.money+=fee;const n=findDeals(2);return n?`${plural(n,'sponsorship offer')} waiting under People, then Sponsors.`:''}},
 {id:'club',name:'Camp with your club',icon:'team',when:onTeam,gain:()=>'Team chemistry up 15, stronger teammates, steadier nerves',cost:()=>clubCost(),note:()=>`${cash(clubCost())} toward the camp`,
  run:()=>{C.chem=clamp(C.chem+15,0,100);C.squad.forEach(q=>q.k=clamp(q.k+4*HALF,30,98));C.stats.s=grown(C.stats.s,6*HALF,statCap());trainAll(1.5*HALF)}},
 {id:'home',name:'Time at home',icon:'rest',gain:()=>'4 extra freshness every seven days all next season, and calmer nerves',note:()=>'Nothing gets trained',
  run:()=>{C.rested=C.season;C.stats.s=grown(C.stats.s,3*HALF,statCap())}},
 {id:'holiday',name:'Holiday away',icon:'world',gain:n=>`A week or two at ${holidayPlace(n).name}: a passport stamp, Adaptability, Charm and calmer nerves`,cost:()=>tripCost(),note:()=>`${cash(tripCost())} for the trip`,
  run:n=>{const p=holidayPlace(n);C.stats.s=grown(C.stats.s,4*HALF,statCap());C.soc.charm=grown(C.soc.charm,5*HALF,100);C.skill.adp=grown(C.skill.adp,6*HALF,statCap());
   return {land:p.id,html:stampPassport({place:p.id},99)}}}];

/* ---------- Planning it ---------- */
let brkDraft=null;
const breakList=()=>BREAKS.filter(b=>!b.when||b.when());
const breakCost=id=>BREAKS.find(q=>q.id===id)?.cost?.()||0;
// what's still in your pocket for one half, given what the other one costs
const sparePurse=slot=>C.money-breakCost(brkDraft.pick[1-slot]);
function breakDlg(){
 if(!brkDraft||brkDraft.season!==C.season)brkDraft={season:C.season,pick:[null,null],at:0};
 const D=brkDraft,list=breakList(),name=id=>list.find(q=>q.id===id)?.name,ready=D.pick.every(name);
 openDlg(`<h2 id="dt">The break</h2><p>The season takes ${SEASON} days, which leaves ${BREAKDAYS} before season ${C.season}. Pick one thing for each half. The same one twice is fine. You have ${cash(C.money)}.</p>
 <div class="halves"><div>${D.pick.map((id,i)=>`<button type="button" data-half="${i}" aria-pressed="${D.at===i}"><span>${i?'Second':'First'} ${HALFDAYS[i]} days</span><b>${name(id)||'Pick below'}</b></button>`).join('')}</div><button class="go" id="bgo"${ready?'':' disabled'}>Spend the break</button></div>
 <div class="cards breaks">${list.map(b=>{const poor=breakCost(b.id)>sparePurse(D.at),n=D.pick.filter(x=>x===b.id).length;return `<article class="card${poor?' locked':n?' mine':''}">${ic(b.icon)}<div class="who"><h3>${b.name}</h3>${n?`<span>${n>1?'Both halves':D.pick[0]===b.id?'First half':'Second half'}</span>`:''}</div><p class="perk">${b.gain(D.at)}.</p><p class="nums">${b.note()}.</p><footer><button class="${poor?'alt':'go'}" data-br="${b.id}" aria-label="${b.name}"${poor?' disabled':''}>${poor?`You need ${cash(breakCost(b.id))}`:`Use for the ${D.at?'second':'first'} half`}</button></footer></article>`}).join('')}</div>`,null,true);
 $('dlg').querySelectorAll('[data-br]').forEach(el=>el.onclick=()=>{audio();playSound('click');D.pick[D.at]=el.dataset.br;const other=1-D.at;if(!D.pick[other])D.at=other;keepScroll(breakDlg)});
 $('dlg').querySelectorAll('[data-half]').forEach(el=>el.onclick=()=>{audio();D.at=+el.dataset.half;keepScroll(breakDlg)});
 on('bgo',takeBreak)}
function takeBreak(){
 const D=brkDraft;if(!D||!C.brk)return;
 const chosen=D.pick.map(id=>breakList().find(q=>q.id===id));
 if(chosen.some(b=>!b)||D.pick.reduce((a,id)=>a+breakCost(id),0)>C.money)return;
 const was=snap(),out=[];C.deals=[];
 chosen.forEach((b,i)=>{C.money-=breakCost(b.id);const r=b.run(i)||'';out.push({b,r})});
 C.brk=false;C.mark=null;brkDraft=null;saveC(); // the break doesn’t eat into next season’s limit
 playSound('bolt');
 const lands=out.filter(q=>q.r.land);
 openDlg(`<h2 id="dt">${BREAKDAYS} days later</h2>${lands.map(q=>`<canvas class="postcard" data-pc="${q.r.land}" aria-label="A postcard from ${esc(placeOf(q.r.land).name)}" role="img"></canvas>`).join('')}<ul class="log">${out.map(({b,r},i)=>`<li><b>${i?'Then':'First'}</b><span>${b.name}</span></li>`).join('')}</ul>${out.map(q=>q.r.html||(q.r?`<p><b>${q.r}</b></p>`:'')).join('')}${changesHTML(changes(was))}${acts([['go',`Start season ${C.season}`]])}`,'go');
 $('dlg').querySelectorAll('[data-pc]').forEach(cv=>postcard(cv,cv.dataset.pc));on('go',hub)}
