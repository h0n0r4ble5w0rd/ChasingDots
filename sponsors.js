// Sponsors: offers come to you or you go looking, and Charm and mastery decide how many you can carry at once
const SPONSORLEVEL=[ // weekly pay before your level of competition and your Charm are counted, and the Charm it takes to be asked
 {name:'Local',charm:0,pay:12},{name:'Regional',charm:35,pay:22},{name:'National',charm:60,pay:38},{name:'Global',charm:80,pay:55}];
const BRANDS=[
 ['Fernhill Bakery','Corner Hardware','Brookside Dairy','The Old Mill Café','Harper’s Garage','Elm Street Opticians','Plum Lane Grocers','Barley Mow Inn','Tinker’s Cycles','Marigold Florists','Cobblestone Books','Two Ducks Diner','Greenway Feed Store','Ashby Pharmacy'],
 ['Ridgeline Outfitters','Kestrel Triggers','Twin Rivers Credit Union','Pinecrest Coffee','Lantern Print Works','Highfield Motors','Stonegate Builders','Harbourline Ferries','Copperfield Brewing','Northgate Savings','Wrenfield Dental','Bluebell Creameries','Anvil Tool Supply'],
 ['Glacier Pellets','Brass & Birch Optics','Northwind Ski Wax','Meridian Rail','Falcon Insurance','Summit Spring Water','Ironwood Stocks','Halcyon Health','Cardinal Freight','Sable Outerwear','Beacon Mutual','Tallgrass Foods'],
 ['Aurora Airlines','Vantage Watches','Polaris Sportswear','Helios Energy','Atlas Optical Group','Zenith Motors','Orion Telecom','Solstice Bank','Cirrus Computing','Regent Hotels','Kitebird Airways','Monarch Athletics']];
const SLOTCHARM=[0,25,40,55,70,85,100],SLOTSTARS=[8,16,25]; // one slot each. All ten take full Charm and every mastery star
const MAXDEALS=6;
const sponsorSlots=()=>SLOTCHARM.filter(v=>soc('charm')>=v).length+SLOTSTARS.filter(v=>mastery()>=v).length;
const sponsorPay=()=>round5(C.sponsors.reduce((a,s)=>a+s.pay,0)*(1+.06*tu('press')));

function makeDeal(){
 if(isLocked('sponsors'))return null;
 const taken=new Set([...C.sponsors,...C.deals].map(s=>s.n)),c=soc('charm'),open=SPONSORLEVEL.map((q,i)=>i).filter(i=>c>=SPONSORLEVEL[i].charm&&(i<3||C.medals.some(Boolean))&&BRANDS[i].some(n=>!taken.has(n)));
 if(!open.length||C.deals.length>=MAXDEALS)return null;
 // the best you can attract turns up most often
 const lv=Math.random()<.5?open.at(-1):anyOf(open),n=anyOf(BRANDS[lv].filter(n=>!taken.has(n)));
 const base=SPONSORLEVEL[lv].pay*PAYCUT*[1,1.6,2.6,3.6][C.tier]*(1+Math.max(0,c-30)/150),kind=anyOf(['steady','steady','results','signing']);
 const d={n,lv,kind,left:8+Math.floor(Math.random()*13),open:4,pay:round5(base*{steady:1,results:.6,signing:.5}[kind]),sign:round5(kind==='signing'?base*7:base),bonus:kind==='results'?round5(base*5):0};
 C.deals.push(d);return d}
const findDeals=k=>{let n=0;while(n<k&&makeDeal())n++;return n};
function sponsorTick(lines){ // every seventh day
 for(const s of C.sponsors){C.money+=s.pay;s.left--}
 for(const s of C.sponsors)if(s.left<=0)lines.push(`Your ${s.n} deal has run out.`);
 C.sponsors=C.sponsors.filter(s=>s.left>0);
 for(const d of C.deals)d.open--;C.deals=C.deals.filter(d=>d.open>0);
 if(Math.random()<.08+soc('charm')/500&&C.sponsors.length<sponsorSlots()&&C.deals.length<3){const d=makeDeal();if(d)lines.push(`${d.n} have made you a sponsorship offer.`)}}
// a place on the podium pays any results bonus, and gets you noticed
function sponsorResult(place){
 const bonus=C.sponsors.reduce((a,s)=>a+s.bonus,0);C.money+=bonus;C.life.prize+=bonus;
 let found=null;if(Math.random()<[.6,.45,.3][place-1])found=makeDeal();
 return [bonus&&`Your sponsors paid ${cash(bonus)} in podium bonuses.`,found&&`${found.n} saw that and made you an offer.`].filter(Boolean).join(' ')}

/* ---------- The page ---------- */
const dealTerms=d=>[`${cash(d.pay)} a week for ${plural(d.left,'week')}`,d.sign&&`${cash(d.sign)} on signing`,d.bonus&&`${cash(d.bonus)} for every top-3 finish`].filter(Boolean).join(', ');
function sponsorDlg(){
 if(isLocked('sponsors'))return lockedDlg('sponsors');
 const slots=sponsorSlots(),held=C.sponsors.length,c=soc('charm'),stars=mastery(),days=daysOf(actOf('pitch'),1),lock=actOf('pitch').lock()||(days>freeDays()?`You need ${plural(days,'free day')} to go looking.`:'');
 const offers=C.deals.map((d,i)=>`<div><div><b>${d.n}</b><span>${SPONSORLEVEL[d.lv].name}, open for ${plural(d.open,'more week')}</span></div><div><span>${dealTerms(d)}</span></div><div class="pair"><button class="${held<slots?'go':'alt'}" data-sign="${i}" aria-label="Sign with ${d.n}"${held<slots?'':' disabled'}>Sign</button><button class="alt" data-pass="${i}" aria-label="Turn down ${d.n}">Pass</button></div></div>`).join('');
 const mine=C.sponsors.map((s,i)=>`<div><div><b>${s.n}</b><span>${SPONSORLEVEL[s.lv].name}</span></div><div><span>${cash(s.pay)} a week, ${plural(s.left,'week')} left${s.bonus?`, ${cash(s.bonus)} for every top-3 finish`:''}</span></div><div class="pair"><button class="alt" data-drop="${i}" aria-label="End the deal with ${s.n}">End</button></div></div>`).join('');
 const next=[...SLOTCHARM.slice(1).map(v=>[`Charm ${v}`,c>=v]),...SLOTSTARS.map(v=>[`${v} mastery stars`,stars>=v])];
 openDlg(`<h2 id="dt">Sponsors</h2><p class="purse">You have <b>${cash(C.money)}</b></p>
 <div class="slots" role="img" aria-label="${held} of ${slots} slots filled, 10 at the most">${Array.from({length:10},(_,i)=>`<i class="${i<held?'on':i<slots?'':'shut'}"></i>`).join('')}</div>
 <p>${held} of ${plural(slots,'slot')} filled${held?`, paying ${cash(sponsorPay())} a week`:''}. More Charm brings more and better offers.</p>
 ${lock?`<p class="lock">${lock}</p>`:''}<div class="acts"><button class="go" id="seek"${lock?' disabled':''}>Seek sponsors, ${plural(days,'day')}</button></div>
 <h3>Offers</h3>${offers?`<div class="kit deals">${offers}</div>${held>=slots?'<p class="lock">Your slots are full. End a deal or raise your Charm to sign another.</p>':''}`:'<p>No offers right now. Go looking, or get on a podium.</p>'}
 ${mine?`<h3>Your sponsors</h3><div class="kit deals">${mine}</div>`:''}
 <h3>More slots</h3><ul class="fxlist">${next.map(([t,got])=>`<li class="${got?'':'off'}">${t}${got?' <b>open</b>':''}</li>`).join('')}</ul>
 ${acts([['no','Back']])}`,'no',true);
 $('no').dataset.esc=1;secBar('sponsors');on('no',hub);on('seek',()=>sessionDlg('pitch'));
 const act=(attr,f)=>$('dlg').querySelectorAll(`[${attr}]`).forEach(b=>b.onclick=()=>{audio();f(+b.getAttribute(attr));saveC();keepScroll(sponsorDlg)});
 act('data-sign',i=>{const d=C.deals[i];if(!d||C.sponsors.length>=sponsorSlots())return;C.deals.splice(i,1);C.money+=d.sign;C.sponsors.push({n:d.n,lv:d.lv,pay:d.pay,left:d.left,bonus:d.bonus});C.life.signed++;playSound('cheer')});
 act('data-pass',i=>{C.deals.splice(i,1);playSound('click')});
 $('dlg').querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{audio();const i=+b.dataset.drop,s=C.sponsors[i];
  const fee=Math.min(C.money,s.pay);openDlg(`<h2 id="dt">End the ${s.n} deal?</h2><p>You give up ${cash(s.pay)} a week for ${plural(s.left,'week')}.</p><p>Walking out early costs ${fee?`one week’s pay, ${cash(fee)}, and `:''}a little Charm.</p>${acts([['yes','End the deal'],['no','Keep it']])}`,'no');$('no').dataset.esc=1;on('no',sponsorDlg);on('yes',()=>{C.sponsors.splice(i,1);C.money-=fee;gainSoc('charm',-1);saveC();sponsorDlg()})})}
// the note on the home screen while offers are waiting
const dealsHTML=()=>C.deals.length&&C.sponsors.length<sponsorSlots()?`<div class="offer"><div><b>${C.deals.length===1?`${C.deals[0].n} want to sponsor you`:`${C.deals.length} sponsorship offers`}</b><span>${C.sponsors.length} of ${plural(sponsorSlots(),'slot')} filled.</span></div><button class="go" id="seedeals">${C.deals.length===1?'See the offer':'See the offers'}</button></div>`:'';

function sponsorsOf(o){ // a save may come from a pasted code
 const int=(v,a,b,d=a)=>Math.round(num(v,a,b,d)),all=BRANDS.flat();
 const clean=(q,offer)=>{const n=String(q?.n||'').slice(0,30);if(!all.includes(n))return null;const lv=BRANDS.findIndex(L=>L.includes(n)),out={n,lv,pay:int(q.pay,0,600),left:int(q.left,1,30),bonus:int(q.bonus,0,3000)};
  return offer?{...out,kind:['steady','results','signing'].includes(q.kind)?q.kind:'steady',open:int(q.open,1,8),sign:int(q.sign,0,5000)}:out};
 const old=o.sponsor&&o.sponsor.left>0?[{n:o.sponsor.n,pay:o.sponsor.pay,left:o.sponsor.left}]:[]; // the single sponsor of earlier saves
 const list=(L,offer,max)=>(Array.isArray(L)?L:[]).map(q=>clean(q,offer)).filter(Boolean).filter((q,i,a)=>a.findIndex(x=>x.n===q.n)===i).slice(0,max);
 return {sponsors:list(Array.isArray(o.sponsors)?o.sponsors:old,false,10),deals:list(o.deals,true,MAXDEALS)}}
