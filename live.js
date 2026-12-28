// The online leaderboard: who is playing right now, and each player's saved score.
// It talks to the Supabase project named in config.js. With no project set, the game plays as before.
const CFG=window.CD_CONFIG||{},LIVEKEY='chasingdots.live';
const LIVE={on:false,state:'idle',client:null,uid:'',channel:null,joined:false,online:{},saved:[],error:'',sent:'',kept:'',wrote:0,writing:null,read:0,conn:null};
try{LIVE.on=!!JSON.parse(localStorage.getItem(LIVEKEY)||'null')?.on}catch{}
const liveStore=()=>{try{localStorage.setItem(LIVEKEY,JSON.stringify({on:LIVE.on}))}catch{}};

/* a secret key would hand every visitor the whole database, so it is refused */
function liveSecret(key){if(/^sb_secret_/.test(key))return true;try{return JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role'}catch{return false}}
const liveURL=()=>String(CFG.url||'').trim().replace(/\/+$/,'').replace(/\/rest\/v1$/,''),liveKey=()=>String(CFG.key||'').trim();
const liveSet=()=>/^https:\/\//.test(liveURL())&&!!liveKey()&&!liveSecret(liveKey());

/* ---------- What you're doing ---------- */
function liveAct(){
 if(scr==='play'&&stage&&run){
  if('autofocus' in stage&&M){const L=run.shots.filter(q=>!q.sighter&&q.landed);return {s:'match',ev:M.ev.name,sight:!!run.sight,n:L.length,of:Number.isFinite(stage.n)&&stage.n<99?stage.n:0,t:Math.round(L.reduce((a,q)=>a+(q.score||0),0)*10)/10}}
  return {s:stage.career?'drill':'cold'}}
 return {s:scr==='hub'?(career()?.off?'year':'club'):scr==='menu'?'cold':'menu'}}
function liveStatus(a){
 if(a?.s==='match'){const ev=String(a.ev||'a match').slice(0,40),n=Math.max(0,a.n|0),of=Math.max(0,a.of|0),t=Number(a.t)||0;
  return `Shooting the ${ev}: ${a.sight?'sighting in':n?`${n}${of?` of ${of}`:''} shots${t?`, ${t.toFixed(1)}`:''}`:'on the line'}`}
 return {drill:'On the practice range',cold:'Playing Cold bore',club:'In the club house',year:'Taking a year off'}[a?.s]||'Here now'}
const liveSeen=at=>{const d=Math.floor((Date.now()-at)/864e5);return !at?'Not here now':d<1?'Played today':d===1?'Played yesterday':`Played ${d} days ago`};

/* ---------- Connecting ---------- */
const liveLib=()=>window.supabase?.createClient?Promise.resolve(window.supabase):new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';s.onload=()=>window.supabase?.createClient?ok(window.supabase):no(Error('library'));s.onerror=()=>{s.remove();no(Error('library'))};document.head.appendChild(s)});

function liveConnect(){
 if(!liveSet())return Promise.resolve(false);
 if(LIVE.conn)return LIVE.conn;
 LIVE.state='connecting';LIVE.error='';
 return LIVE.conn=(async()=>{
  const lib=await liveLib();
  LIVE.client=lib.createClient(liveURL(),liveKey());
  const {data}=await LIVE.client.auth.getSession();LIVE.uid=data?.session?.user?.id||'';
  // looking costs nothing and shows nobody: you're only counted once you join
  LIVE.channel=LIVE.client.channel('chasing-dots-board');
  LIVE.channel.on('presence',{event:'sync'},()=>{LIVE.online=LIVE.channel.presenceState();livePaint()})
   .subscribe(status=>{LIVE.joined=status==='SUBSCRIBED';if(LIVE.joined){LIVE.sent='';liveTick()}livePaint()});
  LIVE.state='ready';await liveRead();return true})().catch(()=>{LIVE.state='failed';LIVE.error='The online board can’t be reached right now.';LIVE.conn=null;livePaint();return false})}

async function liveRead(){
 LIVE.read=Date.now();
 const {data,error}=await LIVE.client.from('board').select('id,card,updated_at').order('updated_at',{ascending:false}).limit(200);
 if(error){LIVE.error='Saved scores can’t be read. The database may be paused or not set up yet.'}
 else{LIVE.error='';LIVE.saved=data||[]}
 livePaint()}

/* keeps your presence current, and your saved score when something in it changes */
function liveTick(){
 if(!LIVE.on||!LIVE.uid||LIVE.state!=='ready')return;
 const card=myRow(),payload={u:LIVE.uid,c:card,act:liveAct()};
 if(LIVE.joined&&card){const j=JSON.stringify(payload);if(j!==LIVE.sent){LIVE.sent=j;Promise.resolve(LIVE.channel.track(payload)).catch(()=>{LIVE.sent=''})}}
 if(!card)return;
 const j=JSON.stringify(card);
 if(!LIVE.writing&&scr!=='play'&&j!==LIVE.kept&&Date.now()-LIVE.wrote>10000){
  LIVE.writing=Promise.resolve(LIVE.client.from('board').upsert({id:LIVE.uid,card}))
   .then(({error})=>{if(error){LIVE.error='Your score couldn’t be saved.';livePaint()}else{LIVE.kept=j;liveRead()}},()=>{}).finally(()=>{LIVE.writing=null;LIVE.wrote=Date.now()})}}

async function liveJoin(){
 LIVE.on=true;LIVE.sent='';LIVE.kept='';LIVE.wrote=0;liveStore();
 if(!await liveConnect())return;
 if(!LIVE.uid){
  const {data,error}=await LIVE.client.auth.signInAnonymously();
  if(error||!data?.user){LIVE.on=false;liveStore();LIVE.error=error?.code==='anonymous_provider_disabled'?'Joining is switched off: anonymous sign-ins aren’t enabled for this game yet.':'You couldn’t join just now. Try again in a little while.';liveRedraw();return}
  LIVE.uid=data.user.id}
 LIVE.error='';liveTick();liveRedraw();
 if(typeof onlineTick==='function'){mpRead();noticeRead()}}
async function liveLeave(){
 LIVE.on=false;LIVE.sent='';liveStore();liveBadge();
 if(!LIVE.client)return;
 try{await LIVE.channel.untrack();await LIVE.writing;if(LIVE.uid){const {error}=await LIVE.client.from('board').delete().eq('id',LIVE.uid);if(error)LIVE.error='Your saved score couldn’t be removed. Try joining and leaving again.'}}catch{}
 LIVE.kept='';leftClub();MP.members=MP.members.filter(m=>m.user_id!==LIVE.uid);noticePaint();await liveRead()}

/* ---------- Rows for the board, other players only ---------- */
function liveRows(){
 if(!liveSet())return [];
 const rows=new Map();
 for(const r of LIVE.saved){if(r.id===LIVE.uid)continue;if(r.card?.name)rows.set(r.id,{...playerClean(r.card),key:r.id,live:false,seen:Date.parse(r.updated_at)||0})}
 for(const p of Object.values(LIVE.online).flat()){if(!p?.u||!p.c||p.u===LIVE.uid)continue;rows.set(p.u,{...playerClean(p.c),key:p.u,live:true,act:p.act})}
 return [...rows.values()]}
const liveCount=()=>new Set(Object.values(LIVE.online).flat().filter(p=>p?.u&&p.u!==LIVE.uid).map(p=>p.u)).size;

/* ---------- On the Leaderboard screen ---------- */
function livePanelHTML(){
 if(!liveSet())return '';
 return `<section class="joinbox"><h3>Online leaderboard</h3>${LIVE.on&&LIVE.uid?`<p>You’re on it${career()?'':'. Start a career to put a score up'}.</p><button type="button" class="alt" id="lvleave">Leave and remove my score</button><p class="mpfine">Leaving also takes you out of your player club. If you founded it, the longest serving member takes over.</p>`
  :`<p>Join to appear for everyone who plays this game. They get a profile of you: your name, shooter, home, club, stats, records and what you’re shooting. Joining also signs you up for update warnings, shown in the game. Leaving removes your profile.</p><button type="button" class="go" id="lvjoin">Join the online leaderboard</button>`}<p class="mpfine" id="lvnote" role="status">${liveNote()}</p></section>`}
function liveNote(){return LIVE.error?esc(LIVE.error):LIVE.state==='connecting'?'Connecting.':LIVE.state==='ready'?`${plural(liveCount(),'other player')} connected now.`:''}
function liveBind(){on('lvjoin',()=>{const b=$('lvjoin');b.disabled=true;b.textContent='Joining';liveJoin()});on('lvleave',()=>{liveLeave().then(liveRedraw);playSound('click');liveRedraw()})}
const liveOpen=()=>!$('veil').hidden&&!!$('bdlist');
function liveRedraw(){if(liveOpen())keepScroll(bdDlg);liveBadge()}
function livePaint(){liveBadge();if(!liveOpen())return;const n=$('lvnote');if(n)n.innerHTML=liveNote();bdPaint()}
// how many others are on, shown on the World button, where the leaderboard lives
function liveBadge(){const e=document.querySelector('#hnav em.on');if(!e)return;const n=LIVE.on?liveCount():0;e.hidden=!n;
 if(n&&e.textContent!==String(n)){e.textContent=n;e.setAttribute('aria-label',`${plural(n,'player')} online`)}}

setInterval(()=>{liveTick();liveBadge();if(LIVE.state==='ready'&&liveOpen()&&Date.now()-LIVE.read>30000)liveRead()},2000);
// someone who joined before is back on as soon as the game loads
setTimeout(()=>{if(LIVE.on&&liveSet())liveJoin()},0);
