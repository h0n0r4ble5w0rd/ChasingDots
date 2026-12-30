// Foreign ranges: meets you travel to, what each place does to a shooter, and the stamps you collect

/* Each place asks something different of you. k runs 0 to 1: how much of it you feel */
const COND={
 thin:{name:'Thin air',text:'Held breath runs out sooner',fx:(F,k)=>{F.window*=1-.22*k;F.cycle*=1-.1*k}},
 heat:{name:'Heat',text:'Arms tire faster and recover slower',fx:(F,k)=>{F.drain*=1+.55*k;F.recover*=1-.22*k}},
 glare:{name:'Glare',text:'Your pulse shows more in the sights',fx:(F,k)=>{F.pulse*=1+.8*k}},
 damp:{name:'Humidity',text:'The sights are slow to settle',fx:(F,k)=>{F.settle*=1+.7*k;F.drain*=1+.15*k}},
 chill:{name:'Cold',text:'More sway, breathing and held',fx:(F,k)=>{F.wobble*=1+.2*k;F.held*=1+.14*k}},
 gusts:{name:'Sea and plain winds',text:'Stronger wind outdoors, draughts indoors',fx:(F,k)=>{F.held*=1+.09*k},wind:k=>1+.4*k},
 crowd:{name:'Big, loud crowds',text:'Pressure hits harder',fx:(F,k)=>{F.nerve*=1+.28*k}}};
const CONDOF={pacific:'gusts',rockies:'thin',lakes:'chill',appalachia:'damp',caribbean:'glare',andes:'thin',brazil:'damp',pampas:'gusts',fjord:'chill',alps:'crowd',danube:'crowd',med:'gusts',
 desert:'heat',gulf:'heat',savanna:'glare',cape:'gusts',eastasia:'crowd',india:'crowd',karst:'damp',oceania:'gusts'};

let placeList=null; // REGIONS loads with the career, so the list is built when first asked for
const places=()=>placeList||=REGIONS.flatMap((r,i)=>r.subs.map((s,j)=>({id:landOf(s),reg:i,sub:j,name:s.name,region:r.name,where:s.where,lv:s.lv})));
const placeOf=id=>places().find(p=>p.id===id);
// how foreign a place is to you: home not at all, elsewhere on your own continent half, abroad fully
const farness=id=>{const p=placeOf(id);return !p||C.reg==null||p.reg===C.reg&&p.sub===C.sub?0:p.reg===C.reg?.5:1};
const adaptCut=(q=C)=>Math.min(.8,effStat('adp',q)/130);
const condK=(id,F)=>farness(id)*(1-adaptCut())*(F?.local??1);
// the line in a foreign country: its own conditions, felt less the more you've travelled
function abroad(id,F){const c=id&&COND[CONDOF[id]],k=c?condK(id,F):0;if(!k)return {F,wind:1};const o={...F};c.fx(o,k);return {F:o,wind:c.wind?c.wind(k):1}}
const condHTML=id=>{const c=COND[CONDOF[id]],f=farness(id);return !f?'<span>Home. Nothing catches you out here.</span>':`<span><b>${c.name}.</b> ${c.text}. You’d feel ${Math.round(condK(id,feel())*100)}% of it.</span>`};

/* ---------- Away meets ---------- */
// a squad shooter clears roughly $4,000 a season and a world circuit one $10,000: abroad is about a quarter of that
const FARE=[60,110,500,1300],HOP=[.3,1,2.2];
// what each step up in a region's level is worth, counted from level 1: the purse, the fare and how good the field is
const STEP={prize:.15,fare:.25,field:.05},stepUp=(k,lv)=>STEP[k]*(lv-1);
// every field has an Overall: the usual one for your stage, higher at a stronger venue or up the circuit. 5% more
// Overall is .05 more on every shot, or a race time 1% quicker
const FIELDOVR=[30,50,70,100,125,160],RACEGAIN=.2;
const fieldOvr=ev=>Math.round(FIELDOVR[stageOf()]*(1+(ev.edge||0)+sceneEdge()));
const travelFee=p=>round5(buyIn(round5(FARE[C.tier]*HOP[farness(p.id)*2]))*(1+stepUp('fare',p.lv)));
const jetLag=p=>Math.round(farness(p.id)*26*(1-adaptCut()));
function awayEvent(p){const base=tier().ev[12],far=farness(p.id),top=base.prize[0]*(.67+.4*far)*(1+stepUp('prize',p.lv));
 return {kind:'away',place:p.id,land:p.id,name:`${p.name} open`,n:tier().ev[9].n,field:14+2*C.tier,bouts:2,len:p.lv>=4?3:2,trip:farness(p.id)?1:0,avg:tier().ev[9].avg-.22+sceneEdge(),edge:stepUp('field',p.lv),press:.42+.09*C.tier+.03*(p.lv-3),venue:['hall','club','arena','world'][Math.min(3,Math.max(C.tier,p.lv>3?1:0))],
  fee:travelFee(p),lag:jetLag(p),prize:[1,.6,.35].map(x=>pays(round5(top*x))),host:`${p.name}, ${p.region}`}}
const stamps=(q=C)=>Object.keys(q.pass||{}).length,medalsAway=(q=C)=>Object.values(q.pass||{}).filter(v=>v>0&&v<=3).length;
/* Milestones for the passport: ranges visited, and ranges where you reached the podium */
const PASSPORT=[
 {id:'v3',need:3,of:stamps,text:'Visit 3 ranges',cash:150,adp:4},
 {id:'v8',need:8,of:stamps,text:'Visit 8 ranges',cash:500,adp:6},
 {id:'v14',need:14,of:stamps,text:'Visit 14 ranges',cash:1500,adp:8},
 {id:'v20',need:20,of:stamps,text:'Visit all 20 ranges',cash:5000,adp:12},
 {id:'p5',need:5,of:medalsAway,text:'Reach the podium at 5 ranges',cash:1200,adp:6},
 {id:'p12',need:12,of:medalsAway,text:'Reach the podium at 12 ranges',cash:6000,adp:10}];
function stampPassport(ev,place){const was=C.pass[ev.place];C.pass[ev.place]=was&&was<place?was:place;const out=[];
 for(const m of PASSPORT)if(!C.claimed.includes(m.id)&&m.of()>=m.need){C.claimed.push(m.id);C.money+=pays(m.cash);trainSkill('adp',m.adp);out.push(`Passport: ${m.text.toLowerCase()}. ${cash(pays(m.cash))} and Adaptability up.`)}
 return `<p><b>${was?'Passport updated':'New stamp in your passport'}.</b> ${plural(stamps(),'range')} of 20 visited.${out.length?' '+out.join(' '):''}</p>`}

let awayReg=null;
function travelDlg(reg=awayReg??C.reg??0){
 if(isLocked('travel'))return lockedDlg('travel');
 awayReg=reg;const free=freeDays(),list=places().filter(p=>p.reg===reg);
 openDlg(`<h2 id="dt">Away meets</h2><p class="purse">You have <b>${cash(C.money)}</b></p><p>A meet takes two or three days, plus a day’s travel each way to another range. Each level up in a field pays ${STEP.prize*100}% more, costs ${STEP.fare*100}% more to reach and is rated ${STEP.field*100}% higher. You have ${plural(free,'free day')}. Abroad, the conditions work against you until your Adaptability catches up.</p>
 <fieldset aria-label="Region">${REGIONS.map((q,i)=>`<button type="button" class="word" data-reg="${i}" aria-pressed="${i===reg}">${q.name}</button>`).join('')}</fieldset>
 <div class="cards places">${list.map(p=>{const e=awayEvent(p),lag=jetLag(p),got=C.pass[p.id],days=e.len+2*e.trip,busy=days>free;return `<article class="card place${got?' mine':''}"><canvas data-pc="${p.id}" aria-hidden="true"></canvas><div class="who"><h3>${p.name}</h3><span>${LEVEL[p.lv]} field, Overall ${fieldOvr(e)}. Winner takes ${cash(e.prize[0])}</span></div><p class="perk">${condHTML(p.id)}</p><p class="nums">Shot at ${esc(rangeFor(p.id))}. ${plural(days,'day')} away. ${lag?`Costs ${lag} freshness on the way. `:''}${got?got<99?`Best here: ${ordinal(got)}.`:'Visited on holiday.':'Not visited.'}</p><footer><span>${e.fee?cash(e.fee):'Free'}</span><button class="${busy||C.money<e.fee?'alt':'go'}" data-go="${p.id}" aria-label="Travel to the ${p.name} open"${busy||C.money<e.fee?' disabled':''}>${farness(p.id)?'Travel':'Shoot'}</button></footer></article>`}).join('')}</div>
 <h3>Passport, ${stamps()} of 20</h3><ul class="fxlist">${PASSPORT.map(m=>`<li class="${C.claimed.includes(m.id)?'':'off'}">${m.text}: ${cash(pays(m.cash))} and Adaptability${C.claimed.includes(m.id)?' <b>done</b>':` <b>${Math.min(m.of(),m.need)} of ${m.need}</b>`}</li>`).join('')}</ul>${acts([['no','Back to the season']])}`,'no',true);
 $('no').dataset.esc=1;secBar('travel');on('no',hub);
 $('dlg').querySelectorAll('[data-pc]').forEach(cv=>postcard(cv,cv.dataset.pc));
 $('dlg').querySelectorAll('[data-reg]').forEach(b=>b.onclick=()=>{audio();keepScroll(()=>travelDlg(+b.dataset.reg))});
 $('dlg').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{audio();const e=awayEvent(placeOf(b.dataset.go));if(C.money>=e.fee)enter(e)})}
function awayOf(o){const P=o.pass&&typeof o.pass==='object'?o.pass:{};
 return {pass:Object.fromEntries(Object.entries(P).filter(([k])=>places().some(p=>p.id===k)).map(([k,v])=>[k,Math.round(num(v,0,99,0))])),claimed:PASSPORT.map(m=>m.id).filter(id=>Array.isArray(o.claimed)&&o.claimed.includes(id))}}
ICON.travel='M2 16l8-3V6a2 2 0 0 1 4 0v7l8 3v2l-8-1-1 3 3 2H8l3-2-1-3-8 1z';
