// The online leaderboard: who is playing right now, and each player's saved score.
// It talks to the Supabase project named in config.js. With no project set, the game plays as before.
const CFG=window.CD_CONFIG||{},LIVEKEY='chasingdots.live';
const LIVE={on:false,state:'idle',client:null,uid:'',channel:null,joined:false,online:{},saved:[],error:'',sent:'',kept:'',wrote:0,writing:null,read:0,conn:null,tracked:0,doing:'',leaving:null};
try{LIVE.on=!!JSON.parse(localStorage.getItem(LIVEKEY)||'null')?.on}catch{}
const liveStore=()=>{try{localStorage.setItem(LIVEKEY,JSON.stringify({on:LIVE.on}))}catch{}};

/* ---------- Is anyone there? ----------
   Downloads are what the free database plan would run out of first, so a tab nobody is looking at stops asking
   for news. Your own progress still saves */
const IDLE=300000;let lastInput=Date.now();
for(const n of ['pointerdown','pointermove','keydown','wheel','touchstart'])addEventListener(n,()=>lastInput=Date.now(),{passive:true,capture:true});
const unwatched=()=>document.visibilityState!=='visible'||Date.now()-lastInput>IDLE;

/* a secret key would hand every visitor the whole database, so it is refused */
function liveSecret(key){if(/^sb_secret_/.test(key))return true;try{return JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role'}catch{return false}}
const liveURL=()=>String(CFG.url||'').trim().replace(/\/+$/,'').replace(/\/rest\/v1$/,''),liveKey=()=>String(CFG.key||'').trim();
const liveSet=()=>/^https:\/\//.test(liveURL())&&!!liveKey()&&!liveSecret(liveKey());

/* ---------- Who you are on the board ----------
   You're your account, on every device, and every account is on the board. Signed out, you can only look. */
// read from storage, because this file runs before cloud.js does
const accountHere=()=>{try{return String(JSON.parse(localStorage.getItem('chasingdots.cloud'))?.user||'')}catch{return ''}};
let liveGuest=null;
const visitor=lib=>liveGuest||(liveGuest=lib.createClient(liveURL(),liveKey())); // for looking, and for moving old visitor entries
if(!accountHere())LIVE.on=false;

/* ---------- What you're doing ---------- */
function liveAct(){
 if(scr==='play'&&stage&&run){
  if('autofocus' in stage&&M){const L=run.shots.filter(q=>!q.sighter&&q.landed);return {s:'match',ev:M.ev.name,sight:!!run.sight,n:L.length,of:Number.isFinite(stage.n)&&stage.n<99?stage.n:0,t:r3(L.reduce((a,q)=>a+(q.score||0),0))}}
  return {s:stage.career?'drill':'cold'}}
 return {s:scr==='hub'?(career()?.off?'year':'club'):scr==='menu'?'cold':'menu'}}
function liveStatus(a){
 if(a?.s==='match'){const ev=String(a.ev||'a match').slice(0,40),n=Math.max(0,a.n|0),of=Math.max(0,a.of|0),t=Number(a.t)||0;
  return `Shooting the ${ev}: ${a.sight?'sighting in':n?`${n}${of?` of ${of}`:''} shots${t?`, ${+t.toFixed(3)}`:''}`:'on the line'}`}
 return {drill:'On the practice range',cold:'Trying the mountain range',club:'In the club house',year:'Taking a year off'}[a?.s]||'Here now'}
const liveSeen=at=>{const d=Math.floor((Date.now()-at)/864e5);return !at?'Not here now':d<1?'Played today':d===1?'Played yesterday':`Played ${d} days ago`};

/* ---------- Connecting ---------- */
const liveLib=()=>window.supabase?.createClient?Promise.resolve(window.supabase):new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';s.onload=()=>window.supabase?.createClient?ok(window.supabase):no(Error('library'));s.onerror=()=>{s.remove();no(Error('library'))};document.head.appendChild(s)});

function liveConnect(){
 if(!liveSet())return Promise.resolve(false);
 if(LIVE.conn)return LIVE.conn;
 LIVE.state='connecting';LIVE.error='';
 return LIVE.conn=(async()=>{
  const lib=await liveLib(),account=!!accountHere();
  LIVE.client=account?await cloudConnect():visitor(lib);
  const {data}=await LIVE.client.auth.getSession(),user=data?.session?.user;LIVE.uid=user&&account&&nameIn(data.session)?user.id:'';
  // looking shows nobody: only a signed in player is counted
  liveListen();
  LIVE.state='ready';return true})().catch(()=>{LIVE.state='failed';LIVE.error='The online board can’t be reached right now.';LIVE.conn=null;livePaint();return false})}

// the shared room, which says who's here and what they're doing
function liveListen(){
 const ch=LIVE.channel=LIVE.client.channel('chasing-dots-board');
 ch.on('presence',{event:'sync'},()=>{if(ch!==LIVE.channel)return;LIVE.online=ch.presenceState();livePaint()})
  .subscribe(status=>{if(ch!==LIVE.channel)return;LIVE.joined=status==='SUBSCRIBED';if(LIVE.joined){LIVE.sent='';LIVE.tracked=0;liveTick()}livePaint()})}
// a tab left alone steps out of the room, so it isn't sent everyone else's comings and goings
function liveNap(){
 const ch=LIVE.channel;if(!ch)return;
 LIVE.channel=null;LIVE.joined=false;LIVE.online={};livePaint();
 LIVE.leaving=Promise.resolve(LIVE.client.removeChannel(ch)).catch(()=>{}).finally(()=>{LIVE.leaving=null})}

// every row with its card: by far the biggest download, so it's only read while the leaderboard is open
async function liveRead(){
 LIVE.read=Date.now();
 const {data,error}=await LIVE.client.from('board').select('id,card,updated_at').order('updated_at',{ascending:false}).limit(200);
 if(error){LIVE.error='Saved scores can’t be read. The database may be paused or not set up yet.'}
 else{LIVE.error='';LIVE.saved=data||[]}
 livePaint()}

/* keeps your presence current, and your saved score when something in it changes */
function liveTick(){
 if(!LIVE.on||!LIVE.uid||LIVE.state!=='ready')return;
 const card=accountHere()&&otherOwner()?null:myRow(),act=liveAct(),payload={u:LIVE.uid,act};
 // your card is already saved on the board, so this only says you're here and what you're doing.
 // Going somewhere else is sent at once, a running score no more than every 30 seconds
 if(LIVE.joined&&card){const j=JSON.stringify(payload);if(j!==LIVE.sent&&(act.s!==LIVE.doing||Date.now()-LIVE.tracked>=30000)){
  LIVE.sent=j;LIVE.doing=act.s;LIVE.tracked=Date.now();Promise.resolve(LIVE.channel.track(payload)).catch(()=>{LIVE.sent=''})}}
 if(!card)return;
 if(accountHere()&&otherOwner())return; // a career belonging to someone else's account isn't posted under yours
 const j=JSON.stringify(card);
 if(!LIVE.writing&&scr!=='play'&&j!==LIVE.kept&&Date.now()-LIVE.wrote>10000){
  LIVE.writing=liveWrite(card)
   .then(({error})=>{if(error){LIVE.error='Your score couldn’t be saved.';livePaint()}else LIVE.kept=j},()=>{}).finally(()=>{LIVE.writing=null;LIVE.wrote=Date.now()})}}

const liveWrite=async card=>LIVE.client.from('board').upsert({id:LIVE.uid,card});

async function liveJoin(){
 if(!accountHere())return;
 LIVE.on=true;LIVE.sent='';LIVE.kept='';LIVE.wrote=0;liveStore();
 if(!await liveConnect())return;
 if(!LIVE.uid){LIVE.error='Sign in to take your place on the board.';liveRedraw();return}
 LIVE.error='';liveTick();liveRedraw();
 if(typeof onlineTick==='function'){mpRead();noticeRead()}}

// forget the connection, so the next one is made as whoever you are now
async function liveRestart(){
 try{await LIVE.conn;await LIVE.writing;await LIVE.leaving;if(LIVE.channel){await LIVE.channel.untrack();await LIVE.client.removeChannel(LIVE.channel)}}catch{}
 Object.assign(LIVE,{conn:null,client:null,channel:null,uid:'',joined:false,online:{},saved:[],sent:'',kept:'',wrote:0,read:0,tracked:0,doing:'',leaving:null,state:'idle',error:''});
 Object.assign(MP,{state:'idle',clubs:[],members:[],cards:new Map(),at:0,msg:''})}

// whoever played here as a visitor, before accounts, keeps their place and their club when they sign in
async function liveAdopt(account){
 const v=visitor(await liveLib()),{data}=await v.auth.getSession();
 if(!data?.session?.user?.is_anonymous)return true;
 let res=await v.rpc('board_release');
 if(!res.error)res=await account.rpc('board_claim',{p_code:res.data});
 if(res.error){console.warn('Leaderboard:',res.error.message);return !/fetch|network|load failed/i.test(res.error.message||'')} // no connection: try again later
 await v.auth.signOut({scope:'local'});return true}

// run after signing in, and at each start while signed in. True once the board matches the account
async function liveAccount(){
 LIVE.moving=true; // so a club isn't taken for lost halfway through
 const who=accountHere();
 try{
  await liveRestart();
  const account=await cloudConnect();if(!account)return false;
  const {data,error}=await account.auth.getUser();
  if(error||!data?.user||!await liveAdopt(account)||accountHere()!==who)return false; // signed out meanwhile
  LIVE.on=true;liveStore();
 }finally{LIVE.moving=false}
 await liveJoin();
 return true}
// signing out leaves the account's last score up, and stops this device posting
async function liveSignedOut(){LIVE.on=false;liveStore();await liveRestart();liveBadge();noticePaint()}
/* ---------- Rows for the board, other players only ---------- */
function liveRows(){
 if(!liveSet())return [];
 const rows=new Map();
 for(const r of LIVE.saved){if(r.id===LIVE.uid)continue;if(r.card?.name)rows.set(r.id,{...playerClean(r.card),key:r.id,live:false,seen:Date.parse(r.updated_at)||0})}
 for(const p of Object.values(LIVE.online).flat()){if(!p?.u||p.u===LIVE.uid)continue;
  const row=p.c?{...playerClean(p.c),key:p.u}:rows.get(p.u); // a tab opened before 2.0 still sends its card
  if(row)rows.set(p.u,{...row,live:true,act:p.act})}
 return [...rows.values()]}
const liveCount=()=>new Set(Object.values(LIVE.online).flat().filter(p=>p?.u&&p.u!==LIVE.uid).map(p=>p.u)).size;

/* ---------- On the Leaderboard screen ---------- */
const PROFILE='your shooter’s name, look, home, club, stats, trait, records and what you’re shooting';
// nothing to read for someone who's on it, beyond how many are here. Anyone else is told how to get on
function livePanelHTML(){
 if(!liveSet())return '';
 const who=accountHere(),note=`<p class="mpfine" id="lvnote" role="status">${liveNote()}</p>`;
 if(LIVE.on&&LIVE.uid)return `<p class="mpfine">${career()?`You’re on it as ${esc(who)}.`:'Start a career to put a score up.'} <span id="lvnote" role="status">${liveNote()}</span></p>`;
 if(who&&CLOUD.on)return `<p>Your score goes up as soon as the board can be reached.</p>${note}`;
 return `<section class="joinbox"><p>Sign in to put your score up. Everyone who plays can see ${PROFILE}.</p><button type="button" class="go" id="lvsign">${who?'Sign in':'Create an account or sign in'}</button>${note}</section>`}
function liveNote(){return LIVE.error?esc(LIVE.error):LIVE.state==='connecting'?'Connecting.':LIVE.state==='ready'?`${plural(liveCount(),'other player')} connected now.`:''}
function liveBind(){on('lvsign',()=>cloudDlg(!accountHere()))}
const liveOpen=()=>!$('veil').hidden&&!!$('bdlist');
// rebuilding the screen would shut a picker that's open, so while one has the focus only the list is redrawn
function liveRedraw(){if(liveOpen()&&document.activeElement?.tagName==='SELECT')return livePaint();if(liveOpen())keepScroll(bdDlg);liveBadge()}
function livePaint(){liveBadge();if(!liveOpen())return;const n=$('lvnote');if(n)n.innerHTML=liveNote();bdPaint()}
// how many others are on, shown on the World button, where the leaderboard lives
function liveBadge(){const e=document.querySelector('#hbar em.on');if(!e)return;const n=LIVE.on?liveCount():0;e.hidden=!n;
 if(n&&e.textContent!==String(n)){e.textContent=n;e.setAttribute('aria-label',`${plural(n,'player')} online`)}}

setInterval(()=>{
 if(LIVE.state==='ready'){
  if(Date.now()-lastInput>IDLE)liveNap();
  else if(!LIVE.channel&&!LIVE.leaving&&document.visibilityState==='visible')liveListen()}
 liveTick();liveBadge();
 if(LIVE.state==='ready'&&liveOpen()&&!unwatched()&&Date.now()-LIVE.read>60000)liveRead()},2000);
