// Playing with other people: profiles, clubs run by players, and warnings before the game is updated.
// It reads and writes through the same project as the leaderboard, see live.js and setup.sql.
// joining a player-run club takes CLUB_AT, running one takes FOUND_AT and the founding fee
const CLUB_AT=150,FOUND_AT=200,FOUND_FEE=50000,CLUBMAX=12;
const MP={state:'idle',clubs:[],members:[],cards:new Map(),at:0,busy:null,msg:'',draft:{name:'',col:0}};

/* ---------- Reading the clubs ---------- */
const missing=e=>!!e&&(e.code==='42P01'||e.code==='PGRST205'||/does not exist|schema cache/i.test(e.message||''));
// every club and every member's card are only downloaded while the club list is on screen
const mpOpen=()=>!!$('mpclubs')&&!$('veil').hidden;
function mpRead(){
 const wide=mpOpen();
 if(MP.busy)return wide&&!MP.reading?MP.busy.then(mpRead):MP.busy;
 MP.reading=wide;
 return MP.busy=(async()=>{
  if(!await liveConnect())return;
  const db=LIVE.client,clubs=()=>db.from('clubs').select('id,owner,name,color,open,created_at'),members=()=>db.from('club_members').select('user_id,club_id,joined_at');
  const none={data:[]};
  const [a,b,own]=await Promise.all([wide?clubs().order('created_at',{ascending:false}).limit(100):{data:[]},wide?members().limit(1000):{data:[]},members().eq('user_id',LIVE.uid)]);
  const fail=a.error||b.error||own.error;if(fail){MP.state=missing(fail)?'off':'error';return}
  // your own club is read by name, so it can't drop off the end of a long list
  const at=own.data[0]?.club_id;
  if(at){const [c,m]=await Promise.all([a.data.some(q=>q.id===at)?none:clubs().eq('id',at),
    wide&&b.data.length<1000?{data:b.data.filter(q=>q.club_id===at)}:members().eq('club_id',at)]);if(c.error||m.error){MP.state='error';return}
   if(!a.data.some(q=>q.id===at))a.data.push(...c.data);b.data=b.data.filter(q=>q.club_id!==at).concat(m.data)}
  const ids=b.data.map(m=>m.user_id),cards=new Map();
  for(let i=0;i<ids.length;i+=100){const r=await db.from('board').select('id,card,updated_at').in('id',ids.slice(i,i+100));if(r.error){MP.state='error';return}
   for(const q of r.data)cards.set(q.id,{...playerClean(q.card),key:q.id,seen:Date.parse(q.updated_at)||0})}
  Object.assign(MP,{clubs:a.data,members:b.data,cards,state:'ok',wide,at:Date.now()});await mpReadExtras(at);mpSync()})()
  .catch(()=>{MP.state='error'}).finally(()=>{MP.busy=null})}
// shared perks and invites came after clubs did: without their tables, clubs work as before
async function mpReadExtras(at){
 const db=LIVE.client,[p,i]=await Promise.all([at?db.from('club_perks').select('club_id,perk,level').eq('club_id',at):{data:[]},db.from('club_invites').select('club_id,user_id').limit(200)]);
 MP.noPerks=missing(p.error)||missing(i.error);
 MP.perks=p.error?null:Object.fromEntries(SHARED.map(id=>[id,Math.max(0,...p.data.filter(q=>q.perk===id).map(q=>q.level))]).filter(q=>q[1]));
 MP.invites=i.error?[]:i.data;
 // an invite from a club too old for the list is still read by name
 const extra=MP.invites.filter(q=>MP.wide||q.user_id===LIVE.uid).map(q=>q.club_id).filter(id=>!MP.clubs.some(c=>c.id===id));
 if(extra.length){const r=await db.from('clubs').select('id,owner,name,color,open,created_at').in('id',extra);if(!r.error)MP.clubs.push(...r.data)}}
const invitesForMe=()=>(MP.invites||[]).filter(q=>q.user_id===LIVE.uid&&clubRow(q.club_id));
const invitesFrom=id=>(MP.invites||[]).filter(q=>q.club_id===id&&q.user_id!==LIVE.uid);
const mpInvite=(club,user)=>mpDo(async()=>(await LIVE.client.from('club_invites').insert({club_id:club,user_id:user})).error);
const mpUninvite=(club,user)=>mpDo(async()=>(await LIVE.client.from('club_invites').delete().eq('club_id',club).eq('user_id',user)).error);
// pay for the next level and everyone in the club has it. The money only leaves once the club has it
async function mpBuyPerk(id){
 await mpRead();const mine=mpMine(),lv=C.mp?.perks?.[id]|0,cost=TUPCOST[lv];
 if(!mine||C.mp?.id!==mine.id||lv>=4||C.money<cost)return;
 MP.perkMsg='';
 let error;try{({error}=await LIVE.client.from('club_perks').insert({club_id:mine.id,perk:id,level:lv+1}))}catch(e){error=e}
 if(error){MP.perkMsg=/perk_order|duplicate/i.test(error.message||'')?'A clubmate bought that level just now. You haven’t been charged.':'That didn’t go through. You haven’t been charged.'}
 else{C.money-=cost;C.mp.perks={...C.mp.perks,[id]:lv+1};fillSquad();playSound('cheer');saveC()}
 await mpRead()}
const clubRow=id=>MP.clubs.find(c=>c.id===id);
const mpMine=()=>{const m=MP.members.find(m=>m.user_id===LIVE.uid);return m?clubRow(m.club_id)||null:null};
const clubName=c=>String(c.name||'Player club').slice(0,32);
// everyone in a club, strongest first. Your own row is always the live one
function roster(id){const me=myRow();
 return MP.members.filter(m=>m.club_id===id).map(m=>({id:m.user_id,me:m.user_id===LIVE.uid,joined:m.joined_at,row:m.user_id===LIVE.uid&&me?me:MP.cards.get(m.user_id)||playerClean({})}))
  .sort((a,b)=>b.row.ovr-a.row.ovr||a.row.name.localeCompare(b.row.name))}
/* Fair team scores. A clubmate counts by how well they shoot for their own stage, carried over to yours, and by no
   more than a quarter of a ring either way. So a newcomer who's good for a newcomer helps a world shooter's season,
   and a world shooter who's ordinary at that level is ordinary in a newcomer's squad */
const FAIRSPAN=.25,typical=s=>{const L=Object.values(LADDER[clamp(s|0,0,LADDER.length-1)].ev);return L.reduce((a,e)=>a+e.avg,0)/L.length};
function edgeOf(row){ // rings a shot above or below what's usual at their stage, with each discipline put on the air rifle's scale
 const at=id=>{const d=discOf(row,id);return d&&d.n>=RANKED?(d.form||d.avg)-(CLASSES[id].shift||0):0},v=(!isRace(C.cls)&&at(C.cls))||at('ar10');
 const sg=row.sg??[0,2,3,5][row.tier|0],whole=sg<2&&(row.worlds|0)<DEEPAT?.45:0; // their cards are in whole rings that early
 return v?clamp(v+whole-typical(sg),-FAIRSPAN,FAIRSPAN):0}
const fairScore=row=>typical(stageOf())+edgeOf(row);
// the squad simulation works from a rating: the one that shoots that score at ordinary chemistry
const fairK=row=>clamp(Math.round((fairScore(row)-7.9)/.026),20,100);
const squadList=id=>roster(id).filter(q=>!q.me).map(q=>({u:q.id,n:q.row.name,k:fairK(q.row)}));

/* ---------- Keeping your career in step with your club ----------
   Every career runs on its own calendar. What's shared is who is in the club and how good each of them is:
   your clubmates turn up in your matches at the level they had when they were last on. */
const heard=new Set();
function inviteNews(){
 const c=career();if(!c||scr==='play')return;
 for(const q of invitesForMe()){const k=`inv:${q.club_id}`;if(heard.has(k))continue;heard.add(k);note(`${clubName(clubRow(q.club_id))} has scouted you. ${featureOpen('mpclubs')?'See Team, then Player clubs.':`Player clubs open to you at Overall ${CLUB_AT}.`}`);saveC();if(scr==='hub'&&$('veil').hidden)hub()}}
function mpSync(){
 inviteNews();
 const c=career();if(!c||MP.state!=='ok'||!LIVE.uid||LIVE.moving||c.team!=='mp'||scr==='play'||accountHere()&&otherOwner())return;
 const mine=mpMine();
 if(!mine||mine.id!==c.mp?.id){leftClub(`You’re no longer in ${c.club}, so you’re back at your local club.`);return}
 const was=JSON.stringify([c.mp,c.squad]),names=c.squad.map(m=>m.n).join();
 c.mp={id:mine.id,name:clubName(mine),col:mine.color|0,list:squadList(mine.id),perks:MP.perks||c.mp?.perks||{}};c.club=c.mp.name.slice(0,40);
 const old=c.squad,spare=old.filter(m=>m.stand);
 // the best for their stage get the places. Their rating is set fresh from their record, so it can't drift
 c.squad=c.mp.list.slice().sort((a,b)=>b.k-a.k).slice(0,rosterSize(clubOf('mp'))).map(q=>{const m=old.find(m=>m.u===q.u);return mateOf({...m,n:q.n,u:q.u,k:q.k})});
 while(c.squad.length<2)c.squad.push(mateOf(spare.shift()||{...newMate(-6),stand:true}));
 fillSquad();
 if(JSON.stringify([c.mp,c.squad])===was)return;
 if(c.squad.map(m=>m.n).join()!==names)note(`Your squad at ${c.club} is now ${c.squad.filter(m=>m.u).map(m=>m.n).join(', ')||'all stand-ins'}.`);
 saveC()}
function leftClub(why){
 if(!C||C.team!=='mp')return;
 C.mp=null;delete C.tup.mp;joinTeam(clubOf('home'));if(why)note(why);saveC();if(scr==='hub'&&$('veil').hidden)hub()}
function shootFor(c){
 if(C.mp?.id!==c.id)delete C.tup.mp;
 C.mp={id:c.id,name:clubName(c),col:c.color|0,list:squadList(c.id),perks:mpMine()?.id===c.id&&MP.perks||{}};C.paid='';joinTeam(clubOf('mp'));playSound('cheer')}

/* ---------- Doing things ---------- */
// your card has to be up to date before the database will let you found or join anything
async function saveCard(){const card=myRow();if(!card)return false;
 const {error}=await LIVE.client.from('board').upsert({id:LIVE.uid,card});if(!error){LIVE.kept=JSON.stringify(card);LIVE.wrote=Date.now()}return !error}
const WHY=[[/club_closed/,'That club has stopped taking new members.'],[/club_full/,`That club is full. ${CLUBMAX} is the most.`],[/club_gone/,'That club has closed.'],
 [/clubs_name/,'That name is taken.'],[/too_many_invites/,'You have 20 invites waiting. Withdraw one first.'],[/club_invites_pkey|duplicate.*invite/,'They’re already invited.'],[/clubs_owner/,'You already run a club.'],[/row-level security/,`The database didn’t accept it. Your saved score has to show an Overall of ${FOUND_AT}.`]];
const whyNot=e=>WHY.find(([re])=>re.test(e?.message||''))?.[1]||'That didn’t work just now. Try again in a little while.';
async function mpDo(f){ // one change at a time, then read it back
 MP.msg='';mpPaint(true);
 try{const e=await f();if(e)MP.msg=whyNot(e)}catch{MP.msg=whyNot()}
 await MP.busy;await mpRead();mpPaint(true)}
const clubReady=()=>Math.floor(rating())>=CLUB_AT;
const mpJoin=id=>mpDo(async()=>{if(!clubReady())return;if(!await saveCard())return {};const {error}=await LIVE.client.from('club_members').insert({club_id:id});if(error)return error;
 await mpRead();const c=clubRow(id);if(c&&C.tier>0)shootFor(c)});
const mpFound=(name,color)=>mpDo(async()=>{if(Math.floor(rating())<FOUND_AT||C.money<FOUND_FEE)return;if(!await saveCard())return {};const {error}=await LIVE.client.from('clubs').insert({name,color,open:true});if(error)return error;
 C.money-=FOUND_FEE;saveC();MP.draft.name='';const purse=$('dlg').querySelector('.purse b');if(purse)purse.textContent=cash(C.money);await mpRead();const c=mpMine();if(c&&C.tier>0)shootFor(c)});
const mpRemove=user=>mpDo(async()=>(await LIVE.client.from('club_members').delete().eq('user_id',user)).error);
const mpLeave=()=>mpDo(async()=>{const {error}=await LIVE.client.from('club_members').delete().eq('user_id',LIVE.uid);if(error)return error;leftClub()});
const mpClose=id=>mpDo(async()=>{const {error}=await LIVE.client.from('clubs').delete().eq('id',id);if(error)return error;leftClub()});
const mpSetOpen=(id,open)=>mpDo(async()=>(await LIVE.client.from('clubs').update({open}).eq('id',id)).error);

/* ---------- The Player clubs tab, under Team ---------- */
const suggestName=()=>`${anyOf(townsOf(homeLand()))} ${anyOf(['Dot Club','Marksmen','Rifle Club','Sharpshooters','Long Barrels','Ten Ring','Rifle Union','Shooting Society'])}`;
const mean10=L=>L.length?Math.round(L.reduce((a,q)=>a+q.row.ovr,0)/L.length):0;
const clubFacts=L=>{const g=L.reduce((a,q)=>a+q.row.g,0);return `${L.length} of ${CLUBMAX}, average Overall ${mean10(L)}${g?`, ${plural(g,'gold medal')}`:''}`};
function mpHTML(){
 if(!liveSet())return '<p>Player clubs need the online board, which isn’t set up for this copy of the game.</p>';
 if(!LIVE.on||!LIVE.uid)return '<p>Sign in to see player clubs.</p><p><button type="button" class="alt" id="mpboard">Sign in</button></p>';
 if(MP.state==='off')return '<p>Player clubs aren’t switched on yet. The game’s owner needs to run the new part of setup.sql in Supabase.</p>';
 if(MP.state==='error')return '<p>The player clubs can’t be reached right now.</p><div class="acts"><button class="alt" id="mpagain">Try again</button></div>';
 if(MP.state!=='ok'||!MP.wide)return '<p role="status">Looking for clubs.</p>';
 const mine=mpMine(),young=C.tier<1,owner=mine&&mine.owner===LIVE.uid;let top='';
 if(mine){const L=roster(mine.id),here=C.team==='mp'&&C.mp?.id===mine.id;
  top=`<section class="myclub">${crest(CLUBCOLS[mine.color]||CLUBCOLS[0])}<div><h3>${esc(clubName(mine))}</h3><p>${clubFacts(L)}. ${owner?'You run it.':''}</p></div></section>
  ${here?`<p>Your best clubmates make up your squad${C.squad.some(m=>m.stand)?', with stand-ins':''}.</p>`:young?'<p>Joined. You can shoot for them at club shooter.</p>':`<p>Joined, but this career shoots for ${onTeam()?esc(C.club):'nobody'}.</p><div class="acts"><button class="go" id="mpshoot">Shoot for them</button></div>`}
  <ul class="roster">${L.map(q=>`<li>${rowFace(q.row)}<button type="button" class="link" data-who="${q.id}">${esc(q.row.name)}${q.me?' (you)':''}</button><span>Overall ${q.row.ovr}${q.id===mine.owner?', founder':''}${q.me||!here?'':`, counts for you as ${fairScore(q.row).toFixed(2)} a shot`}</span>${owner&&!q.me?`<button type="button" class="alt" data-kick="${q.id}" aria-label="Remove ${esc(q.row.name)}">Remove</button>`:''}</li>`).join('')}</ul>
  ${here?'<p class="mpfine">Scores are fair by stage.</p>':''}
  ${owner&&invitesFrom(mine.id).length?`<p class="mpfine">Waiting on: ${invitesFrom(mine.id).map(q=>`${esc(MP.cards.get(q.user_id)?.name||'a shooter')} <button type="button" class="link" data-unvite="${q.user_id}">withdraw</button>`).join(', ')}.</p>`:''}
  <div class="acts"><button type="button" class="alt" id="mpcard">Team card</button>${owner?`<button class="alt" id="mpopen">${mine.open?'Stop taking new members':'Take new members again'}</button><button class="alt" id="mpclose">Close the club</button>`:''}<button class="alt" id="mpleave">Leave the club</button></div>`}
 const can=Math.floor(rating())>=FOUND_AT,paid=C.money>=FOUND_FEE;
 const found=mine?'':`<h3>Found a club</h3>${can?`<form id="mpform"><label for="mpname">Club name</label><input id="mpname" maxlength="32" autocomplete="off" value="${esc(MP.draft.name)}"><div class="acts"><button type="button" class="alt" id="mpsuggest">Suggest a name</button></div>
  <fieldset aria-label="Club colors">${CLUBCOLS.map((c,i)=>`<button type="button" class="swatch" data-col="${i}" aria-pressed="${i===MP.draft.col}" aria-label="Colors ${i+1}">${crest(c)}</button>`).join('')}</fieldset><div class="acts"><button class="go" type="submit"${paid?'':' disabled'}>Found it for ${cash(FOUND_FEE)}</button></div>${paid?'':`<p class="lock">Founding costs ${cash(FOUND_FEE)}. You have ${cash(C.money)}.</p>`}</form>`
  :`<p class="lock">Founding a club takes an Overall of ${FOUND_AT} and ${cash(FOUND_FEE)}. Yours is ${Math.floor(rating())}.</p>`}`;
 const asked=invitesForMe().filter(q=>q.club_id!==mine?.id).map(q=>{const c=clubRow(q.club_id),why=mine?'Leave yours first':young?'Opens as a club shooter':!clubReady()?`Needs Overall ${CLUB_AT}`:'';
  return `<article class="card">${crest(CLUBCOLS[c.color]||CLUBCOLS[0])}<div class="who"><h3>${esc(clubName(c))}</h3><span>${clubFacts(roster(c.id))}</span></div><footer><span>${why||'They scouted you'}</span><button class="${why?'alt':'go'}" data-mj="${c.id}"${why?' disabled':''}>Join</button><button type="button" class="alt" data-decline="${c.id}">Decline</button></footer></article>`}).join('');
 if(asked)top=`<h3>Invites</h3><div class="cards">${asked}</div>`+top;
 const others=MP.clubs.filter(c=>c.id!==mine?.id).map(c=>({c,L:roster(c.id)})).sort((a,b)=>b.L.length-a.L.length||mean10(b.L)-mean10(a.L));
 const list=others.map(({c,L})=>{const full=L.length>=CLUBMAX,invited=invitesForMe().some(q=>q.club_id===c.id),why=mine?'Leave yours first':young?'Opens as a club shooter':!clubReady()?`Needs Overall ${CLUB_AT}`:!c.open&&!invited?'Not taking members':full?'Full':'';
  return `<article class="card">${crest(CLUBCOLS[c.color]||CLUBCOLS[0])}<div class="who"><h3>${esc(clubName(c))}</h3><span>${clubFacts(L)}</span></div><p class="nums">${L.slice(0,4).map(q=>`<button type="button" class="link" data-who="${q.id}">${esc(q.row.name)}</button>`).join(', ')}${L.length>4?` and ${L.length-4} more`:''}</p><footer><span>${why||'Open'}</span><button class="${why?'alt':'go'}" data-mj="${c.id}"${why?' disabled':''} aria-label="Join ${esc(clubName(c))}">Join</button></footer></article>`}).join('');
 return `${MP.msg?`<p class="lock" role="alert">${MP.msg}</p>`:''}${top}${found}<h3>${mine?'Other clubs':'Clubs you can join'}</h3>${list?`<div class="cards">${list}</div>`:'<p>No other clubs yet.</p>'}`}
function mpPaint(force){
 const box=$('mpclubs');if(!box||$('veil').hidden)return;
 if(!force&&box.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return; // don't repaint under someone typing
 const html=mpHTML();if(!force&&box.dataset.html===html)return;box.dataset.html=html;box.innerHTML=html;mpBind()}
function mpAsk(title,text,yes,f){
 openDlg(`<h2 id="dt">${title}</h2><p>${text}</p>${acts([['yes',yes],['no','Not now']])}`,'no');$('no').dataset.esc=1;
 on('no',()=>teamsDlg(3));on('yes',()=>{teamsDlg(3);f()})}
function mpBind(){
 const box=$('mpclubs');if(!box)return;const each=(sel,f)=>box.querySelectorAll(sel).forEach(b=>b.onclick=()=>{audio();f(b)});
 on('mpboard',()=>cloudDlg());on('mpagain',()=>{MP.state='idle';mpPaint(true);mpRead().then(()=>mpPaint(true))});
 each('[data-who]',b=>{const id=b.dataset.who;profileDlg(id===LIVE.uid?myRow():MP.cards.get(id),()=>teamsDlg(3),id===LIVE.uid)});
 each('[data-mj]',b=>{const c=clubRow(b.dataset.mj);if(c)mpAsk(`Join ${esc(clubName(c))}?`,switchWarn({id:'mp'}),'Join the club',()=>mpJoin(c.id))});
 each('[data-kick]',b=>{const q=MP.cards.get(b.dataset.kick);mpAsk(`Remove ${esc(q?.name||'this shooter')}?`,'They lose their place in the club. They can join again if you’re taking members.','Remove them',()=>mpRemove(b.dataset.kick))});
 const mine=mpMine();
 each('[data-unvite]',b=>mpUninvite(mine.id,b.dataset.unvite));each('[data-decline]',b=>mpUninvite(b.dataset.decline,LIVE.uid));
 on('mpshoot',()=>mpAsk(`Shoot for ${esc(clubName(mine))}?`,switchWarn({id:'mp'}),'Shoot for them',()=>{shootFor(mine);mpPaint(true)}));
 on('mpcard',()=>{const L=roster(mine.id),boss=L.find(q=>q.id===mine.owner)?.row,shot=[...new Set(L.map(q=>CLASSES[q.row.cls]?.short).filter(Boolean))];
  tlShow({head:L.length>1?'OUR TEAM':'NEW TEAM',sub:'Chasing Dots player club',plate:clubName(mine),month:tlNow(),
   panel:[['Disciplines:',(shot.length>3?`${shot.slice(0,3).join(', ')} and ${shot.length-3} more`:shot.join(', '))||'Open'],['Shooters:',String(L.length)],['Region:',REGIONS[boss?.reg]?.name||'Worldwide']]},'chasing-dots-team')});
 on('mpleave',()=>mpAsk('Leave the club?',mine.owner!==LIVE.uid?'You give up your place.':roster(mine.id).length>1?'The longest serving member takes over from you.':'You’re the only member, so the club closes.','Leave the club',mpLeave));
 on('mpclose',()=>mpAsk('Close the club?','Everyone loses their place, and the name is free for someone else.','Close it for good',()=>mpClose(mine.id)));
 on('mpopen',()=>mpSetOpen(mine.id,!mine.open));
 const f=$('mpform');if(!f)return;
 $('mpname').oninput=e=>MP.draft.name=e.target.value;
 on('mpsuggest',()=>{MP.draft.name=$('mpname').value=suggestName();playSound('click')});
 each('[data-col]',b=>{MP.draft.col=+b.dataset.col;box.querySelectorAll('[data-col]').forEach(q=>q.setAttribute('aria-pressed',q===b));playSound('click')});
 f.onsubmit=e=>{e.preventDefault();audio();const name=MP.draft.name.trim().replace(/\s+/g,' ');
  if(name.length<3){MP.msg='A club name needs at least 3 letters.';mpPaint(true);return}
  mpFound(name,MP.draft.col)}}
function mpRefresh(){mpBind();if(LIVE.on&&liveSet())liveConnect().then(()=>{if(!LIVE.uid)return;mpRead().then(()=>mpPaint())})}

/* ---------- Profiles ---------- */
// what they've done in each discipline, with your own average beside it when you're looking at someone else
function disciplinesHTML(r,you){
 const mine=you?null:myRow(),rows=Object.entries(CLASSES).map(([id,c])=>[id,c,discOf(r,id)]).filter(q=>q[2]);
 if(!rows.length)return '<h3>Disciplines</h3><p>No matches shot yet.</p>';
 const vs=mine&&rows.some(([id])=>discOf(mine,id)?.n);
 return `<h3>Disciplines</h3>${sheet(['','Matches','Average',...(vs?['Yours']:[]),'Best','Last ten','Wins'],rows.map(([id,c,d])=>[c.short==='3P'?'3 positions':c.short,d.old?'–':d.n,d.n?scoreOf(id,d.avg):'–',...(vs?[discOf(mine,id)?.n?scoreOf(id,discOf(mine,id).avg):'–']:[]),d.best?scoreOf(id,d.best):'–',d.form?scoreOf(id,d.form):'–',d.old?'–':d.wins]))}${rows.some(q=>q[2].flags)?`<p class="mpfine">${rows.filter(q=>q[2].flags).map(([,c,d])=>`${c.name}: ${beaten(d.flags).toLowerCase()}`).join('. ')}.</p>`:''}`}
function habitsHTML(r,you){
 const H=r.hb,words=styleOf(r);if(!H?.[0]&&!words.length)return '';
 const M2=you?null:myRow()?.hb,vs=M2?.[0]>0;
 return `<h3>How ${you?'you':'they'} shoot</h3>${words.length?`<ul class="why">${words.map(t=>`<li>${you?t.replace('their usual','your usual'):t}</li>`).join('')}</ul>`:''}${H?.[0]?sheet(['',you?'You':'Them',...(vs?['You']:[])],[['Tens or better',1],['Clean breaks',2],['Fired on a heartbeat',3]].map(([n,j])=>[n,`${H[j]}%`,...(vs?[`${M2[j]}%`]:[])]))+`<p class="mpfine">From ${plural(H[0],'shot')} in matches.</p>`:''}`}
function profileDlg(r,back,you){
 if(!r)return;
 const sub=REGIONS[r.reg]?.subs[r.sub],club=MP.members.find(m=>m.user_id===(you?LIVE.uid:r.key)),name=club&&clubRow(club.club_id)?clubName(clubRow(club.club_id)):r.club;
 const facts=[r.ti&&['Title',titleName(r.ti)],['Level',levelName_(r)],['Age',r.age],r.jr?['Junior season',r.jr]:['Season',r.season],TRAITS.find(t=>t.id===r.tr)&&['Trait',TRAITS.find(t=>t.id===r.tr).name],sub&&['Home',sub.name],r.cls&&['Shoots',CLASSES[r.cls].short],['Club',name||'Independent']].filter(Boolean);
 const records=[['Medals, gold, silver, bronze',`${r.g}, ${r.s}, ${r.b}`],['World titles',r.worlds],['Titles held',r.titles],r.mx!=null&&['Mastery stars',r.mx],r.sp!=null&&['Sponsors',r.sp],['Mountain medals',r.cold],r.pt!=null&&['Time played',playTime(r.pt)]].filter(Boolean);
 const rows=L=>`<dl class="facts">${L.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
 openDlg(`<h2 id="dt">${esc(r.name)}${you?' (you)':''}</h2><p>${esc(you?(LIVE.on&&LIVE.uid?'This is what other players see.':'Only you can see this until you make an account.'):r.live?liveStatus(r.act):liveSeen(r.seen))}</p>
 <div class="profile">${r.look?`<div class="figbox">${(o=>figure(o.look,o.gear))(outfit(r))}</div>`:''}<div><div class="rating"><i${r.ovr>99?' class="three"':''}>${r.ovr}</i><div><b>Overall</b></div></div>${rows(facts)}</div></div>
 ${r.jh?`<h3>Junior record</h3><dl class="facts">${[['Meets',r.jh[0]],['Best a shot',(r.jh[1]/100).toFixed(2)],['Gold, silver, bronze',`${r.jh[2]}, ${r.jh[3]}, ${r.jh[4]}`],['Championships',r.jh[5]]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`:''}${disciplinesHTML(r,you)}${habitsHTML(r,you)}${r.st?`<h3>Proficiencies</h3>${bars(Object.fromEntries(ORDER.map((k,i)=>[k,r.st[i]])))}`:''}<h3>Records</h3>${rows(records)}<div id="scout"></div><div id="vschal"></div>${acts([['no','Back']])}`,'no',true);
 $('no').dataset.esc=1;on('no',back);
 if(!you&&r.key&&LIVE.on&&LIVE.uid){vsBadge(r);Promise.resolve(MP.state==='ok'?null:mpRead()).then(()=>scoutPaint(r))}}
// a founder looking at someone else's profile gets a scouting report and can invite them
function scoutPaint(r,msg=''){
 const box=$('scout'),mine=MP.state==='ok'&&mpMine();if(!box||$('veil').hidden||!mine||mine.owner!==LIVE.uid||MP.noPerks||box.dataset.for&&box.dataset.for!==r.key)return;
 box.dataset.for=r.key;
 const short=!(r.ovr>=CLUB_AT);
 const L=roster(mine.id),member=L.some(q=>q.id===r.key),sent=invitesFrom(mine.id).some(q=>q.user_id===r.key),edge=C?edgeOf(r):0,
  rank=1+L.filter(q=>C&&edgeOf(q.row)>edge).length;
 box.innerHTML=`<h3>Scouting report</h3><p>${member?`In ${esc(clubName(mine))}.`:`For their stage they shoot ${edge>.05?'above':edge<-.05?'below':'about'} the usual${Math.abs(edge)>.05?` by ${Math.abs(edge).toFixed(2)} a shot`:''}. That would rank them ${ordinal(rank)} of ${L.length+1} in the team, you included.`}</p>
  ${msg?`<p class="lock" role="alert">${msg}</p>`:''}${member?'':short?`<p>They can be invited once they reach Overall ${CLUB_AT}.</p>`:L.length>=CLUBMAX?'<p>Your club is full.</p>':sent?'<p>Invited. They’ll see it under Team.</p>':`<div class="acts"><button type="button" class="go" id="mpinvite">Invite to ${esc(clubName(mine))}</button></div>`}`;
 on('mpinvite',async()=>{$('mpinvite').disabled=true;await mpInvite(mine.id,r.key);scoutPaint(r,MP.msg)})}

/* ---------- Warnings before an update, for signed in players ---------- */
const NOTE={cur:null,file:null,seen:'',loaded:null,stale:false,checked:0,read:0};
try{NOTE.seen=localStorage.getItem('chasingdots.notice')||''}catch{}
async function noticeRead(){
 NOTE.read=Date.now();
 const {data,error}=await LIVE.client.from('notices').select('id,message,due').order('created_at',{ascending:false}).limit(1);
 if(!error)NOTE.cur=data?.[0]||null;noticePaint()}
// two small files that ship with the game. version.json changes with every release, so a different number means
// a newer game than the one that's open. notice.json is filled in as soon as work on the next release starts
const stillOn=n=>!!n&&typeof n.message==='string'&&n.message.length>0&&!(Date.parse(n.until)<Date.now());
function versionRead(){
 NOTE.checked=Date.now();
 fetch(`notice.json?t=${NOTE.checked}`,{cache:'no-store'}).then(r=>r.ok?r.json():null).then(n=>{NOTE.file=stillOn(n)?{id:'f'+n.id,message:String(n.message).slice(0,200),due:n.due}:null;noticePaint()}).catch(()=>{});
 fetch(`version.json?t=${NOTE.checked}`,{cache:'no-store'}).then(r=>r.ok?r.json():null).then(q=>{if(!q?.v)return;if(NOTE.loaded==null)NOTE.loaded=q.v;else if(q.v!==NOTE.loaded)NOTE.stale=true;noticePaint()}).catch(()=>{})}
const dueText=at=>{const d=new Date(at);return !at||Number.isNaN(+d)?'':+d<=Date.now()?' any moment now':` on ${d.toLocaleString('en-US',{weekday:'long',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'})}`};
function noticePaint(){
 let el=$('notice');if(!el){el=document.createElement('aside');el.id='notice';el.setAttribute('role','status');el.hidden=true;document.body.appendChild(el)}
 const n=NOTE.file&&NOTE.file.id!==NOTE.seen?NOTE.file:NOTE.cur,show=LIVE.on&&scr!=='play'&&(NOTE.stale||n&&String(n.id)!==NOTE.seen);
 const html=!show?'':NOTE.stale?'<p><b>The game has been updated.</b> Reload to get the new version. Your career is saved.</p><button type="button" class="go" id="nreload">Reload</button>'
  :`<p><b>Update coming${dueText(n.due)}.</b> ${esc(n.message)}</p><button type="button" class="go" id="nok">Got it</button>`;
 el.hidden=!show;if(el.dataset.html===html)return;el.dataset.html=html;el.innerHTML=html;
 on('nreload',()=>location.reload());on('nok',()=>{NOTE.seen=String(n.id);try{localStorage.setItem('chasingdots.notice',NOTE.seen)}catch{}noticePaint()})}

function onlineTick(){
 noticePaint();
 if(!LIVE.on||!LIVE.uid||LIVE.state!=='ready'||scr==='play')return;
 if(Date.now()-NOTE.checked>60000)versionRead(); // two small files from the game's own site
 if(unwatched())return;
 if(Date.now()-NOTE.read>300000)noticeRead();
 if(career()&&Date.now()-MP.at>(mpOpen()?120000:career().team==='mp'?300000:600000)&&MP.state!=='off'){MP.at=Date.now();mpRead().then(()=>mpPaint())}}
setInterval(onlineTick,2000);
setTimeout(versionRead,0);
