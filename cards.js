// Score cards, on the season menu: each player has a code to send, and pastes the codes they're sent.
// Nothing goes anywhere by itself. The cards you've collected are kept in this browser.
const BOARDKEY='innerten.board';
const BD={id:'',name:'',friends:[],sort:'avg'};
const newId=()=>Math.random().toString(36).slice(2,10).padEnd(8,'0');
const bdStore=()=>{try{localStorage.setItem(BOARDKEY,JSON.stringify({id:BD.id,name:BD.name,friends:BD.friends}))}catch{}};

/* ---------- A card: who you are and what you've done ---------- */
const career=()=>typeof C!=='undefined'&&C&&C.kid==null?C:null;
// whatever comes in from a code is only ever data
function cardClean(x){const n=(v,a,b)=>{const q=+v;return Number.isFinite(q)?Math.min(b,Math.max(a,q)):a},i=(v,a,b)=>Math.round(n(v,a,b));
 return {id:String(x?.id||'').replace(/[^a-z0-9]/g,'').slice(0,12),name:String(x?.name||'Shooter').slice(0,18),tier:i(x?.tier,0,3),age:i(x?.age,0,99),season:i(x?.season,0,99),ovr:i(x?.ovr,0,999),
  avg:Math.round(n(x?.avg,0,10.9)*100)/100,g:i(x?.g,0,999),s:i(x?.s,0,999),b:i(x?.b,0,999),worlds:i(x?.worlds,0,99),titles:i(x?.titles,0,20),cold:i(x?.cold,0,99),at:i(x?.at,0,1e9)}}
function myCard(){const c=career();if(!c)return null;
 return cardClean({id:BD.id,name:BD.name||c.name,tier:c.tier,age:c.age,season:c.season,ovr:Math.floor(rating()),avg:c.life.best.ar10||0,g:c.medals[0],s:c.medals[1],b:c.medals[2],
  worlds:c.champ,titles:c.belts.length,cold:Object.values(best).reduce((a,q)=>a+(q?.m|0),0),at:Math.floor(Date.now()/60000)})}

/* ---------- The code: plain fields split by bars, so a spreadsheet can read it too, with a check that it was copied whole ---------- */
const CARDKEYS=['id','name','tier','age','season','ovr','avg','g','s','b','worlds','titles','cold','at'];
const cardSum=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return (h>>>0).toString(36)};
function cardCode(c){const body=CARDKEYS.map(k=>k==='name'?String(c.name).replace(/[|\r\n\t]/g,' ').trim()||'Shooter':c[k]).join('|');return `CARD2|${body}|${cardSum(body)}`}
const fromList=L=>{const c=cardClean(Object.fromEntries(CARDKEYS.map((k,i)=>[k,L[i]])));return c.id?c:null};
const readers=[
 [/CARD2\|((?:[^|\r\n\t]*\|){14})([a-z0-9]+)/g,body=>fromList(body.split('|'))],
 // codes copied before the bars still work
 [/CARD1\.([A-Za-z0-9_-]+)\.([a-z0-9]+)/g,body=>{try{return fromList(JSON.parse(decodeURIComponent(escape(atob(body.replace(/-/g,'+').replace(/_/g,'/'))))))}catch{return null}}]];
function findCards(text){return readers.flatMap(([re,parse])=>[...String(text).matchAll(re)].map(m=>{const body=m[1].replace(/\|$/,'');return cardSum(body)===m[2]?parse(body):null}))}

try{const o=JSON.parse(localStorage.getItem(BOARDKEY)||'null');if(o){BD.id=String(o.id||'').replace(/[^a-z0-9]/g,'').slice(0,12);BD.name=String(o.name||'').slice(0,18);
 BD.friends=(Array.isArray(o.friends)?o.friends:[]).map(cardClean).filter(c=>c.id).slice(0,100)}}catch{}
if(!BD.id){BD.id=newId();bdStore()}

// takes a whole message, or a column copied from a spreadsheet, and picks every card out of it
function addCards(text){
 const found=findCards(text);
 if(!found.length)return /^\s*eyJ[A-Za-z0-9+/=\s]{200,}$/.test(text)?'That’s a save code, which moves a whole career. Ask your friend for the code on their score card, starting CARD2.':'No score card code there. It starts with CARD2.';
 const added=[],updated=[],notes=[];
 for(const c of found){
  if(!c){notes.push('One code was cut off or changed. Copy the whole line again.');continue}
  if(c.id===BD.id){notes.push('That’s your own card. It’s already on the board.');continue}
  const i=BD.friends.findIndex(f=>f.id===c.id);
  if(i<0){if(BD.friends.length>=100){notes.push('Your board is full. Remove someone first.');continue}BD.friends.push(c);added.push(c.name)}
  else if(BD.friends[i].at>c.at)notes.push(`You already have a newer card from ${c.name}.`);
  else{BD.friends[i]=c;updated.push(c.name)}}
 bdStore();
 const who=L=>L.length>4?`${L.length} players`:L.join(', ');
 return [added.length&&`Added ${who(added)}.`,updated.length&&`Updated ${who(updated)}.`,...new Set(notes)].filter(Boolean).join(' ')}

/* ---------- The board ---------- */
function bdRows(){
 const me=myCard(),net=liveRows(),seen=new Set(net.map(r=>r.id)),rows=[...(me?[{...me,you:true}]:[]),...net,...BD.friends.filter(f=>!seen.has(f.id))];
 const by={avg:r=>r.avg,ovr:r=>r.ovr,medals:r=>r.g*1e6+r.s*1e3+r.b,cold:r=>r.cold}[BD.sort];
 return rows.sort((a,b)=>by(b)-by(a)||a.name.localeCompare(b.name))}
const bdScore=r=>BD.sort==='avg'?r.avg?r.avg.toFixed(2):'None yet':BD.sort==='ovr'?r.ovr:BD.sort==='cold'?plural(r.cold,'medal'):`${r.g}-${r.s}-${r.b}`;
const bdWhen=at=>{const d=Math.floor((Date.now()/60000-at)/1440);return d<1?'Card from today':d===1?'Card from yesterday':`Card from ${d} days ago`};
const bdAbout=r=>`${TIERS[r.tier].name}, age ${r.age}, season ${r.season}${r.worlds?`, ${plural(r.worlds,'world title')}`:''}${r.titles?`, holds ${plural(r.titles,'title')}`:''}`;
function bdListHTML(){
 const L=bdRows();if(!L.length)return liveSet()?'<p>Nobody is on the board yet.</p>':'<p>Your board is empty. Paste a friend’s code above.</p>';
 return `<ol class="board">${L.map((r,i)=>`<li class="${r.you?'you':''}${r.live?' live':''}"><i>${i+1}</i><div><b>${esc(r.name)}${r.you?' (you)':''}</b><span>${esc(bdAbout(r))}</span><span${r.live?' class="now"':''}>${r.you?(LIVE.on&&LIVE.uid?'On the online leaderboard':'Up to date'):r.live?esc(liveStatus(r.act)):r.key?liveSeen(r.seen):bdWhen(r.at)}</span></div><strong>${esc(bdScore(r))}</strong>${r.you||r.key?'':`<button type="button" class="word" data-rm="${r.id}" aria-label="Remove ${esc(r.name)}">Remove</button>`}</li>`).join('')}</ol>${L.length>1?'':`<p>Only you so far.${liveSet()?'':' Paste a friend’s code above to compare.'}</p>`}${BD.sort==='medals'?'<p class="mpfine">Medals are gold, silver, then bronze.</p>':''}`}
// the whole code is always on show, however narrow the screen
const fitCode=()=>{const t=$('mycode');if(t){t.style.height='auto';t.style.height=t.scrollHeight+4+'px'}};
function bdPaint(){
 fitCode();
 const html=bdListHTML(),L=$('bdlist');if(L.dataset.html===html)return;L.dataset.html=html;L.innerHTML=html;
 L.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{audio();BD.friends=BD.friends.filter(f=>f.id!==b.dataset.rm);bdStore();playSound('click');bdPaint()})}

function bdDlg(){
 const me=myCard();
 const mine=me?`<h3>Your score card</h3><label for="cname">Name on your card</label><input id="cname" maxlength="18" autocomplete="off" value="${esc(me.name)}">
  <label for="mycode">Your code</label><textarea id="mycode" readonly rows="3">${cardCode(me)}</textarea>
  <div class="cardrow"><button type="button" class="go" id="ccopy">Copy my code</button><span id="cmsg" role="status"></span></div>
  <p class="mpfine">Send it to a friend. They paste it into the box below in their own Cards menu. Send a new one when your scores change.</p>`
  :'<h3>Your score card</h3><p>Start a career and your code appears here. You can still add friends’ cards now.</p>';
 const share=`<section class="scorecard">${mine}
  <label for="theirs">Paste friends’ codes here, one or many</label><textarea id="theirs" rows="3" placeholder="CARD2|" spellcheck="false"></textarea>
  <div class="cardrow"><button type="button" class="alt" id="cadd">Add to my board</button><span id="addmsg" role="status"></span></div></section>`;
 const board=`<h3>Leaderboard</h3><fieldset aria-label="Rank by">${[['avg','Best 10 m average'],['ovr','Overall rating'],['medals','Medals'],['cold','Cold bore']].map(([k,n])=>`<button type="button" class="word" data-sort="${k}" aria-pressed="${BD.sort===k}">${n}</button>`).join('')}</fieldset><div id="bdlist"></div>`;
 liveConnect().then(ok=>{if(ok&&Date.now()-LIVE.read>5000)liveRead()});
 // with an online board set up, it comes first
 openDlg(`<h2 id="dt">Score cards</h2>${liveSet()?livePanelHTML()+board+share:share+board}
 <p class="mpfine">${liveSet()?'Cards you paste in are saved in this browser.':'The cards you add are saved in this browser.'} Scores come from each player’s own game, so treat it as a friendly board.</p>${acts([['no','Back to the season']])}`,'no',true);
 liveBind();
 $('no').dataset.esc=1;on('no',hub);bdPaint();
 if(me){$('cname').oninput=e=>{BD.name=e.target.value.trim().slice(0,18);bdStore();$('mycode').value=cardCode(myCard());$('cmsg').textContent='';bdPaint()};
  $('mycode').onfocus=e=>e.target.select();
  on('ccopy',async()=>{const t=$('mycode');t.select();try{await navigator.clipboard.writeText(t.value);$('cmsg').textContent='Copied. Now send it to a friend.'}catch{$('cmsg').textContent='Your code is selected. Press Ctrl+C or Cmd+C, or hold it and choose Copy.'}})}
 on('cadd',()=>{const said=addCards($('theirs').value);if(/^(Added|Updated)/.test(said)){$('theirs').value='';playSound('bolt')}$('addmsg').textContent=said;bdPaint()});
 $('dlg').querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{audio();BD.sort=b.dataset.sort;playSound('click');$('dlg').querySelectorAll('[data-sort]').forEach(q=>q.setAttribute('aria-pressed',q===b));bdPaint()})}
ICON.cards='M3 7h13v13H3zM7 7V4h14v13h-5M6 12h7M6 16h4';
