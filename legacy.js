// Legacy: careers from before 2.0. They're retired, never deleted. The whole save is kept here as it was
// (and stays in the account's cloud history), and its page can be opened for good.
const LEGACY='chasingdots.legacy';
/* The head start for a career that follows a retired one. Half of it comes from hours played (full at 12) and half
   from Overall (full at 200), and the best retired career counts. It's paid when the new shooter leaves the juniors */
const HEIR={stats:[2,5],money:[200,1200],hours:12,rating:200};
function headStartFor(secs,overall){
 const p=(Math.min(1,secs/(HEIR.hours*3600))+Math.min(1,overall/HEIR.rating))/2,up=([lo,hi],step)=>lo+step*Math.floor((hi-lo)/step*p+1e-9);
 return {stats:up(HEIR.stats,1),money:up(HEIR.money,50),secs,overall}}
let giftAt=null; // reading a retired career takes a moment, so the answer is remembered
function headStart(){
 const L=legacyMine(),key=L.map(r=>r.cid+':'+r.raw.length).join();
 if(giftAt?.key===key)return giftAt.best;
 let best=headStartFor(0,0),top=-1;
 for(const r of L){const q=legacyRead(r);if(!q)continue;
  const g=headStartFor(q.secs||0,Math.floor(mean(ORDER,k=>q.stats[k]))),score=g.money*10+g.stats;
  if(score>top){best=g;top=score}}
 giftAt={key,best};return best}
const giftWords=g=>`+${g.stats} to every proficiency and ${cash(g.money)}`;
const giftFrom=g=>`${playTime(Math.floor(g.secs/60))} played and Overall ${g.overall}`;
function giftHTML(){
 const g=headStart(),on=C&&C.heir&&C.jr;
 return `<h3>Head start for your next shooter</h3><p><b>${giftWords(g)}</b>, earned with ${giftFrom(g)}. ${on?`${esc(C.name)} receives it on finishing the junior years.`:C&&C.heir?'It’s paid when the junior years end.':'A new shooter receives it on finishing the junior years.'}</p>
 <p class="mpfine">It runs from +${HEIR.stats[0]} and ${cash(HEIR.money[0])} up to +${HEIR.stats[1]} and ${cash(HEIR.money[1])}, which takes ${HEIR.hours} hours played and an Overall of ${HEIR.rating} or more. Your best retired career counts.</p>`}
function legacyAll(){try{const L=JSON.parse(localStorage.getItem(LEGACY));return Array.isArray(L)?L.filter(r=>r&&typeof r.raw==='string'&&typeof r.cid==='string'):[]}catch{return []}}
function legacyStore(L){try{localStorage.setItem(LEGACY,JSON.stringify(L));return true}catch{return false}}
const legacyOwner=r=>cloudKeep.owner[r.cid]||'';
// yours: not tied to an account, or tied to the one signed in here
const legacyMine=()=>legacyAll().filter(r=>!legacyOwner(r)||legacyOwner(r)===cloudKeep.user);
const retired=cid=>legacyAll().some(r=>r.cid===cid);
const oldCareer=q=>!!q&&!!q.legend&&q.kid==null;
const legacySet=(cid,change)=>legacyStore(legacyAll().map(r=>r.cid===cid?{...r,...change}:r));
/* Keeps a retired career. True only once it has been read back, because the caller then frees its slot */
function legacyKeep(q,raw,extra={}){
 const L=legacyAll(),had=L.find(r=>r.cid===q.cid),rec={...had,cid:q.cid,at:had?.at||new Date().toISOString(),raw,...extra};
 if(!legacyStore([rec,...L.filter(r=>r.cid!==q.cid)]))return false;
 return legacyAll().some(r=>r.cid===q.cid&&r.raw===raw)}
// a kept save read back as a career. Reading one sets the opponents' names to its own, so the current ones go back after
function legacyRead(r){let q=null;try{q=tidy(JSON.parse(r.raw))}catch(e){console.warn('Legacy:',e.message)}if(C)namesOf(C);return q}

/* ---------- What a career amounted to ---------- */
function completion(q){
 const ids=['ar10','r50','r300','p3','bia','rt','ft'], // the seven disciplines there were before 2.0
  T=q.teamTitles,owned=KIT.reduce((a,k)=>a+q.gear[k.id],0),all=KIT.reduce((a,k)=>a+k.ups.length,0);
 const parts=[['Career stages',stageOf(q)/(LADDER.length-1)],['Proficiencies',Math.min(1,mean(ORDER,k=>q.stats[k])/100)],['Equipment',owned/all],
  ['Discipline mastery',mastery(q)/(ids.length*MASTERY.length)],['World titles',ids.filter(id=>q.crowns[id]).length/ids.length],['Team championships',[T.postal,T.regional,T.national,T.continental].filter(Boolean).length/4]];
 return {all:Math.round(100*parts.reduce((a,p)=>a+p[1],0)/parts.length),parts:parts.map(([n,v])=>[n,Math.round(100*clamp(v,0,1))])}}
const winsIn=q=>Object.values(q.wins).reduce((a,n)=>a+n,0);
const mainClass=q=>Object.keys(CLASSES).slice().sort((a,b)=>q.life.tally[b].n-q.life.tally[a].n)[0];

/* The Hall of Fame is every Legend as they finished. `board_legacy` is the copy of the board made the day 2.0 was
   released (legacy.sql). Before then, or in a preview, it's worked out from the board as it is */
const HALL={rows:null,kept:false,at:0,busy:null};
function hallRead(){
 if(HALL.busy)return HALL.busy;
 if(HALL.rows&&(HALL.kept||Date.now()-HALL.at<60000))return Promise.resolve(HALL);
 return HALL.busy=(async()=>{
  if(!liveSet()||!await liveConnect())return null;
  let kept=true,res=await LIVE.client.from('board_legacy').select('id,card').limit(1000);
  if(res.error||!res.data?.length){kept=false;res=await LIVE.client.from('board').select('id,card').limit(1000)}
  if(res.error||!res.data)return null;
  return Object.assign(HALL,{rows:res.data.filter(r=>r.card?.name).map(r=>({...playerClean(r.card),key:r.id})).filter(r=>r.lg),kept,at:Date.now()})})()
  .catch(()=>null).finally(()=>{HALL.busy=null})}
function hallHTML(){
 if(!HALL.rows)return '<p>The Hall of Fame shows once the leaderboard can be reached.</p>';
 const L=HALL.rows.slice().sort((a,b)=>b.ovr-a.ovr||b.g-a.g||b.s-a.s||b.b-a.b||a.name.localeCompare(b.name));
 if(!L.length)return '<p>No Legends on the leaderboard.</p>';
 return sheet(['Legend','Overall','Medals','World titles'],L.slice(0,50).map((r,i)=>[`${i+1}. ${esc(r.name)}${r.key===LIVE.uid?' (you)':''}`,r.ovr,`${r.g}-${r.s}-${r.b}`,r.worlds]))
  +`<p class="mpfine">Medals are gold, silver, then bronze.${HALL.kept?'':' Taken from today’s leaderboard, and fixed for good when 2.0 is released.'}</p>`}
/* where one career stood among them */
async function legacyRank(q){
 const h=await hallRead();if(!h)return null;
 const others=h.rows.filter(r=>r.key!==LIVE.uid);
 const medal=(g,s,b)=>g*1e6+s*1e3+b,avg=q.life.tally.ar10.n>=RANKED?q.life.tally.ar10.a/q.life.tally.ar10.n:0;
 const rows=[['Overall',r=>r.ovr,Math.floor(mean(ORDER,k=>q.stats[k]))],['Medals',r=>medal(r.g,r.s,r.b),medal(...q.medals)],['Match wins',r=>winsOf(r),winsIn(q)],['World titles',r=>r.worlds,q.champ]];
 if(avg)rows.push(['10 m average',r=>discOf(r,'ar10')?.n>=RANKED?discOf(r,'ar10').avg:0,Math.round(avg*100)/100]);
 return {kept:h.kept,of:others.length+1,rows:rows.map(([n,f,mine])=>[n,1+others.filter(r=>f(r)>mine).length])}}
const rankTable=k=>k?`${sheet(['Among Legend careers','Place'],k.rows.map(([n,p])=>[n,`${ordinal(p)} of ${k.of}`]))}${k.kept?'':'<p class="mpfine">Worked out from today’s leaderboard. It’s fixed for good when 2.0 is released.</p>'}`
 :'<p>Your place shows here once the leaderboard can be reached.</p>';

/* ---------- The page ---------- */
let legacyAt='';
function legacyDlg(cid){
 const L=legacyMine(),r=L.find(x=>x.cid===cid)||L.find(x=>x.cid===legacyAt)||L[0];
 const back=()=>{if(scr==='hub')hub();else if(scr==='make')make();else title()};
 if(!r){openDlg(`<h2 id="dt">Legacy</h2><p>Careers from before 2.0 are kept here. There are none on this device.${liveSet()&&!cloudKeep.user?' Sign in to see yours.':''}</p>${acts([['no','Close']])}`,'no');$('no').dataset.esc=1;return on('no',back)}
 legacyAt=r.cid;const q=legacyRead(r);
 if(!q){openDlg(`<h2 id="dt">Legacy</h2><p>This career can’t be read by this version of the game. It’s still kept.</p>${acts([['no','Close']])}`,'no');$('no').dataset.esc=1;return on('no',back)}
 const done=completion(q),T=q.teamTitles,teams=T.postal+T.regional+T.national+T.continental,life=q.life,main=mainClass(q);
 const tally=Object.entries(life.tally),sum=k=>tally.reduce((a,[,t])=>a+t[k],0);
 const rows=Object.entries(CLASSES).filter(([id])=>life.tally[id].n||q.wins[id]).map(([id,c])=>{const t=life.tally[id],v=x=>!x?'None':isRace(id)?raceTime(x):x.toFixed(2);
  return [c.name,t.n,v(t.n?t.a/t.n:0),v(life.best[id]),q.wins[id]]});
 const road=LADDER.map((s,i)=>[s,q.road[i]]).filter(([,x])=>x&&x.n).map(([s,x])=>[s.name,x.n,x.w,x.pod]);
 const memory=[['Seasons',q.season],['Age at the end',q.age],['Time played',playTime(Math.floor((q.secs||0)/60))],['Matches',life.matches],['Prize money',cash(Math.round(life.prize))],
  life.tally[main].n&&['Home discipline',CLASSES[main].name],sum('s')&&['Shots on record',sum('s')],sum('x')&&['Inner tens',sum('x')],
  q.tourTitles&&['Season tour titles',q.tourTitles],q.clubTitles&&['Club league titles',q.clubTitles],teams&&['Team championships',teams],
  q.belts.length&&['Titles still held',q.belts.map(b=>BELTS[b.id].name).join(', ')]].filter(Boolean);
 openDlg(`<h2 id="dt">${esc(q.name)} <em class="legend">Legend</em></h2><p>Retired ${new Date(r.at).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}. Reached ${LADDER[stageOf(q)].name.toLowerCase()}.</p>
  ${L.length>1?`<div class="seg" role="tablist">${L.map(x=>`<button type="button" role="tab" aria-selected="${x.cid===r.cid}" data-lg="${esc(x.cid)}">${esc(String(peek(x.raw)?.name||'Career').slice(0,18))}</button>`).join('')}</div>`:''}
  <div class="legacytop"><div class="legacyfig">${figure(q.look,q.gear)}</div>
   <div><p class="done"><b>${done.all}%</b> of the game completed</p>${done.parts.map(([n,v])=>`<div class="meter"><b>${n}</b><i>${v}%</i><span><u style="width:${v}%"></u></span></div>`).join('')}</div></div>
  <div class="medals3">${['Gold','Silver','Bronze'].map((n,i)=>`<div><i class="medal m${3-i}"></i><b>${q.medals[i]}</b><span>${n}</span></div>`).join('')}<div><b>${winsIn(q)}</b><span>Match wins</span></div><div><b>${q.champ}</b><span>World titles</span></div></div>
  ${giftHTML()}
  <h3>Leaderboard</h3><div id="lgrank">${r.rank?rankTable(r.rank):'<p>Looking up your place.</p>'}</div>
  ${liveSet()?`<h3>Hall of Fame</h3><div id="hall">${hallHTML()}</div>`:''}
  <h3>Averages</h3>${rows.length?sheet(['Discipline','Matches','Average','Best','Wins'],rows):'<p>No matches on record.</p>'}
  <h3>To remember</h3>${sheet(['','Career'],memory)}
  ${road.length?`<h3>Stage by stage</h3>${sheet(['Stage','Matches','Wins','Podiums'],road)}`:''}
  ${acts([!C&&['lgnew','Start a new career'],['no','Close']])}`,C?'no':'lgnew',true);
 $('no').dataset.esc=1;on('no',back);on('lgnew',()=>{shut();startChasing()});
 hallRead().then(()=>{const el=$('hall');if(el&&legacyAt===r.cid)el.innerHTML=hallHTML()});
 $('dlg').querySelectorAll('[data-lg]').forEach(b=>b.onclick=()=>{audio();legacyDlg(b.dataset.lg)});
 if(!r.rank?.kept)legacyRank(q).then(k=>{const el=$('lgrank');if(!k)return el&&legacyAt===r.cid&&!r.rank?el.innerHTML=rankTable(null):0;
   legacySet(r.cid,{rank:k});if(el&&legacyAt===r.cid)el.innerHTML=rankTable(k)}).catch(()=>{const el=$('lgrank');if(el&&!r.rank)el.innerHTML=rankTable(null)})}

/* Shown once, the first time the title screen comes up after a career is retired */
function retiredDlg(r){
 const q=legacyRead(r);legacySet(r.cid,{seen:1});if(!q)return;const g=headStart();
 openDlg(`<h2 id="dt">${esc(q.name)} retires a Legend</h2><p>The 2.0 overhaul starts everyone again. ${esc(q.name)}’s career is finished and kept for good on your Legacy page, and the slot is free.</p>
  <p>Your next shooter carries a Legacy badge and gets a head start of <b>${giftWords(g)}</b>, earned with ${giftFrom(g)}. It arrives <b>when they finish the junior years</b>.</p>
  <h3>New in 2.0</h3><p>You choose where to start: indoor, outdoor, field or action shooting. There’s a career map, four paths of disciplines and postal multiplayer. The version button has the full list.</p>
  ${acts([!C&&['lgnew','Start my new career'],['lgsee',`See ${esc(q.name)}’s career`],['no','Later']])}`,C?'lgsee':'lgnew');
 $('no').dataset.esc=1;on('no',title);on('lgnew',()=>{shut();startChasing()});on('lgsee',()=>legacyDlg(r.cid))}
const retiredNews=()=>{if(scr!=='title'||!$('veil').hidden)return;const r=legacyMine().find(x=>!x.seen);if(r)retiredDlg(r)};
