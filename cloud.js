// Accounts: a username and password, and a copy of each career kept in Supabase (see cloud-saves.sql).
// Rules this file keeps: the career on this device is the one being played; nothing here blocks the game;
// nothing is replaced without the old copy being set aside; and two different versions are the player's choice.
const BUILD=2027010101; // matches version.json. Raise both with every release
const ACCOUNT_DOMAIN='h0n0r4ble5w0rd.github.io'; // never change this: accounts are stored as player.name@ it. No mail is sent
const CLOUDKEY='chasingdots.cloud',CLOUD={client:null,conn:null,on:false,state:'',note:'',ask:null,busy:null,list:[],read:0,wrote:0,boarded:false,boardTry:0};
let cloudKeep={user:'',had:false,marks:{},owner:{}}; // what this device last synced, kept apart from the career itself
try{const k=JSON.parse(localStorage.getItem(CLOUDKEY));if(k&&typeof k==='object')cloudKeep={user:String(k.user||''),had:!!(k.had||k.user),marks:k.marks||{},owner:k.owner||{}}}catch{}
const cloudStore=()=>{try{localStorage.setItem(CLOUDKEY,JSON.stringify(cloudKeep))}catch{}};

/* ---------- Which career is which ---------- */
const cloudHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(36)};
// given to a career once, then carried in the save wherever it goes
const cidOf=(o,nm)=>typeof o.cid==='string'&&/^[a-z0-9-]{6,48}$/.test(o.cid)?o.cid:`c-${(nm.s>>>0).toString(36)}-${cloudHash(String(o.name))}`;
// key order doesn't matter, and time ticking by isn't worth an upload on its own
const sorted=v=>Array.isArray(v)?v.map(sorted):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,sorted(v[k])])):v;
const careerHash=q=>cloudHash(JSON.stringify(sorted({...q,secs:0})));
const synced=(rev,q,at)=>({rev,hash:careerHash(q),at});
const markKey=cid=>`${cloudKeep.user}/${cid}`;
const inCareer=()=>!!C&&C.kid==null&&!C.versus; // the back yard isn't saved online
const otherOwner=()=>{const who=C&&cloudKeep.owner[C.cid];return who&&who!==cloudKeep.user?who:''};
const dirty=()=>{const m=cloudKeep.marks[markKey(C.cid)];return !m||m.hash!==careerHash(C)};
const deviceName=()=>{const a=navigator.userAgent;return /iPhone/.test(a)?'an iPhone':/iPad/.test(a)?'an iPad':/Android/.test(a)?'an Android device':/Windows/.test(a)?'a Windows computer':/Mac/.test(a)?'a Mac':'another device'};
const asking=()=>{if(CLOUD.ask&&CLOUD.ask.cid!==C?.cid)CLOUD.ask=null;return CLOUD.ask}; // only ever about the career in play
const agoText=at=>{const m=Math.max(0,Math.round((Date.now()-Date.parse(at))/6e4));return !Number.isFinite(m)?'':m<2?'just now':m<60?`${m} minutes ago`:m<1440?`${plural(Math.floor(m/60),'hour')} ago`:`${plural(Math.floor(m/1440),'day')} ago`};

/* ---------- Talking to the database ---------- */
function cloudConnect(){
 if(!liveSet())return Promise.resolve(null);
 return CLOUD.conn||(CLOUD.conn=(async()=>{const lib=await liveLib();
  // its own session, so signing in never touches the leaderboard's
  CLOUD.client=lib.createClient(liveURL(),liveKey(),{auth:{storageKey:'chasingdots.account',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  return CLOUD.client})().catch(()=>{CLOUD.conn=null;return null}))}
const nameIn=session=>/^player\.([a-z0-9_]+)@/.exec(session?.user?.email||'')?.[1]||'';
async function cloudSession(){
 const c=await cloudConnect();if(!c)return false;
 const {data}=await c.auth.getSession(),who=nameIn(data?.session);
 CLOUD.on=!!who;if(who&&who!==cloudKeep.user){cloudKeep.user=who;cloudKeep.had=true;cloudStore()}
 return CLOUD.on}
async function cloudCall(fn,args){
 const {data,error}=await CLOUD.client.rpc(fn,args);
 if(error){const e=Error(error.message||'failed');e.code=error.code;throw e}
 return data}
function cloudFail(e){
 console.warn('Cloud save:',e?.message||e);
 const m=String(e?.message||'');
 if(e?.code==='PGRST202'||/could not find the function/i.test(m)){CLOUD.state='setup';CLOUD.note='Accounts aren’t set up for this game yet.'}
 else if(/sign_in|jwt|permission denied/i.test(m)){CLOUD.on=false;CLOUD.state='signin';CLOUD.note='Sign in again to keep saving online.'}
 else if(/too_many/.test(m)){CLOUD.state='full';CLOUD.note='This account holds as many careers as it can.'}
 else if(/bad_save/.test(m)){CLOUD.state='refused';CLOUD.note='The cloud couldn’t take this save. It’s still safe on this device.'}
 else{CLOUD.state='offline';CLOUD.note='The cloud can’t be reached. Your career is safe on this device and will upload later.'}
 cloudPaint()}
const cloudGood=()=>{CLOUD.state='';CLOUD.note='';cloudPaint()};

/* ---------- Sending this device's career up ---------- */
function cloudPush(force){
 if(CLOUD.busy)return CLOUD.busy;
 if(!CLOUD.on||!inCareer()||asking()||otherOwner()||(!force&&(['old','setup','full'].includes(CLOUD.state)||!dirty())))return Promise.resolve();
 const cid=C.cid,key=markKey(cid),text=JSON.stringify(C),sent=synced(0,C),base=cloudKeep.marks[key]?.rev||0;
 CLOUD.busy=(async()=>{try{
  const r=await cloudCall('save_put',{p_career:cid,p_base:base,p_data:text,p_build:BUILD,p_device:deviceName()});
  if(r.ok){cloudKeep.marks[key]={...sent,rev:r.rev,at:new Date().toISOString()};cloudKeep.owner[cid]=cloudKeep.user;cloudStore();cloudGood()}
  else if(r.reason==='old_build'){CLOUD.state='old';CLOUD.note='A newer version of the game saved this career. Reload the page to keep saving online.';cloudPaint()}
  else{CLOUD.ask={cid,remote:r};cloudPaint();cloudPrompt()}
 }catch(e){cloudFail(e)}finally{CLOUD.busy=null;CLOUD.wrote=Date.now()}})();
 return CLOUD.busy}

// drawing a screen lets the game fill in details of its own (rivals, news), differently on each device.
// That isn't the player's progress, so a career that was up to date before the screen was drawn still is after
function cloudAsIs(draw){return function(...args){
 const career=C,key=CLOUD.on&&inCareer()?markKey(C.cid):'',m=key&&cloudKeep.marks[key],clean=!!m&&!asking()&&!dirty();
 const out=draw.apply(this,args);
 if(clean&&C===career&&cloudKeep.marks[key]===m){saveC();cloudKeep.marks[key]=synced(m.rev,C,m.at);cloudStore()}
 return out}}
const cloudRedraw=()=>{if(scr==='hub')hub();else if(scr==='title')title()};

/* ---------- Bringing a career down ---------- */
// swaps the career on this device for one from the cloud, setting the current one aside first
async function cloudTake(cid,rev){
 const g=await cloudCall('save_get',{p_career:cid,p_rev:rev??null});
 if(!g)throw Error('gone');
 if(g.build>BUILD){CLOUD.state='old';CLOUD.note='A newer version of the game saved that career. Reload the page, then try again.';cloudPaint();return false}
 const was=C;let o=null;try{o=tidy(JSON.parse(g.data))}catch(e){console.warn('Cloud save:',e.message)}
 if(!o){if(was)namesOf(was);CLOUD.state='refused';CLOUD.note='That save can’t be read, so nothing was changed.';cloudPaint();return false}
 if(oldCareer(o)){o.cid=cid;const ok=legacyKeep(o,JSON.stringify({...JSON.parse(g.data),cid}),{up:1});if(was)namesOf(was);
  if(ok){cloudKeep.owner[cid]=cloudKeep.user;cloudStore();cloudGood()}return ok?'retired':false}
 o.cid=cid;setAside();C=o;saveC();
 cloudKeep.owner[cid]=cloudKeep.user;cloudKeep.marks[markKey(cid)]=synced(g.rev,C,g.saved_at);cloudStore();
 if(CLOUD.ask?.cid===cid)CLOUD.ask=null;
 cloudGood();return true}
// going back to an older version makes it the newest, so every device gets it
async function cloudRewind(cid,rev){
 await cloudPush();
 const top=(await cloudCall('save_get',{p_career:cid,p_rev:null}))?.rev;
 if(!await cloudTake(cid,rev))return false;
 cloudKeep.marks[markKey(cid)]={rev:top,hash:''};cloudStore();
 await cloudPush(true);return true}

/* ---------- Seeing what's up there ---------- */
const quiet=()=>(scr==='title'||scr==='hub')&&$('veil').hidden;
async function cloudCheck(){
 if(!CLOUD.on)return;
 CLOUD.read=Date.now();
 try{
  CLOUD.list=await cloudCall('save_list')||[];
  if(CLOUD.state==='offline')cloudGood();
  if(!inCareer()||otherOwner())return cloudPaint();
  const r=CLOUD.list.find(q=>q.career===C.cid),key=markKey(C.cid),m=cloudKeep.marks[key];
  if(!r){if(m){delete cloudKeep.marks[key];cloudStore()}return cloudPush()}
  if(m&&m.rev===r.rev)return cloudPush();
  // the cloud has moved on. With nothing unsaved here, take it; otherwise the upload finds out and asks
  if(m&&!dirty()&&quiet()){if(await cloudTake(C.cid)===true){CLOUD.note=`Loaded your newer save from ${r.device||'another device'}.`;cloudRedraw()}return}
  if(!m||dirty())return cloudPush(true);
 }catch(e){cloudFail(e)}}
// signed in players are on the leaderboard, see live.js
async function cloudBoard(){
 CLOUD.boardTry=Date.now();
 try{CLOUD.boarded=await liveAccount()}catch(e){console.warn('Leaderboard:',e?.message||e)}}
/* Retired careers belong to the account too: any this device holds that the cloud hasn't seen go up,
   and any in the cloud that this device doesn't hold come down, so the Legacy page is there on every device */
const lookedAt=new Set();
async function cloudLegacy(){
 if(!CLOUD.on)return false;let came=false;
 try{
  for(const r of legacyMine()){if(r.up&&legacyOwner(r))continue;
   const o=peek(r.raw);if(!o)continue;
   let base=cloudKeep.marks[markKey(r.cid)]?.rev||0,res=await cloudCall('save_put',{p_career:r.cid,p_base:base,p_data:r.raw,p_build:BUILD,p_device:deviceName()});
   if(!res.ok&&res.reason==='conflict'){ // played further on another device: keep whichever got further
    const g=await cloudCall('save_get',{p_career:r.cid,p_rev:null}),far=peek(g.data);
    if(far&&(far.secs||0)>=(o.secs||0)){legacySet(r.cid,{raw:g.data,rank:null});res={ok:true,rev:g.rev}}
    else res=await cloudCall('save_put',{p_career:r.cid,p_base:res.rev,p_data:r.raw,p_build:BUILD,p_device:deviceName()})}
   if(res.ok){cloudKeep.owner[r.cid]=cloudKeep.user;cloudStore();legacySet(r.cid,{up:1})}}
  for(const q of CLOUD.list){if(retired(q.career)||lookedAt.has(q.career)||C&&C.cid===q.career)continue;
   const g=await cloudCall('save_get',{p_career:q.career,p_rev:null});lookedAt.add(q.career);
   let d=null;try{d=JSON.parse(g.data)}catch{}
   if(!d||d.legend===false||d.kid!=null||typeof d.name!=='string')continue;
   if(legacyKeep({cid:q.career},JSON.stringify({...d,cid:q.career}),{up:1,seen:1})){cloudKeep.owner[q.career]=cloudKeep.user;cloudStore();came=true}}
 }catch(e){cloudFail(e)}
 return came}
async function cloudStart(){
 try{if(await cloudSession()){await cloudCheck();if(await cloudLegacy()&&scr==='title'&&$('veil').hidden)title();await cloudBoard()}else if(cloudKeep.user){CLOUD.state='signin';CLOUD.note='Sign in again to keep saving online.'}}
 catch(e){cloudFail(e)}
 cloudPaint()}

/* ---------- Signing in ---------- */
// asked before making an account, so a half set up project never leaves a username stuck waiting for an email
async function cloudOpen(){
 try{const r=await fetch(`${liveURL().replace(/\/+$/,'')}/auth/v1/settings`,{headers:{apikey:liveKey()}});if(!r.ok)return true;const s=await r.json();
  return !s.disable_signup&&s.external?.email!==false&&s.mailer_autoconfirm!==false}catch{return true}}
async function cloudSign(create,user,pass){
 const c=await cloudConnect();if(!c)return 'The cloud can’t be reached. Check your connection and try again.';
 if(create&&!await cloudOpen())return 'Accounts aren’t switched on for this game yet.';
 const who={email:`player.${user}@${ACCOUNT_DOMAIN}`,password:pass};
 let res;try{res=await (create?c.auth.signUp(who):c.auth.signInWithPassword(who))}catch(e){res={error:e}}
 const {data,error}=res;
 if(error){const k=`${error.code||''} ${error.message||''}`;console.warn('Account:',k);
  return /already/i.test(k)?'That username is taken.':/invalid.?(login|credentials)/i.test(k)?'Wrong username or password.':/weak|password should|pwned/i.test(k)?'Pick a longer or less common password.'
   :/rate.?limit|too many|429/i.test(k)?'Too many tries. Wait a few minutes.':/signup|provider|confirm|email/i.test(k)?'Accounts aren’t switched on for this game yet.':'That didn’t work. Check your connection and try again.'}
 if(!data?.session)return 'Accounts aren’t switched on for this game yet.';
 cloudKeep.user=user;cloudKeep.had=true;CLOUD.on=true;CLOUD.ask=null;CLOUD.list=[];cloudStore();cloudGood();
 await cloudCheck();await cloudLegacy();await cloudBoard();return ''}
async function cloudSignOut(){
 await cloudPush();
 try{await CLOUD.client?.auth.signOut({scope:'local'})}catch{}
 CLOUD.on=false;CLOUD.ask=null;CLOUD.list=[];CLOUD.state='';CLOUD.note='';CLOUD.boarded=false;cloudKeep.user='';cloudStore();await liveSignedOut();cloudPaint()}

/* ---------- What the player sees ---------- */
const cloudLine=()=>CLOUD.ask?'Two versions of your career. Choose one':CLOUD.on?(CLOUD.note||`Signed in as ${cloudKeep.user}`):cloudKeep.user?'Sign in again to keep saving online':'Not signed in';
function cloudPaint(){const t=$('acctline');if(t)t.textContent=cloudLine();const n=$('cnote');if(n)n.textContent=CLOUD.note}
function cloudPrompt(){if(asking()&&!CLOUD.ask.later&&quiet())askDlg()}
const cloudClose=()=>scr==='hub'?hub():title();

function askDlg(){
 const a=asking();if(!a)return cloudDlg();const r=a.remote;
 openDlg(`<h2 id="dt">Which one do you want?</h2><p>This career is different online. The one you don’t pick is kept.</p>
  <p><b>Online:</b> ${esc(r.name||'Career')}, season ${r.season|0}. Saved ${agoText(r.saved_at)} on ${esc(r.device||'another device')}.</p><p><b>On this device:</b> ${esc(C.name)}, season ${C.season}.</p>
  <p id="cnote" role="status"></p>${acts([['cmine','Keep this device’s'],['cthem','Use the online one'],['no','Decide later']])}`,'no');
 $('no').dataset.esc=1;
 on('no',()=>{a.later=true;cloudClose()});
 on('cmine',async()=>{cloudKeep.marks[markKey(a.cid)]={rev:r.rev,hash:''};cloudStore();CLOUD.ask=null;shut();await cloudPush(true);if(quiet())cloudDlg()});
 on('cthem',async()=>{
  // this device's goes into the history first, so picking the other one loses nothing
  const key=markKey(a.cid),was=cloudKeep.marks[key];cloudKeep.marks[key]={rev:r.rev,hash:''};CLOUD.ask=null;shut();
  await cloudPush(true);
  if(asking())return askDlg();
  if(dirty()){if(was)cloudKeep.marks[key]=was;else delete cloudKeep.marks[key];cloudStore();CLOUD.ask=a;return askDlg()} // couldn't upload: nothing changes
  try{await cloudRewind(a.cid,r.rev)}catch(e){cloudFail(e)}
  cloudDlg()})}

const careerText=q=>`${esc(q.name||'Career')}, season ${q.season|0}`;
function cloudDlg(create){
 if(!CLOUD.on)return signDlg(create===true);
 if(asking()){CLOUD.ask.later=false;return askDlg()}
 const here=inCareer()?C.cid:'',rows=CLOUD.list.map(q=>`<li><b>${careerText(q)}</b><span>${retired(q.career)?'Retired to your Legacy page':`Saved ${agoText(q.saved_at)} on ${esc(q.device||'another device')}${q.career===here?'. This is the one you’re playing':''}`}</span><div class="acts">${retired(q.career)?`<button type="button" class="alt" data-legacy="${esc(q.career)}">See the career</button>`:`${q.career===here?'':`<button type="button" class="alt" data-take="${esc(q.career)}">Play on this device</button>`}<button type="button" class="alt" data-hist="${esc(q.career)}">Earlier versions</button>`}</div></li>`).join('');
 openDlg(`<h2 id="dt">Account</h2><p>Signed in as <b>${esc(cloudKeep.user)}</b>. Your career uploads by itself while you play.</p><p id="cnote" role="status">${esc(CLOUD.note)}</p>
  ${otherOwner()?`<p>${esc(C.name)}’s career on this device belongs to the account ${esc(otherOwner())}.</p><div class="acts"><button type="button" class="alt" id="cadd">Add a copy to mine</button></div>`:''}
  ${rows?`<ul class="clouds">${rows}</ul>`:'<p>No careers online yet. Yours appears here once you’ve left the back yard.</p>'}${onDevice()}
  ${acts([['csave','Save now'],['cout','Sign out'],['no','Close']])}`,'no');
 $('no').dataset.esc=1;on('no',cloudClose);bindOnDevice();
 on('csave',async()=>{CLOUD.note='';CLOUD.state='';await cloudPush(true);await cloudCheck();if(!CLOUD.ask){const done=!CLOUD.note;keepScroll(cloudDlg);if(done&&$('cnote'))$('cnote').textContent=inCareer()&&!otherOwner()?'Saved.':''}});
 on('cout',async()=>{await cloudSignOut();title()});
 on('cadd',()=>{cloudKeep.owner[C.cid]=cloudKeep.user;cloudStore();cloudCheck().then(()=>{if(!CLOUD.ask)cloudDlg()})});
 $('dlg').querySelectorAll('[data-take]').forEach(b=>b.onclick=async()=>{audio();b.disabled=true;try{await cloudPush();if(await cloudTake(b.dataset.take))title();else b.disabled=false}catch(e){cloudFail(e);b.disabled=false}});
 $('dlg').querySelectorAll('[data-hist]').forEach(b=>b.onclick=()=>{audio();historyDlg(b.dataset.hist)});
 $('dlg').querySelectorAll('[data-legacy]').forEach(b=>b.onclick=()=>{audio();legacyDlg(b.dataset.legacy)})}

async function historyDlg(cid){
 let L;try{L=await cloudCall('save_history',{p_career:cid})}catch(e){return cloudFail(e)}
 openDlg(`<h2 id="dt">Earlier versions</h2><p>Going back doesn’t delete anything: the newer versions stay in this list.</p><p id="cnote" role="status"></p><ul class="clouds">${L.map((q,i)=>`<li><b>${careerText(q)}</b><span>Saved ${agoText(q.saved_at)} on ${esc(q.device||'another device')}</span>${i?`<div class="acts"><button type="button" class="alt" data-rev="${q.rev|0}">Go back to this</button></div>`:''}</li>`).join('')}</ul>${acts([['no','Back']])}`,'no');
 $('no').dataset.esc=1;on('no',cloudDlg);
 $('dlg').querySelectorAll('[data-rev]').forEach(b=>b.onclick=async()=>{audio();b.disabled=true;try{if(await cloudRewind(cid,+b.dataset.rev))title();else b.disabled=false}catch(e){cloudFail(e);b.disabled=false}})}

function signDlg(create){
 openDlg(`<h2 id="dt">${create?'Create an account':'Sign in'}</h2><p>${create?'Usernames are 3 to 20 letters, numbers or _. Passwords need at least 8 characters. There’s no email, so there’s no reset link: write your password down. Your shooter’s profile appears on the public leaderboard.':'Sign in to pick up where you left off, on any device.'}</p>
  <form id="cform" novalidate><label for="cuser">Username</label><input id="cuser" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" value="${esc(cloudKeep.user)}">
  <label for="cpass">Password</label><input id="cpass" name="password" type="password" autocomplete="${create?'new-password':'current-password'}" maxlength="72">
  ${create?'<label for="cpass2">Password again</label><input id="cpass2" type="password" autocomplete="new-password" maxlength="72">':''}
  <p id="cerr" role="status"></p><div class="acts"><button class="go" id="cgo">${create?'Create account':'Sign in'}</button><button type="button" class="alt" id="cswap">${create?'I have an account':'Create an account'}</button><button type="button" class="alt" id="no">Close</button></div></form>${create?'':onDevice()}`,'cuser');
 $('no').dataset.esc=1;on('no',cloudClose);on('cswap',()=>signDlg(!create));bindOnDevice();
 $('cform').onsubmit=e=>{e.preventDefault();audio();accountSubmit('c',create,()=>{if(CLOUD.ask)askDlg();else cloudDlg()})}}

/* ---------- The account page: between Start Chasing and the game ---------- */
// a career from before accounts: never tied to one, on a device that has never signed in. It can still be played
const legacy=()=>!!C&&!cloudKeep.user&&!cloudKeep.had&&!cloudKeep.owner[C.cid];
// the career on this device isn't for whoever is here now: signed out of it, or signed in as someone else
const lockedOut=()=>liveSet()&&!!C&&(cloudKeep.user?!!otherOwner():!legacy());
let acctSkipped=false; // "Not now" is asked once a visit
async function startChasing(){
 if(!liveSet())return enterGame();
 if(cloudKeep.user){
  if(!await cloudConnect())return otherOwner()?accountPage(false):enterGame(); // offline: your own career still plays
  if(!await cloudSession())return accountPage(false);
  if(!C||otherOwner())await cloudCheck();
  return enterAccount()}
 if(acctSkipped&&legacy())return enterGame();
 accountPage(!cloudKeep.had&&!(C&&cloudKeep.owner[C.cid]))}
// into the game as whoever is signed in: their own career, or a new shooter if they have none
async function enterAccount(){
 if(C&&!otherOwner())return enterGame();
 await cloudLegacy(); // retired careers are filed first: they aren't ones to play
 let open=CLOUD.list.filter(q=>!retired(q.career));
 if(open.length===1){try{const got=await cloudTake(open[0].career);if(got===true)return enterGame();if(got==='retired')open=[]}catch(e){cloudFail(e)}}
 if(open.length||CLOUD.state){title();return cloudDlg()} // several to choose from, or theirs couldn't be fetched
 const fresh=legacyMine().find(r=>!r.seen);if(fresh){title();return} // the farewell comes first, then Start Chasing makes the new shooter
 make()}
function accountPage(create){
 shut();stage=null;run=null;mood='morning';go('make');
 const old=legacy(),name=old?esc(C.name):'';
 $('make').innerHTML=`<div class="figbox">${figure(old?C.look:draft,{},true)}</div><div class="paper big account"><h2>${create?'Create your account':'Sign in'}</h2>
  <p>${old?(create?`${name}’s career comes with you: your account keeps it online and follows you to any device.`:`Sign in and ${name}’s career comes with you.`):create?'Your account holds your shooter. Sign in on any device to pick up where you left off.':'Sign in to pick up where you left off.'}</p>
  <form id="aform" novalidate><label for="auser">Username</label><input id="auser" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" value="${esc(cloudKeep.user)}">
  <label for="apass">Password</label><input id="apass" name="password" type="password" autocomplete="${create?'new-password':'current-password'}" maxlength="72">
  ${create?'<label for="apass2">Password again</label><input id="apass2" type="password" autocomplete="new-password" maxlength="72"><p class="fine">3 to 20 letters, numbers or _ for the name, and at least 8 characters for the password. There’s no email, so there’s no reset link: write it down. Your shooter’s profile appears on the public leaderboard.</p>':''}
  <p id="aerr" role="status"></p><div class="acts"><button class="go" id="ago">${create?'Create account':'Sign in'}</button><button type="button" class="alt" id="aswap">${create?'I have an account':'Create an account'}</button>${old?'<button type="button" class="alt" id="askip">Not now</button>':''}<button type="button" class="alt" id="aback">Main menu</button></div></form></div>`;
 on('aswap',()=>accountPage(!create));on('aback',title);on('askip',()=>{acctSkipped=true;enterGame()});
 $('aform').onsubmit=e=>{e.preventDefault();audio();accountSubmit('a',create,()=>{if(CLOUD.ask){title();askDlg()}else enterAccount()})};
 // say so up front if accounts can't be reached
 cloudConnect().then(async c=>{const open=!!c&&(!create||await cloudOpen()),n=$('aerr');if(open||scr!=='make'||!n||n.textContent)return;
  n.textContent=c?'New accounts aren’t switched on right now.':'Accounts can’t be reached right now. Check your connection and try again.'});
 layout();$('make').scrollTop=0}
// the same checks for the account page and the dialog. Field ids start with p
async function accountSubmit(p,create,done){
 const user=$(p+'user').value.trim().toLowerCase(),pass=$(p+'pass').value,say=t=>{const n=$(p+'err');if(n)n.textContent=t};
 if(!/^[a-z0-9_]{3,20}$/.test(user))return say('Usernames are 3 to 20 letters, numbers or _.');
 if(!pass||create&&pass.length<8)return say(create?'Use at least 8 characters for your password.':'Type your password.');
 if(create&&pass!==$(p+'pass2').value)return say('Those two passwords don’t match.');
 $(p+'go').disabled=true;say('One moment.');
 const bad=await cloudSign(create,user,pass);
 if($(p+'go'))$(p+'go').disabled=false;
 if(bad)return say(bad);
 done()}

/* ---------- Keeping up ---------- */
setInterval(()=>{if(!CLOUD.on||typeof C==='undefined')return;
 if(document.visibilityState==='visible'&&Date.now()-CLOUD.read>(unwatched()?600000:60000)&&quiet())cloudCheck();
 else if(scr!=='play'&&Date.now()-CLOUD.wrote>10000)cloudPush();
 cloudPrompt();
 if(!CLOUD.boarded&&Date.now()-CLOUD.boardTry>60000)cloudBoard()},5000);
document.addEventListener('visibilitychange',()=>{if(!CLOUD.on)return;if(document.visibilityState==='hidden')cloudPush();else cloudCheck()});
// after every script has run, so that everything a save needs exists
addEventListener('load',()=>{hub=cloudAsIs(hub);title=cloudAsIs(title);openGroup=cloudAsIs(openGroup);
 if(cloudKeep.user&&liveSet())cloudStart()});
