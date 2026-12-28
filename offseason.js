// The break: a season is 100 days, and you choose what happens in the other 265
const BREAKDAYS=365-SEASON;
// a gain that gets harder to come by the better you already are
const grown=(v,base,cap)=>clamp(v+base*Math.max(.12,1-v/(cap+8)),0,cap);
const breakSkills=()=>Object.keys(SKILL),breakAdv=()=>Object.keys(ADV).filter(unlocked);
function trainAll(base){
 for(const k of ORDER)C.stats[k]=grown(C.stats[k],base,statCap());
 for(const k of breakSkills())C.skill[k]=grown(C.skill[k],base,statCap());
 for(const k of breakAdv())C.adv[k]=grown(C.adv[k],base,statCap());
 for(const k in SOC)C.soc[k]=grown(C.soc[k],base/3,100)}
function rust(stats,skills=0){
 for(const k of ORDER)C.stats[k]=Math.max(1,C.stats[k]-stats);
 if(skills)for(const k of breakSkills())C.skill[k]=Math.max(1,C.skill[k]-skills)}
const coachWage=()=>WAGE()*10,jobPay=()=>WAGE()*25,campCost=()=>CAMP[C.tier]*3,clubCost=()=>[60,150,350,700][C.tier],showPay=()=>round5([80,200,500,1100][C.tier]*(.5+soc('charm')/100));

const BREAKS=[
 {id:'light',name:'Light training',icon:'b',gain:()=>'A little on every stat',cost:()=>'Nothing. You start the season fresh',run:()=>trainAll(3)},
 {id:'medium',name:'Medium training',icon:'e',gain:()=>'Twice as much on every stat',cost:()=>'You start the season at 70 freshness',run:()=>{trainAll(6);C.fresh=70}},
 {id:'kit',name:'Rebuild your kit',icon:'shop',gain:()=>'3 free upgrades to your own equipment, to pick in the Shop',cost:()=>'You get rusty: 2 off every proficiency and skill',
  run:()=>{rust(2,2);C.vouchers+=3;return 'Three free upgrades are waiting under Gear, then Shop.'}},
 {id:'junior',name:'Coach the juniors',icon:'intel',gain:()=>`Plenty of Intel, Charm and Adaptability, a touch on the rest, and ${cash(coachWage())}`,cost:()=>'No work on your own kit or serious practice',
  run:()=>{C.soc.intel=grown(C.soc.intel,9,100);C.soc.charm=grown(C.soc.charm,7,100);C.skill.adp=grown(C.skill.adp,8,statCap());C.skill.vis=grown(C.skill.vis,3,statCap());for(const k of ORDER)C.stats[k]=grown(C.stats[k],1,statCap());C.money+=coachWage()}},
 {id:'job',name:'Full-time job',icon:'work',gain:()=>`${cash(jobPay())} in the bank`,cost:()=>'1 off every proficiency, and you start at 85 freshness',
  run:()=>{rust(1);C.money+=jobPay();C.fresh=85}},
 {id:'altitude',name:'Altitude camp',icon:'peak',gain:()=>`Big gains in Breathing${unlocked('ski')?', Efficiency and Skiing':' and Efficiency'}`,cost:()=>`${cash(campCost())}, and you start at 75 freshness`,lock:()=>C.money<campCost()?`You need ${cash(campCost())}`:'',
  run:()=>{C.money-=campCost();C.stats.b=grown(C.stats.b,10,statCap());C.stats.e=grown(C.stats.e,10,statCap());if(unlocked('ski'))C.adv.ski=grown(C.adv.ski,10,statCap());C.fresh=75}},
 {id:'tour',name:'Sponsor tour',icon:'charm',gain:()=>`A lot of Charm, ${cash(showPay())} in appearance fees and three sponsorship offers`,cost:()=>'1 off every proficiency',
  run:()=>{const fee=showPay();rust(1);C.soc.charm=grown(C.soc.charm,11,100);C.money+=fee;C.deals=[];const n=findDeals(3);return `${plural(n,'sponsorship offer')} waiting under People, then Sponsors.`}},
 {id:'club',name:'Camp with your club',icon:'team',when:onTeam,gain:()=>'Team chemistry up 25, stronger teammates, steadier nerves',cost:()=>`${cash(clubCost())} toward the camp`,lock:()=>C.money<clubCost()?`You need ${cash(clubCost())}`:'',
  run:()=>{C.money-=clubCost();C.chem=clamp(C.chem+25,0,100);C.squad.forEach(q=>q.k=clamp(q.k+4,30,98));C.stats.s=grown(C.stats.s,6,statCap());trainAll(1.5)}},
 {id:'home',name:'Time at home',icon:'rest',gain:()=>'4 extra freshness every seven days all next season, and calmer nerves',cost:()=>'Nothing gets trained',
  run:()=>{C.rested=C.season;C.stats.s=grown(C.stats.s,3,statCap())}}];

function breakDlg(){
 const list=BREAKS.filter(b=>!b.when||b.when());
 openDlg(`<h2 id="dt">The break</h2><p>The season takes ${SEASON} days. That leaves ${BREAKDAYS} before season ${C.season} starts, and how you spend them is up to you. You have ${cash(C.money)}.</p>
 <div class="cards breaks">${list.map(b=>{const lock=b.lock?.()||'';return `<article class="card${lock?' locked':''}">${ic(b.icon)}<div class="who"><h3>${b.name}</h3></div><p class="perk">${b.gain()}.</p><p class="nums">${b.cost()}.</p><footer><button class="${lock?'alt':'go'}" data-br="${b.id}" aria-label="${b.name}"${lock?' disabled':''}>${lock||'Choose'}</button></footer></article>`}).join('')}</div>`,null,true);
 $('dlg').querySelectorAll('[data-br]').forEach(el=>el.onclick=()=>{audio();takeBreak(el.dataset.br)})}
function takeBreak(id){
 const b=BREAKS.find(q=>q.id===id);if(!b||!C.brk||b.lock?.())return;
 const was=snap(),extra=b.run()||'';C.brk=false;C.mark=null;saveC(); // the break doesn’t eat into next season’s limitplaySound('bolt');
 openDlg(`<h2 id="dt">${BREAKDAYS} days later</h2><p>${b.name}.${extra?` <b>${extra}</b>`:''}</p>${changesHTML(changes(was))}${acts([['go',`Start season ${C.season}`]])}`,'go');on('go',hub)}
