// The leaderboard screen, on the season menu: what you share about yourself and the ranked list.
// The players in it come from the online board, see live.js.
const BD={sort:'avg'};
const career=()=>typeof C!=='undefined'&&C&&C.kid==null?C:null;

/* ---------- One player's row: who they are and what they've done ---------- */
// whatever comes in from another player is only ever data
function playerClean(x){const n=(v,a,b)=>{const q=+v;return Number.isFinite(q)?Math.min(b,Math.max(a,q)):a},i=(v,a,b)=>Math.round(n(v,a,b));
 return {name:String(x?.name||'Shooter').slice(0,18),tier:i(x?.tier,0,3),age:i(x?.age,0,99),season:i(x?.season,0,99),ovr:i(x?.ovr,0,999),
  avg:Math.round(n(x?.avg,0,10.9)*100)/100,g:i(x?.g,0,999),s:i(x?.s,0,999),b:i(x?.b,0,999),worlds:i(x?.worlds,0,99),titles:i(x?.titles,0,20),cold:i(x?.cold,0,99),
  // the rest fills out a profile, and older cards don't have it
  reg:x?.reg==null?null:i(x.reg,0,4),sub:i(x?.sub,0,3),cls:x?.cls in CLASSES?x.cls:null,club:String(x?.club||'').slice(0,40),
  look:x?.look&&typeof x.look==='object'?Object.fromEntries(['skin','hair','top','cut','beard'].map(k=>[k,i(x.look[k],0,20)])):null,
  st:Array.isArray(x?.st)?[0,1,2,3].map(j=>i(x.st[j],0,999)):null,mx:x?.mx==null?null:i(x.mx,0,25),sp:x?.sp==null?null:i(x.sp,0,10)}}
function myRow(){const c=career();if(!c)return null;
 return playerClean({name:c.name,tier:c.tier,age:c.age,season:c.season,ovr:Math.floor(rating()),avg:c.life.best.ar10||0,g:c.medals[0],s:c.medals[1],b:c.medals[2],
  worlds:c.champ,titles:c.belts.length,cold:Object.values(best).reduce((a,q)=>a+(q?.m|0),0),
  reg:c.reg,sub:c.sub,cls:c.cls,club:onTeam()?c.club:'',look:c.look,st:ORDER.map(k=>c.stats[k]),mx:mastery(),sp:c.sponsors.length})}

/* ---------- The board ---------- */
function bdRows(){
 const me=myRow(),rows=[...(me?[{...me,you:true,live:LIVE.on&&!!LIVE.uid&&LIVE.joined}]:[]),...liveRows()];
 const by={avg:r=>r.avg,ovr:r=>r.ovr,medals:r=>r.g*1e6+r.s*1e3+r.b,cold:r=>r.cold}[BD.sort];
 return rows.sort((a,b)=>by(b)-by(a)||a.name.localeCompare(b.name))}
const bdScore=r=>BD.sort==='avg'?r.avg?r.avg.toFixed(2):'None yet':BD.sort==='ovr'?r.ovr:BD.sort==='cold'?plural(r.cold,'medal'):`${r.g}-${r.s}-${r.b}`;
const bdAbout=r=>`${TIERS[r.tier].name}, age ${r.age}, season ${r.season}${r.worlds?`, ${plural(r.worlds,'world title')}`:''}${r.titles?`, holds ${plural(r.titles,'title')}`:''}`;
const bdWhere=r=>r.you?(r.live?'On the online leaderboard':'Only you can see this until you join'):r.live?liveStatus(r.act):liveSeen(r.seen);
function bdListHTML(){
 const L=bdRows();if(!L.length)return '<p>Nobody is on the board yet.</p>';
 return `<ol class="board">${L.map((r,i)=>`<li class="${r.you?'you':''}${r.live?' live':''}"><i>${i+1}</i><div><b><button type="button" class="link" data-p="${r.you?'me':esc(r.key)}">${esc(r.name)}${r.you?' (you)':''}</button></b><span>${esc(bdAbout(r))}</span><span${r.live?' class="now"':''}>${esc(bdWhere(r))}</span></div><strong>${esc(bdScore(r))}</strong></li>`).join('')}</ol>${L.length>1?'':'<p>Only you so far.</p>'}${BD.sort==='medals'?'<p class="mpfine">Medals are gold, silver, then bronze.</p>':''}`}
function bdPaint(){const L=$('bdlist'),html=bdListHTML();if(L.dataset.html===html)return;L.dataset.html=html;L.innerHTML=html}

function bdDlg(){
 liveConnect().then(ok=>{if(ok&&Date.now()-LIVE.read>5000)liveRead()});
 openDlg(`<h2 id="dt">Leaderboard</h2>${liveSet()?livePanelHTML():'<p>The online leaderboard isn’t set up for this copy of the game.</p>'}
 <fieldset aria-label="Rank by">${[['avg','Best 10 m average'],['ovr','Overall rating'],['medals','Medals'],['cold','Cold bore']].map(([k,n])=>`<button type="button" class="word" data-sort="${k}" aria-pressed="${BD.sort===k}">${n}</button>`).join('')}</fieldset><div id="bdlist"></div>
 <p class="mpfine">Choose a name to see their profile. Scores come from each player’s own game, so treat it as a friendly board.</p>${acts([['no','Back to the season']])}`,'no',true);
 liveBind();$('no').dataset.esc=1;secBar('board');on('no',hub);bdPaint();
 $('bdlist').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;audio();const me=b.dataset.p==='me';profileDlg(me?myRow():liveRows().find(r=>r.key===b.dataset.p),bdDlg,me)};
 $('dlg').querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{audio();BD.sort=b.dataset.sort;playSound('click');$('dlg').querySelectorAll('[data-sort]').forEach(q=>q.setAttribute('aria-pressed',q===b));bdPaint()})}
ICON.board='M3 21h18M9 21V6h6v15M3 21v-9h6M15 21v-6h6v6';
