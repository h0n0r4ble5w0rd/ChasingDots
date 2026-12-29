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

/* ---------- Who you are on the board ----------
   With a cloud save account, you're that account on every device, and you're on the board unless you leave.
   Without one, you're a visitor known only to this browser, and only if you choose to join. */
// read from storage, because this file runs before cloud.js does
const accountHere=()=>{try{return String(JSON.parse(localStorage.getItem('chasingdots.cloud'))?.user||'')}catch{return ''}};
let liveGuest=null;
const visitor=lib=>liveGuest||(liveGuest=lib.createClient(liveURL(),liveKey()));

/* ---------- What you're doing ---------- */
function liveAct(){
 if(scr==='play'&&stage&&run){
  if('autofocus' in stage&&M){const L=run.shots.filter(q=>!q.sighter&&q.landed);return {s:'match',ev:M.ev.name,sight:!!run.sight,n:L.length,of:Number.isFinite(stage.n)&&stage.n<99?stage.n:0,t:Math.round(L.reduce((a,q)=>a+(q.score||0),0)*10)/10}}
  return {s:stage.career?'drill':'cold'}}
 return {s:scr==='hub'?(career()?.off?'year':'club'):scr==='menu'?'cold':'menu'}}
function liveStatus(a){
 if(a?.s==='match'){const ev=String(a.ev||'a match').slice(0,40),n=Math.max(0,a.n|0),of=Math.max(0,a.of|0),t=Number(a.t)||0;
  return `Shooting the ${ev}: ${a.sight?'sighting in':n?`${n}${of?` of ${of}`:''} shots${t?`, ${t.toFixed(1)}`:''}`:'on the line'}`}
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
  const {data}=await LIVE.client.auth.getSession(),user=data?.session?.user;LIVE.uid=user&&(!account||nameIn(data.session))?user.id:'';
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
 const card=accountHere()&&otherOwner()?null:myRow(),payload={u:LIVE.uid,c:card,act:liveAct()};
 if(LIVE.joined&&card){const j=JSON.stringify(payload);if(j!==LIVE.sent){LIVE.sent=j;Promise.resolve(LIVE.channel.track(payload)).catch(()=>{LIVE.sent=''})}}
 if(!card)return;
 if(accountHere()&&otherOwner())return; // a career belonging to someone else's account isn't posted under yours
 const j=JSON.stringify(card);
 if(!LIVE.writing&&scr!=='play'&&j!==LIVE.kept&&Date.now()-LIVE.wrote>10000){
  LIVE.writing=liveWrite(card)
   .then(({error,left})=>{if(left)return;if(error){LIVE.error='Your score couldn’t be saved.';livePaint()}else{LIVE.kept=j;liveRead()}},()=>{}).finally(()=>{LIVE.writing=null;LIVE.wrote=Date.now()})}}

// an account's choice to leave holds everywhere, including on devices that were already open
async function liveWrite(card){
 const db=LIVE.client,id=LIVE.uid;
 if(accountHere()){const {data,error}=await db.auth.getUser();
  if(error||!data?.user)return {error:error||Error('signed out')};
  if(data.user.user_metadata?.board===false){LIVE.on=false;liveStore();await LIVE.channel?.untrack();liveRedraw();noticePaint();return {left:true}}}
 return db.from('board').upsert({id,card})}

async function liveJoin(){
 LIVE.on=true;LIVE.sent='';LIVE.kept='';LIVE.wrote=0;liveStore();
 if(!await liveConnect())return;
 if(!LIVE.uid&&accountHere()){LIVE.error='Sign in to Cloud saves to take your place on the board.';liveRedraw();return}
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

// forget the connection, so the next one is made as whoever you are now
async function liveRestart(){
 try{await LIVE.conn;await LIVE.writing;if(LIVE.channel){await LIVE.channel.untrack();await LIVE.client.removeChannel(LIVE.channel)}}catch{}
 Object.assign(LIVE,{conn:null,client:null,channel:null,uid:'',joined:false,online:{},saved:[],sent:'',kept:'',wrote:0,state:'idle',error:''});
 Object.assign(MP,{state:'idle',clubs:[],members:[],cards:new Map(),at:0,msg:''})}

// whoever played here as a visitor keeps their place and their club when they sign in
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
  LIVE.on=data.user.user_metadata?.board!==false;liveStore();
 }finally{LIVE.moving=false}
 if(LIVE.on)await liveJoin();else{liveBadge();noticePaint()}
 return true}
// signing out leaves the account's last score up, and stops this device posting
async function liveSignedOut(){LIVE.on=false;liveStore();await liveRestart();liveBadge();noticePaint()}
// joining or leaving is remembered with the account, so every device agrees
async function liveChoose(on){
 if(!accountHere())return;
 const c=await cloudConnect(),r=await c?.auth.updateUser({data:{board:on}}).catch(e=>({error:e}));
 if(!r||r.error)LIVE.error='That choice couldn’t be saved to your account. Try again when you’re connected.'}

/* ---------- Rows for the board, other players only ---------- */
function liveRows(){
 if(!liveSet())return [];
 const rows=new Map();
 for(const r of LIVE.saved){if(r.id===LIVE.uid)continue;if(r.card?.name)rows.set(r.id,{...playerClean(r.card),key:r.id,live:false,seen:Date.parse(r.updated_at)||0})}
 for(const p of Object.values(LIVE.online).flat()){if(!p?.u||!p.c||p.u===LIVE.uid)continue;rows.set(p.u,{...playerClean(p.c),key:p.u,live:true,act:p.act})}
 return [...rows.values()]}
const liveCount=()=>new Set(Object.values(LIVE.online).flat().filter(p=>p?.u&&p.u!==LIVE.uid).map(p=>p.u)).size;

/* ---------- On the Leaderboard screen ---------- */
const PROFILE='your shooter’s name, look, home, club, stats, trait, records and what you’re shooting';
function livePanelHTML(){
 if(!liveSet())return '';
 const who=accountHere();
 const body=LIVE.on&&LIVE.uid?`<p>You’re on it${who?` as your account, ${esc(who)}`:''}${career()?'. Your score keeps itself up to date':'. Start a career to put a score up'}.</p><button type="button" class="alt" id="lvleave">Leave and remove my score</button><p class="mpfine">Leaving also takes you out of your player club. If you founded it, the longest serving member takes over.</p>`
  :who&&!CLOUD.on?`<p>Your account, ${esc(who)}, goes on the board once you’re signed in.</p><button type="button" class="go" id="lvsign">Sign in</button>`
  :who?`<p>Your account is off the board. Come back and everyone who plays can see ${PROFILE}.</p><button type="button" class="go" id="lvjoin">Put me back on the board</button>`
  :`<p>Sign in to Cloud saves and you’re added by itself. You can also join without an account. Either way, everyone who plays can see ${PROFILE}, and you get update warnings in the game.</p><button type="button" class="go" id="lvjoin">Join without an account</button>`;
 return `<section class="joinbox"><h3>Online leaderboard</h3>${body}<p class="mpfine" id="lvnote" role="status">${liveNote()}</p></section>`}
function liveNote(){return LIVE.error?esc(LIVE.error):LIVE.state==='connecting'?'Connecting.':LIVE.state==='ready'?`${plural(liveCount(),'other player')} connected now.`:''}
function liveBind(){on('lvjoin',async()=>{const b=$('lvjoin');b.disabled=true;b.textContent='Joining';await liveChoose(true);liveJoin()});on('lvsign',()=>cloudDlg());
 on('lvleave',async()=>{playSound('click');await liveChoose(false);await liveLeave();liveRedraw()})}
const liveOpen=()=>!$('veil').hidden&&!!$('bdlist');
function liveRedraw(){if(liveOpen())keepScroll(bdDlg);liveBadge()}
function livePaint(){liveBadge();if(!liveOpen())return;const n=$('lvnote');if(n)n.innerHTML=liveNote();bdPaint()}
// how many others are on, shown on the World button, where the leaderboard lives
function liveBadge(){const e=document.querySelector('#hnav em.on');if(!e)return;const n=LIVE.on?liveCount():0;e.hidden=!n;
 if(n&&e.textContent!==String(n)){e.textContent=n;e.setAttribute('aria-label',`${plural(n,'player')} online`)}}

setInterval(()=>{liveTick();liveBadge();if(LIVE.state==='ready'&&liveOpen()&&Date.now()-LIVE.read>30000)liveRead()},2000);
// a visitor who joined before is back on as soon as the game loads. Accounts are handled by cloud.js
setTimeout(()=>{if(LIVE.on&&liveSet()&&!accountHere())liveJoin()},0);
