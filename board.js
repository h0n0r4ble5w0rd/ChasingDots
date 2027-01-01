// The leaderboard screen, on the season menu: what you share about yourself and the ranked list.
// The players in it come from the online board, see live.js.
const BD={tab:null,sort:{all:'ovr',jr:'best',one:'avg'}};
const RANKED=3; // matches before an average counts for a place
const career=()=>typeof C!=='undefined'&&C&&C.kid==null&&!C.versus?C:null;

/* ---------- One player's row: who they are and what they've done ---------- */
const SCOREMAX=id=>isRace(id)?99999:1100; // scores travel in hundredths
// whatever comes in from another player is only ever data
function playerClean(x){const n=(v,a,b)=>{const q=+v;return Number.isFinite(q)?Math.min(b,Math.max(a,q)):a},i=(v,a,b)=>Math.round(n(v,a,b));
 return {name:String(x?.name||'Shooter').slice(0,18),lg:x?.lg?1:0,tier:i(x?.tier,0,3),sg:x?.sg==null?null:i(x.sg,0,5),age:i(x?.age,0,99),season:i(x?.season,0,99),ovr:i(x?.ovr,0,999),
  avg:Math.round(n(x?.avg,0,11)*100)/100,g:i(x?.g,0,999),s:i(x?.s,0,999),b:i(x?.b,0,999),worlds:i(x?.worlds,0,99),titles:i(x?.titles,0,20),cold:i(x?.cold,0,99),
  // the rest fills out a profile, and older cards don't have it
  reg:x?.reg==null?null:i(x.reg,0,4),sub:i(x?.sub,0,3),cls:x?.cls in CLASSES?x.cls:null,club:String(x?.club||'').slice(0,40),
  look:x?.look&&typeof x.look==='object'?Object.fromEntries(['skin','hair','top','cut','beard'].map(k=>[k,i(x.look[k],0,20)])):null,
  eq:typeof x?.eq==='string'&&/^[0-9a-z]{26}$/.test(x.eq)?x.eq:null,
  // headwear, stripe, start number and rifle paint, and the title worn
  xl:Array.isArray(x?.xl)?[9,20,99,9].map((top,j)=>i(x.xl[j],0,top)):null,ti:titleName(x?.ti)?x.ti:'',
  st:Array.isArray(x?.st)?x.st.slice(0,8).map(v=>i(v,0,999)):null,mx:x?.mx==null?null:i(x.mx,0,35),sp:x?.sp==null?null:i(x.sp,0,10),
  // a discipline each: matches, average, best, last ten, wins, stars, what's been beaten, swing. Scores are in hundredths
  d:x?.d&&typeof x.d==='object'?Object.fromEntries(Object.keys(CLASSES).filter(k=>Array.isArray(x.d[k])).map(k=>[k,[99999,SCOREMAX(k),SCOREMAX(k),SCOREMAX(k),9999,15,7,9999].map((top,j)=>i(x.d[k][j],0,top))])):null,
  hb:Array.isArray(x?.hb)?[1e7,100,100,100].map((top,j)=>i(x.hb[j],0,top)):null,dx:x?.dx==null?null:i(x.dx,100,2000),pt:x?.pt==null?null:i(x.pt,0,1e7),
  // which junior season they're in, their trait, and the junior record: meets, best, gold, silver, bronze, championships
  jr:i(x?.jr,0,2),tr:TRAITS.some(t=>t.id===x?.tr)?x.tr:null,jh:Array.isArray(x?.jh)?[20,1100,20,20,20,2].map((top,j)=>i(x.jh[j],0,top)):null}}
function myRecord(c){return Object.fromEntries(Object.keys(CLASSES).flatMap(id=>{const T=c.life.tally[id],R=c.life.recent[id]||[],wins=c.wins[id]||0;if(!T.n&&!wins&&!c.life.best[id])return [];
  const form=R.length?R.reduce((a,v)=>a+v,0)/R.length:0,sd=R.length>1?Math.sqrt(R.reduce((a,v)=>a+(v-form)**2,0)/R.length):0,h=v=>Math.round(v*100);
  return [[id,[T.n,h(T.n?T.a/T.n:0),h(c.life.best[id]||0),h(form),wins,rankOf(id,c)+peakRank(id,c)+formRank(id,c),(c.crowns[id]?1:0)|(c.hwins[id]?2:0)|(c.xwins[id]?4:0),h(sd)]]]}))}
function myHabits(c){const all=Object.entries(c.life.tally),sum=(L,k)=>L.reduce((a,[,t])=>a+t[k],0),rifle=all.filter(([id])=>!isRace(id)),
  pc=(a,b)=>b?Math.round(a/b*100):0;return [sum(all,'s'),pc(sum(rifle,'x'),sum(rifle,'s')),pc(sum(all,'k'),sum(all,'s')),pc(sum(all,'h'),sum(all,'s'))]}
// the board takes a card under 1000 bytes (setup.sql), so a very long career leaves off the disciplines it shot least
const cardSize=v=>{const t=JSON.stringify(v);return new TextEncoder().encode(t).length+(t.match(/[,:]/g)?.length||0)}; // as the database writes it
function fitCard(r){while(r.d&&cardSize(r)>990){const [id]=Object.keys(r.d).sort((a,b)=>r.d[a][0]-r.d[b][0]);if(!id)break;delete r.d[id]}return r}
function myRow(){const c=career();if(!c)return null;
 return fitCard(playerClean({name:c.name,tier:c.tier,sg:stageOf(c),lg:c.legend?1:0,age:c.age,season:c.season,ovr:Math.floor(rating()),avg:c.life.best.ar10||0,g:c.medals[0],s:c.medals[1],b:c.medals[2],
  worlds:c.champ,titles:c.belts.length,cold:Object.values(best).reduce((a,q)=>a+(q?.m|0),0),
  reg:c.reg,sub:c.sub,cls:c.cls,club:onTeam()?c.club:'',look:c.look,eq:equipCode(c),...(extraLook(c.look).some(Boolean)&&{xl:extraLook(c.look)}),...(c.title&&{ti:c.title}),st:ORDER.map(k=>c.stats[k]),mx:mastery(),sp:c.sponsors.length,
  d:myRecord(c),hb:myHabits(c),dx:Math.round(diffX()*100),pt:Math.floor((c.secs||0)/60),
  jr:c.jr?c.jr.y:0,tr:c.trait,jh:c.jh.n?[c.jh.n,Math.round(c.jh.best*100),...c.jh.m,c.jh.champ]:null}))}

/* ---------- Looks: the gear on your back, your kit colors and the rest of your face, a character each ---------- */
const EQGEAR=['jacket','trousers','boots','glove','sling','glasses','cap','visor','ears','rifle','trigger','stock','sights','barrel','butt'],EQLOOK=['extra','eyes','hand','height','emblem'];
const equipCode=c=>[...EQGEAR.map(id=>c.gear[id]|0),...KITPARTS.map(([id])=>c.look.kit?.[id]|0),...EQLOOK.map(k=>c.look[k]|0)].map(v=>Math.min(35,v).toString(36)).join('');
// a card back into a look and a set of gear. Cards from before this only know the face, so they wear the basics
function outfit(r){
 const v=r.eq?[...r.eq].map(ch=>parseInt(ch,36)):null,n=EQGEAR.length,m=KITPARTS.length;
 const gear=Object.fromEntries(EQGEAR.map((id,i)=>[id,v?Math.min(v[i],KIT.find(q=>q.id===id)?.ups.length??0):0]));
 const look=lookOf({...r.look,...(v&&{kit:Object.fromEntries(KITPARTS.map(([id],i)=>[id,v[n+i]])),...Object.fromEntries(EQLOOK.map((k,i)=>[k,v[n+m+i]]))}),...(r.xl&&{hat:r.xl[0],stripe:r.xl[1],num:r.xl[2],decal:r.xl[3]})});
 return {look,gear}}
const extraLook=k=>[k.hat|0,k.stripe|0,k.num|0,k.decal|0];
const rowFace=r=>{if(!r.look)return '';const o=outfit(r);return bust(o.look,o.gear)};

/* ---------- Reading a row ---------- */
// one discipline off a card. A card from an older version of the game only knows its best 10 m match
function discOf(r,id){const a=r.d?.[id];
 if(a){const [n,avg,best,form,wins,stars,flags,sd]=a;return {n,avg:avg/100,best:best/100,form:form/100,wins,stars,flags,sd:sd/100}}
 return !r.d&&id==='ar10'&&r.avg?{n:0,avg:0,best:r.avg,form:0,wins:0,stars:0,flags:0,sd:0,old:true}:null}
const scoreOf=(id,v)=>!v?'None yet':isRace(id)?raceTime(v):v.toFixed(2);
const beaten=f=>f&4?'Extreme winner':f&2?'Hardened winner':f&1?'World champion':'';
// a few plain words on the way someone shoots
function styleOf(r){const L=[],H=r.hb,D=Object.keys(CLASSES).map(id=>[id,discOf(r,id)]).filter(([,d])=>d?.n),n=D.reduce((a,[,d])=>a+d.n,0);
 if(H?.[0]>=20){if(H[2]>=60)L.push('Patient on the trigger: most shots break clean.');else if(H[2]<35)L.push('Often breaks the shot while breathing or past the pause.');
  if(H[3]>=25)L.push('Tends to fire on a heartbeat.');else if(H[3]<=8)L.push('Times the shot between heartbeats.')}
 const main=D.slice().sort((a,b)=>b[1].n-a[1].n)[0];
 if(main&&n>=6){if(main[1].n/n>=.7)L.push(`Mostly shoots ${CLASSES[main[0]].name.toLowerCase()}.`);else if(D.filter(([,d])=>d.n>=RANKED).length>=3)L.push('Competes across several disciplines.')}
 if(main&&main[1].n>=5){const [id,d]=main,sd=isRace(id)?d.sd/100:d.sd,gap=(d.form-d.avg)*(isRace(id)?-.01:1);
  if(sd<=.12)L.push('Very steady from one match to the next.');else if(sd>=.35)L.push('Streaky, with big swings between matches.');
  if(gap>=.15)L.push('In better form than usual.');else if(gap<=-.15)L.push('Below their usual level lately.')}
 return L}

/* ---------- The board ---------- */
const SORTS={all:[['ovr','Overall rating'],['medals','Medals'],['wins','Match wins'],['titles','Titles held'],['worlds','World titles'],['cold','Mountain medals'],['pt','Time played']],
 jr:[['best','Best meet'],['medals','Medals'],['champ','Championships']],
 one:[['avg','Average'],['best','Best match'],['form','Last ten'],['wins','Match wins']]};
const kindOf=()=>BD.tab==='all'||BD.tab==='jr'?BD.tab:'one';
const winsOf=r=>Object.keys(CLASSES).reduce((a,id)=>a+(discOf(r,id)?.wins||0),0);
const sortName=()=>SORTS[kindOf()].find(q=>q[0]===BD.sort[kindOf()])[1].toLowerCase();
function bdRows(){
 // a retired career's last card stays on the board until its player starts another. It belongs to the Hall of Fame, not here
 const me=myRow(),rows=[...(me?[{...me,you:true,live:LIVE.on&&!!LIVE.uid&&LIVE.joined}]:[]),...liveRows()].filter(r=>!r.lg),name=(a,b)=>a.name.localeCompare(b.name);
 if(BD.tab==='all'){const by={ovr:r=>r.ovr,medals:r=>r.g*1e6+r.s*1e3+r.b,wins:winsOf,titles:r=>r.titles,worlds:r=>r.worlds,cold:r=>r.cold,pt:r=>r.pt||0}[BD.sort.all];
  return rows.map(r=>({r,ranked:true})).sort((a,b)=>by(b.r)-by(a.r)||name(a.r,b.r))}
 if(BD.tab==='jr'){const by={best:h=>h[1],medals:h=>h[2]*1e6+h[3]*1e3+h[4],champ:h=>h[5]*1e6+h[2]*1e3+h[1]/10}[BD.sort.jr];
  return rows.filter(r=>r.jh).map(r=>({r,ranked:true})).sort((a,b)=>by(b.r.jh)-by(a.r.jh)||name(a.r,b.r))}
 const id=BD.tab,k=BD.sort.one,low=isRace(id)&&k!=='wins';
 const none={n:0,avg:0,best:0,form:0,wins:0,stars:0,flags:0,sd:0};
 return rows.map(r=>{const d=discOf(r,id)||(r.you&&!r.jr?none:null);if(!d)return null;const v=d[k],ranked=k==='wins'||(!!v&&(k==='best'||d.n>=RANKED));return {r,d,v,ranked}}).filter(Boolean)
  .sort((a,b)=>b.ranked-a.ranked||(!a.v-!b.v)||(low?a.v-b.v:b.v-a.v)||b.d.n-a.d.n||name(a.r,b.r))}
const bdScore=({r,d,v})=>{const k=BD.sort[kindOf()];
 if(BD.tab==='all')return k==='ovr'?r.ovr:k==='wins'?winsOf(r):k==='titles'?r.titles:k==='cold'?plural(r.cold,'medal'):k==='worlds'?r.worlds:k==='pt'?r.pt==null?'Unknown':playTime(r.pt):`${r.g}-${r.s}-${r.b}`;
 if(BD.tab==='jr'){const h=r.jh;return k==='best'?(h[1]/100).toFixed(2):k==='champ'?h[5]:`${h[2]}-${h[3]}-${h[4]}`}
 return k==='wins'?v:scoreOf(BD.tab,v)};
const bdSample=({d,ranked})=>!d?'':d.old?'Older version of the game':!ranked&&d.n<RANKED&&BD.sort.one!=='best'?`Provisional, ${d.n} of ${RANKED} matches`:`${d.n} ${d.n===1?'match':'matches'}`;
const levelName_=r=>r.jr?'Junior':LADDER[r.sg??[0,2,3,5][r.tier]].name;
const bdAbout=r=>`${r.ti?`${titleName(r.ti)}, `:''}${levelName_(r)}, age ${r.age}${r.jr?`, junior season ${r.jr}`:`, season ${r.season}`}${r.worlds?`, ${plural(r.worlds,'world title')}`:''}${r.titles?`, holds ${plural(r.titles,'title')}`:''}`;
// where you stand in the list being shown
function bdStanding(L){
 const ranked=L.filter(q=>q.ranked),i=ranked.findIndex(q=>q.r.you);
 return i<0?'':ranked.length<2?'':`<p class="mine">You’re <b>${ordinal(i+1)} of ${ranked.length}</b> by ${sortName()}.</p>`}
const BDHOW=`<details class="bdhow"><summary>How the leaderboard works</summary>
 <ul class="tips"><li><b>Who’s on it.</b> Every player with an account and a current career. Careers from before 2.0 are in the Hall of Fame.</li>
 <li><b>What’s shared.</b> Your shooter’s name, look and kit, age, level, proficiencies, trait, scores in each discipline, medals, titles, junior record and time played. Never your password.</li>
 <li><b>When it updates.</b> Your changes are sent within seconds, whenever you’re not shooting. An open board refreshes once a minute.</li>
 <li><b>Overall</b> is the average of your eight proficiencies. <b>Average</b> and <b>last ten</b> need ${RANKED} matches to take a place. Matches shot for you count like any other.</li>
 <li><b>Fair play.</b> The database turns away numbers the game can’t produce, but each score comes from that player’s own game, so treat it as a friendly board.</li></ul></details>`;
const bdWhere=r=>r.you?(r.live?'On the online leaderboard':'Only you can see this until you make an account'):r.live?liveStatus(r.act):liveSeen(r.seen);
function bdListHTML(){
 if(BD.tab==='hall')return hallHTML(); // careers from before 2.0, see legacy.js
 const L=bdRows(),one=kindOf()==='one';
 if(!L.length)return one?`<p>Nobody on the board has shot ${CLASSES[BD.tab].name.toLowerCase()} yet.</p>`:BD.tab==='jr'?'<p>No junior meets on the board yet. They appear once someone shoots one.</p>':'<p>Nobody is on the board yet.</p>';
 let place=0;
 return `${bdStanding(L)}<ol class="board">${L.map(q=>{const r=q.r,won=q.d&&beaten(q.d.flags);return `<li class="${r.you?'you':''}${r.live?' live':''}"><i>${q.ranked?++place:'–'}</i>${rowFace(r)}<div><b><button type="button" class="link" data-p="${r.you?'me':esc(r.key)}">${esc(r.name)}${r.you?' (you)':''}</button>${r.lg?' <em class="legend">Legend</em>':''}</b><span>${esc(one?[levelName_(r),won].filter(Boolean).join(', '):bdAbout(r))}</span><span${r.live?' class="now"':''}>${esc(bdWhere(r))}</span></div><strong>${esc(bdScore(q))}${one?`<small>${esc(bdSample(q))}</small>`:''}</strong></li>`}).join('')}</ol>${L.length>1?'':'<p>Only you so far.</p>'}${!one&&BD.sort[kindOf()]==='medals'?'<p class="mpfine">Medals are gold, silver, then bronze.</p>':''}${one?`<p class="mpfine">${isRace(BD.tab)?'Lower is better.':'Points a shot.'} An average needs ${RANKED} matches.</p>`:''}`}
function bdPaint(){const L=$('bdlist'),html=bdListHTML();if(L.dataset.html===html)return;L.dataset.html=html;L.innerHTML=html}

function bdDlg(){
 liveConnect().then(ok=>{if(ok&&Date.now()-LIVE.read>30000)liveRead()});
 BD.tab=BD.tab||career()?.cls||'all';
 const pick=(attr,L,now)=>L.map(([k,n])=>`<button type="button" class="word" ${attr}="${k}" aria-pressed="${now===k}">${n}</button>`).join('');
 openDlg(`<h2 id="dt">Leaderboard</h2>${liveSet()?livePanelHTML():'<p>The online leaderboard isn’t set up for this copy of the game.</p>'}
 <fieldset class="bdtabs" aria-label="Discipline">${pick('data-bt',[['all','Overall'],['jr','Juniors'],...Object.entries(CLASSES).map(([id,c])=>[id,c.short==='3P'?'3 positions':c.short]),['hall','Hall of Fame']],BD.tab)}</fieldset>
 ${BD.tab==='hall'?'<p>Every Legend career, as it finished before 2.0.</p><div id="bdlist"></div>':`<fieldset aria-label="Rank by">${pick('data-sort',SORTS[kindOf()],BD.sort[kindOf()])}</fieldset><div id="bdlist"></div>
 <p class="mpfine">Choose a name to see their profile.</p>`}${BDHOW}${acts([['no','Back to the season'],BD.tab!=='hall'&&['tlboard','Share card']])}`,'no',true);
 on('tlboard',()=>{const L=bdRows().filter(q=>q.ranked).slice(0,8);if(!L.length){const b=$('tlboard');b.disabled=true;b.textContent='Nobody has a place yet';return}
  const what=BD.tab==='all'?'All disciplines':BD.tab==='jr'?'Juniors':CLASSES[BD.tab].name;
  tlShow({head:'LEADERBOARD',head2:what,sub:`By ${sortName()}`,medals:true,rows:L.map((q,i)=>[`${i<3?'':`${i+1}. `}${q.r.name}`,String(bdScore(q)),!!q.r.you])},'chasing-dots-leaderboard')});
 liveBind();$('no').dataset.esc=1;secBar('board');on('no',hub);bdPaint();
 const tabs=$('dlg').querySelector('.bdtabs'),lit=tabs?.querySelector('[aria-pressed=true]');if(lit)tabs.scrollLeft+=lit.getBoundingClientRect().left-tabs.getBoundingClientRect().left-(tabs.clientWidth-lit.offsetWidth)/2;
 if(BD.tab==='hall')hallRead().then(()=>{if($('bdlist')&&BD.tab==='hall')bdPaint()});
 $('bdlist').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;audio();const me=b.dataset.p==='me';profileDlg(me?myRow():liveRows().find(r=>r.key===b.dataset.p),bdDlg,me)};
 const again=attr=>()=>{const now=document.activeElement?.dataset[attr];keepScroll(bdDlg);$('dlg').querySelector(`[data-${attr}="${now}"]`)?.focus({preventScroll:true})};
 $('dlg').querySelectorAll('[data-bt]').forEach(b=>b.onclick=()=>{audio();b.focus();BD.tab=b.dataset.bt;playSound('click');again('bt')()});
 $('dlg').querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{audio();b.focus();BD.sort[kindOf()]=b.dataset.sort;playSound('click');again('sort')()})}
ICON.board='M3 21h18M9 21V6h6v15M3 21v-9h6M15 21v-6h6v6';
