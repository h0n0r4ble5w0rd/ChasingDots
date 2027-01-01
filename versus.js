// 2.0 multiplayer: postal matches. You join one of four queues, and when the lobby starts everyone has two days to
// shoot one series of 10. Nothing about it can be automated, and nothing from a match touches your career.
// Each month also has a knock-out for the title of World Champion, and a series between teams: player clubs, and
// the teams careers are on, where the game plays the teammates.
// The rules, the ratings and the calendar live in versus.sql; this is the page, and the line you shoot from.
const VSKEY='chasingdots.versus'; // this device's mark, a card half shot, and a card waiting to be sent
const VS={state:'idle',data:null,at:0,busy:null,msg:'',real:null,tab:'match'};
// the queues: kit or professional, against one other or in a group of 3 to 12. The discipline changes every 4 hours
const VQUEUES=[['kit','duel','Kit, 1 against 1','A kit is drawn when the lobby fills, and you both get it. Only your own hands differ.'],
 ['kit','group','Kit, group','One drawn kit for the whole group, 3 to 12 shooters.'],
 ['pro','duel','Professional, 1 against 1','Your own career: skills, gear, coaches and club. It isn’t an even match.'],
 ['pro','group','Professional, group','Your own careers, 3 to 12 shooters.']];
// the three kits: the same numbers and the same gear for everyone who shoots one
const VKITS={1:{name:'Club kit',stat:45,gear:1,tier:1,text:'Modest numbers and a first set of gear. The hold moves a lot.'},
 2:{name:'National kit',stat:60,gear:2,tier:2,text:'A trained shooter with good gear.'},
 3:{name:'World kit',stat:80,gear:4,tier:3,text:'Near the top, with top gear. Small mistakes decide it.'}};

function vsStore(set){
 let s={};try{s=JSON.parse(localStorage.getItem(VSKEY))||{}}catch{}
 if(!s.device)set=set||{};
 if(!set)return s;
 s={...s,...set};s.device=s.device||Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
 try{localStorage.setItem(VSKEY,JSON.stringify(s))}catch{}
 return s}

/* ---------- A career's team in the series ---------- */
// what this career shoots for: its player club, or a generated team by name, or nothing
const vsClub=()=>!!C&&!C.versus&&C.kid==null&&onTeam()&&C.team==='mp';
const vsCrew=()=>C&&!C.versus&&C.kid==null&&onTeam()&&C.team!=='mp'?C.club.trim().slice(0,40).trim()||null:null;
// who lines up beside you, and how much better or worse than you each of them is, in rings a shot
const vsMates=()=>teamLineup('ar10').map(m=>({n:m.n,e:r3(clamp((m.e-rating())*.026,-.25,.25))}));
// the database is told whenever that differs from what it has: a move between generated teams renames the entry,
// leaving takes it off the table, and an old club membership doesn't count for a career that has moved on.
// True if it was told
async function vsCrewSync(S){
 if(!S||!('reshoot' in S)||!C||C.versus||C.kid!=null||(vsClub()?S.player:!S.player&&S.crew===vsCrew()))return false;
 return !(await vsCall('versus_side',{p_name:vsCrew(),p_club:vsClub()})).error}

/* ---------- The career that shoots a postal match ----------
   It's a stand-in, swapped in for the length of the match and never saved. A kit match is the kit and nothing else.
   A professional match is your own career at its best: fresh, rifle zeroed, nothing tampered with */
function vsCareer(info){
 const me=C;let V;
 if(info.format==='pro'){V=JSON.parse(JSON.stringify(me));Object.assign(V,{fresh:100,bump:0,hype:0,prep:0,hard:false,extreme:false,crowns:{},hwins:{},sabWeek:undefined})}
 else{const K=VKITS[info.kit],every=(o,v)=>Object.fromEntries(Object.keys(o).map(k=>[k,v]));
  V=tidy({name:me.name,nm:me.nm,look:me.look,age:25,season:1,tier:K.tier,legend:false,reg:me.reg,sub:me.sub,
   stats:every(STAT,K.stat),skill:{...every(SKILL,K.stat),...every(SOCIAL,50)},
   gear:Object.fromEntries(KIT.map(q=>[q.id,Math.min(K.gear,q.ups.length)])),conf:50,fresh:100,intro:{},tut:{first:1,ref:1},secs:me.secs});
  V.team=null;V.coach=null;V.staff=[];V.coachLv={};V.unpaid=[];V.tech=[];V.learned=[];V.sponsors=[]}
 V.cls=info.class;V.versus=info.format;V.kid=null;V.jr=undefined;V.tut={on:false,first:1,ref:1};
 return V}

function vsShoot(info){
 if(VS.real||!C||C.kid!=null)return;
 const me=C,left=vsStore().run?.id===info.id?vsStore().run:null;
 VS.real=me;
 try{
  C=vsCareer(info);
  const n=info.shots;
  M={ev:{kind:'versus',n:info.shots,secs:20,press:.5},hits:0,sab:{},vs:info};
  const sg=info.format==='kit'?5:sighters(sightBase()),time=Math.round((n+sg)*(20+(isOut()?5:0)));
  const name=info.team?'Team series':info.cup?(info.bracket?'Catch-up bracket':'Tempest League'):`Postal match, ${info.format==='kit'?VKITS[info.kit].name.toLowerCase():'professional'}`;
  M.ev.name=name;
  const st=lineStage({name,n,sight:sg,time,quit:vsStep,quitText:'Leave the line',done:vsDone,onLand:vsKeep});
  st.land=undefined; // the same conditions for everyone, wherever they live
  // field target changes range after every shot: the same ranges in the same order for both, drawn from the match
  if(st.table){const R=seeded(info.seed,'ranges'),L=Object.keys(st.table).map(Number),seq=[];
   while(seq.length<n){const d=L[Math.floor(R()*L.length)];if(d!==seq[seq.length-1])seq.push(d)}
   st.nextD=fired=>seq[Math.min(fired,n-1)];st.d=st.nextD((left?.shots||[]).filter(q=>!q.sighter).length)}
  st.opt={F:classFeel(),pressure:matchPressure(M.ev),arms:startArms(),off:{x:0,y:0}};
  if(left)Object.assign(st.opt,{shots:left.shots,left:left.left,sight:left.sight,wind:left.wind,e:left.e,w:left.w});
  shut();begin(st,st.opt);
  // and the same wind, drawn from the match itself
  if(!left&&st.wind){const R=seeded(info.seed,'wind'),[a,b,vary]=st.wind;run.wind={base:(R()<.5?-1:1)*lerp(a,b,R()),vary,a:R()*9,b:R()*9}}
  if(left){Object.assign(run,{arms:left.arms??run.arms,cap:left.cap??run.cap,clock:left.clock??run.clock});run.focus.n=left.focus??run.focus.n;focusBtns();status();if(!left.left)run.over=.5}
 }catch(e){vsRestore();throw e}}
// every shot is written down as it lands, so closing the page doesn't lose a card or give a second go
function vsKeep(){if(M?.vs)vsStore({run:{id:M.vs.id,shots:run.shots.map(q=>({...q,trace:undefined})),left:run.left,sight:run.sight,wind:run.wind,e:run.e,w:run.w,arms:run.arms,cap:run.cap,clock:run.clock,focus:run.focus.n}})}
function vsRestore(){
 if(!VS.real)return;const me=VS.real;VS.real=null;M=null;
 // if a newer save came down from another device in the meantime, that one stays
 if(C?.versus){me.secs=Math.max(me.secs||0,C.secs||0);C=me;saveC()}}
function vsStep(){
 vsKeep();vsRestore(); // leaving doesn't rest your arms, give back a Focus or wind back the clock
shut();stage=null;run=null;hub();VS.msg='Your shots so far are kept. Finish the card before the match closes.';versusDlg()}
function vsDone(){
 const info=M.vs,n=info.shots,card=run.shots.filter(q=>!q.sighter).slice(0,n).map(q=>r3(q.score||0));
 while(card.length<n)card.push(0);
 const total=r3(card.reduce((a,v)=>a+v,0)).toFixed(3);
 vsStore({run:null,send:{id:info.id,team:info.team,card}});VS.msg='';
 vsRestore();stage=null;run=null;hub();
 openDlg(`<h2 id="dt">Card finished</h2><div class="res"><div><div class="big">${total}</div><div>${plural(n,'shot')}, ${(total/n).toFixed(3)} a shot</div></div></div><p id="vssent" role="status">Sending your card in.</p>${acts([['go','Back to multiplayer']])}`,'go');
 on('go',versusDlg);
 vsSend().then(ok=>{const el=$('vssent');if(el)el.textContent=ok?'Your card is in. The other cards stay face down until everyone has shot.':VS.msg||'It couldn’t be sent yet. It’s kept on this device and goes when the connection is back.'})}

/* ---------- Talking to the database ---------- */
const VSWHY=[[/match_closed/,'That match has closed.'],[/not_invited/,'You aren’t in that match.'],[/not_started/,'That lobby hasn’t filled yet.'],[/started_elsewhere/,'That card was started on another device. Finish it there.'],
 [/already_shot/,'Your card for that match is already in.'],[/too_many_matches/,'You already have eight matches going. Wait for one to finish.'],[/cannot_leave/,'That lobby has filled, so the match stands.'],
 [/bad_card/,'That card didn’t add up, so it wasn’t taken.'],
 [/cup_closed/,'Entry for this month has closed.'],[/cup_full/,'The Tempest League is full this month.'],[/already_in/,'You’re already in a bracket this month.'],[/not_yet/,'The first bracket is still taking entries.'],[/no_team/,'Join a team first.']];
const vsWhy=e=>VSWHY.find(([re])=>re.test(e?.message||''))?.[1]||'That didn’t work just now. Try again in a little while.';
const vsReady=()=>!!(liveSet()&&LIVE.on&&LIVE.uid);
async function vsCall(fn,args){
 if(!await liveConnect()||!LIVE.uid)return {error:{message:'offline'}};
 try{return await LIVE.client.rpc(fn,args)}catch(e){return {error:e}}}
const vsAbsent=e=>!!e&&(e.code==='PGRST202'||/could not find the function|does not exist/i.test(e.message||''));
function vsRead(){
 if(VS.busy)return VS.busy;
 return VS.busy=(async()=>{
  if(!await liveConnect()||!LIVE.uid)return;
  if(VS.state!=='ok')await saveCard(); // the database takes your name from your leaderboard card
  await vsSend(true);
  let r=await vsCall('versus_list');
  if(!r.error&&await vsCrewSync(r.data.series))r=await vsCall('versus_list');
  if(r.error){VS.state=vsAbsent(r.error)?'off':'error';return}
  VS.data=r.data;VS.state='ok';vsNews()})().catch(()=>{VS.state='error'}).finally(()=>{VS.busy=null;VS.at=Date.now()})}
// a finished card waits on this device until the database has taken it
async function vsSend(quietly){
 const s=vsStore().send;if(!s||!vsReady())return false;
 const send=card=>s.team?vsCall('versus_team_post',{p_round:s.team,p_device:vsStore().device,p_card:card}):vsCall('versus_post',{p_match:s.id,p_device:vsStore().device,p_card:card});
 let r=await send(s.card);
 // a database that hasn't had the deeper scoring yet only takes tenths, so the card goes in that way
 if(/bad_card/.test(r.error?.message||''))r=await send(s.card.map(v=>Math.min(10.9,Math.floor(v*10+1e-6)/10)));
 if(!r.error){vsStore({send:null});VS.msg='';if(!quietly)vsRead();return true}
 if(VSWHY.some(([re])=>re.test(r.error.message||''))){vsStore({send:null});VS.msg=vsWhy(r.error)}
 return false}
async function vsDo(f){ // one thing at a time, then read it back
 VS.msg='';vsPaint(true);
 const r=await f();if(r?.error)VS.msg=vsWhy(r.error);
 await VS.busy;await vsRead();vsPaint(true);return r}
async function vsGo(id){
 const r=await (id==='team'?vsCall('versus_team_start',{p_device:vsStore().device,p_team:vsClub()?{club:true}:{name:vsCrew(),mates:vsMates()}}):vsCall('versus_start',{p_match:id,p_device:vsStore().device}));
 if(r.error){VS.msg=vsWhy(r.error);await vsRead();vsPaint(true);return}
 firstMatch(r.data.class,()=>vsShoot(r.data))}

/* ---------- News: it goes to the inbox ---------- */
const vsMine=m=>m.entries?.find(e=>e.id===VS.data?.me?.id);
const vsWaiting=()=>(VS.data?.matches||[]).filter(m=>!m.done&&m.started&&vsMine(m)&&!vsMine(m).posted);
function vsNews(){
 if(!C||C.kid!=null||scr==='play')return;
 const D=VS.data,st=vsStore(),told=new Set(st.told||[]),open=new Set(st.open||[]);let news=false;
 const say=(key,text)=>{if(told.has(key))return;told.add(key);post('Multiplayer',text);news=true};
 vsWaiting().forEach(m=>say(m.id,m.cup?`Your ${m.bracket?'catch-up bracket':'Tempest League'} tie is ready: ${vsRound(m.size,m.round).toLowerCase()}. See Multiplayer.`
  :`Your lobby filled: ${vsName(m).toLowerCase()}.${m.kit?` The draw gave the ${VKITS[m.kit].name.toLowerCase()}.`:''} Shoot your card within two days, under Multiplayer.`));
 if(D.series?.reshoot&&!D.series.shot)say('reshoot:'+D.series.round,'The team series now goes by the team your career is on, so this round’s cards were set aside. Shoot your team card again under Multiplayer before the round closes.');
 D.matches.filter(m=>m.done&&open.has(m.id)).forEach(m=>{const e=vsMine(m);
  say('r:'+m.id,m.void||!e?`No result for your ${vsName(m).toLowerCase()} match: not enough cards came in.`:`${vsName(m)}: you placed ${ordinal(e.place)} of ${m.entries.length}. Rating ${e.became} (${vsSwing(e)}).`)});
 (D.cup?.late||[]).filter(l=>l.done&&l.winner?.id===D.me.id).forEach(l=>say(`late:${l.month}:${l.bracket}`,`You won a catch-up bracket. It counts for your rating; the world title is decided in the first bracket.`));
 if(D.cup?.holder?.id===D.me.id&&st.crowned!==D.cup.month){vsStore({crowned:D.cup.month});post('Multiplayer',`You won the Tempest League. You are the World Champion for ${vsMonth(D.cup.month)}.`);news=true}
 vsStore({told:[...told].slice(-60),open:D.matches.filter(m=>!m.done).map(m=>m.id)});
 if(news){saveC();if(scr==='hub'&&$('veil').hidden)hub()}}

/* ---------- The page ---------- */
const VMONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const vsMonth=m=>VMONTHS[m%100-1], vsBefore=m=>m%100===1?m-89:m-1, vsArt=m=>TL_MONTHS[m%100-1];
const vsRound=(size,r)=>{const left=size/2**(r-1);return left<=2?'Final':left===4?'Semi-final':left===8?'Quarter-final':`Round of ${left}`};
const vsName=m=>m.cup?`${m.bracket?'Catch-up bracket':'Tempest League'}, ${vsRound(m.size,m.round).toLowerCase()}`:`${m.format==='kit'?'Kit':'Professional'}, ${m.seats===2?'1 against 1':'group'}${m.started?`, ${CLASSES[m.class].short.toLowerCase()}`:''}`;
const vsCloses=at=>{const d=new Date(at),h=(d-new Date(VS.data?.now||Date.now()))/36e5;
 return h<=0?'Closing now':h<1?'Closes within the hour':h<24?`Closes in ${plural(Math.floor(h),'hour')}`:`Closes ${d.toLocaleDateString('en-US',{weekday:'long'})}, in ${plural(Math.round(h/24),'day')}`};
const vsWho=m=>m.entries.filter(e=>e.id!==VS.data.me.id).map(e=>`${esc(e.name)}, rating ${e.rating}${e.posted?', has shot':''}`).join('; ')||'Nobody else yet';
const vsSwing=e=>e.became==null?'':e.became>e.was?`+${e.became-e.was}`:e.became<e.was?`−${e.was-e.became}`:'0';
function vsTurnCard(m){
 const kept=vsStore().run?.id===m.id||vsMine(m).started;
 return `<article class="card vsm"><div class="who"><h3>${vsName(m)}</h3><span>${vsCloses(m.closes)}</span></div>${m.kit?`<p><b>${VKITS[m.kit].name}.</b> ${VKITS[m.kit].text}</p>`:''}<p class="nums">${vsWho(m)}</p><footer><span>${plural(m.shots,'shot')}, one series</span><button class="go" data-vsgo="${m.id}">${kept?'Finish your card':'Shoot your card'}</button></footer></article>`}
function vsDoneHTML(m){
 if(m.void)return `<article class="card vsm"><div class="who"><h3>${vsName(m)}</h3><span>No result: not enough cards came in</span></div></article>`;
 return `<article class="card vsm wide"><div class="who"><h3>${vsName(m)}</h3></div><div class="vsres">${sheet(['Shooter','Place','Score','Rating'],m.entries.map(e=>[esc(e.name)+(e.id===VS.data.me.id?' (you)':''),ordinal(e.place),e.posted?Number(e.score).toFixed(3):'Not shot',`${e.became} (${vsSwing(e)})`]))}</div></article>`}
const vsWaitCard=m=>`<article class="card vsm"><div class="who"><h3>${vsName(m)}</h3><span>${vsCloses(m.closes)}</span></div><p class="nums">Your card: ${Number(vsMine(m).score).toFixed(3)}. ${vsWho(m)}</p></article>`;
function vsQueueCard([format,size,name,text],D){
 const seats=size==='duel'?2:12,m=D.matches.find(m=>!m.done&&!m.started&&m.format===format&&m.seats===seats);
 const q=D.queues?.[`${format}:${size}`],n=q?.waiting||0,when=q?.starts?` Starts ${vsWhen(q.starts)}.`:'';
 const mine=m&&(size==='duel'?`1 of 2 in. Waiting.`:`${m.entries.length} of 12 in.${when||` ${3-m.entries.length} more to start.`}`);
 return `<article class="card vsm${m?' sel':''}"><div class="who"><h3>${name}</h3><span class="vsn${n?' some':''}"><b>${n}</b> in queue</span></div><p class="nums">${text}</p><footer>${m
  ?`<span>${mine}</span><button type="button" class="alt" data-vsno="${m.id}">Leave the queue</button>`
  :`<span>${when.trim()}</span><button type="button" class="go" data-vsq="${format}:${size}">Join the queue</button>`}</footer></article>`}
function vsMatchHTML(D){
 const turn=vsWaiting().filter(m=>!m.cup),wait=D.matches.filter(m=>!m.done&&!m.cup&&vsMine(m)?.posted),done=D.matches.filter(m=>m.done).slice(0,8),now=CLASSES[D.class||D.week];
 return `${turn.length?`<h3>Your turn</h3><div class="cards">${turn.map(vsTurnCard).join('')}</div>`:''}
 ${wait.length?`<h3>Waiting on others</h3><div class="cards">${wait.map(vsWaitCard).join('')}</div>`:''}
 <h3>Join a queue</h3>
 <p class="nums">10 shots, two days to shoot them. Now: <b>${now.name}</b>${D.turns?`, changing ${vsWhen(D.turns)}`:''}. A match shoots whatever is showing when it starts. A group starts with 12, or 4 hours after the third joins.</p>
 <div class="cards vsq">${VQUEUES.map(q=>vsQueueCard(q,D)).join('')}</div>
 ${done.length?`<h3>Results</h3><div class="cards">${done.map(vsDoneHTML).join('')}</div>`:''}`}
// a bracket, a column for each round. Rounds still to come are there from the start, waiting for their winners.
// `open` is a draw that isn't made yet: the empty places can still be taken
function vsDrawHTML(b,me,open){
 if(!b?.size)return '';
 const side=(who,score,winner,empty)=>who?`<p class="${winner===who.id?'through':''}${who.id===me?' me':''}"><b>${esc(who.name)}${who.id===me?' (you)':''}</b>${score!=null?`<span>${Number(score).toFixed(3)}</span>`:''}</p>`:`<p class="empty"><i>${empty}</i></p>`;
 const rounds=Math.round(Math.log2(b.size));
 return `<div class="bracket" tabindex="0" role="group" aria-label="The bracket">${Array.from({length:rounds},(_,i)=>{const r=i+1;
  return `<section><h4>${vsRound(b.size,r)}</h4><ul class="draw">${Array.from({length:b.size/2**r},(_,j)=>{
   const t=b.ties.find(t=>t.round===r&&t.slot===j+1)||{},none=open&&r===1?'Open place':r===1||t.done?'No one':'To be decided';
   return `<li>${side(t.a,t.sa,t.winner,none)}${side(t.b,t.sb,t.winner,t.a&&t.done&&!t.b?'Goes through':none)}</li>`}).join('')}</ul></section>`}).join('')}</div>`}
const vsWhen=at=>{const d=new Date(at),h=(d-new Date(VS.data?.now||Date.now()))/36e5;
 const min=Math.max(1,Math.ceil(h*60)),hr=Math.floor(min/60); // close to, the minutes matter
 return h<6?`in ${[hr&&plural(hr,'hour'),min%60&&plural(min%60,'minute')].filter(Boolean).join(' ')}`:h<24?`in ${plural(Math.floor(h),'hour')}`:`on ${d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}`};
// for those who missed the first bracket: the list for the next one, and the ones already going
function vsLateHTML(c,me){
 const late=c.late||[],others=c.waiting-(c.waiting_mine?1:0);
 const list=c.waiting_mine?`<p>You’re on the list${others?`, with ${plural(others,'other')}`:''}. ${c.next_late?`The next bracket can open ${vsWhen(c.next_late)}${others?'':', if one more joins'}.`:'No more brackets can open this month.'}</p><div class="acts"><button type="button" class="alt" id="vswait">Leave the list</button></div>`
  :c.can_wait?`<p>${plural(c.waiting,'shooter')} waiting.${c.next_late?` The next bracket can open ${vsWhen(c.next_late)}.`:''}</p><div class="acts"><button type="button" class="go" id="vswait">Join the next bracket</button></div>`:'';
 return `<h3>Catch-up brackets</h3>
 <p class="nums">Joined late? Catch-up brackets follow the first round, up to two a week, until the 24th.</p>${list}
 ${c.next_draw?.size?`<h4>The next one so far</h4>${vsDrawHTML(c.next_draw,me,true)}`:''}
 ${late.map(l=>{const title=`Bracket ${l.bracket}${vsMonth(l.month)!==vsMonth(c.month)?`, ${vsMonth(l.month)}`:''}`,
   state=l.done?(l.winner?`Won by ${esc(l.winner.name)}${l.winner.id===me?' (you)':''}`:'Nobody shot the final'):`${vsRound(l.size,l.round)}. ${vsCloses(l.closes)}`;
  return l.mine?`<h4>${title}, yours</h4><p class="nums">${state}.</p>${vsDrawHTML(l,me)}`:`<p class="nums"><b>${title}:</b> ${state}.</p>`}).join('')}`}
function vsCupHTML(D){
 const c=D.cup;if(!c)return '';
 const month=vsMonth(c.month),entering=!c.done&&!c.round,me=D.me.id,turn=vsWaiting().filter(m=>m.cup),wait=D.matches.filter(m=>m.cup&&!m.done&&vsMine(m)?.posted);
 const next=c.mine||c.can_wait||c.waiting_mine?'':' Entry for the next one opens on the 1st.';
 return `${tlBanner(vsArt(c.month),`A knock-out, 10 shots a tie, with a random kit. Enter before shooting opens.`)}
 ${c.holder?`<p class="vschamp">${ic('star')} <span><b>${esc(c.holder.name)}</b> is World Champion for ${month}</span></p>`:''}
 ${c.holder?.id===me?'<div class="acts"><button type="button" class="alt" data-tlcard="champion">Share your champion card</button></div>':''}
 ${turn.length?`<h3>Your turn</h3><div class="cards">${turn.map(vsTurnCard).join('')}</div>`:''}${wait.length?`<div class="cards">${wait.map(vsWaitCard).join('')}</div>`:''}
 <h3>${month}’s knock-out</h3>
 <p class="nums">Whoever wins it is World Champion next month.</p>
 ${entering?`<p>${plural(c.entered,'shooter')} entered. Entry closes ${vsCloses(c.entry_closes).replace(/^Closes /,'').replace('Closing now','now')}.</p><div class="acts"><button type="button" class="${c.mine?'alt':'go'}" id="vscup">${c.mine?'Withdraw your entry':`Enter ${vsArt(c.month).name}`}</button></div>${c.mine&&c.entered<2?'<p class="nums">It needs at least two shooters to be shot.</p>':''}`
  :c.done?`<p>${c.champion?`<b>${esc(c.champion.name)}</b> won it.`:c.size?'Nobody shot the final, so there is no champion.':'Too few entered to shoot it this month.'}${next}</p>`
  :`<p>${vsRound(c.size,c.round)}. ${vsCloses(c.round_closes)}.${next}</p>`}
 ${entering?(c.preview?.size?`<p class="nums">The bracket so far. Shooting opens ${vsWhen(c.entry_closes)}; until then places move as others enter, and any still open become byes.</p>${vsDrawHTML(c.preview,me,true)}`:''):vsDrawHTML(c,me)}
 ${entering?'<p class="nums">Catch-up brackets open after the first round.</p>':vsLateHTML(c,me)}`}
function vsSeriesHTML(D){
 const S=D.series;if(!S)return '';
 const me=D.me.id,mine=S.cards.find(q=>q.id===me),kept=vsStore().run?.id==='team:'+S.round,month=vsMonth(S.month);
 const crew=!S.player&&vsCrew(),done=S.shot??mine?.posted;
 return `${S.holder?`<p class="vschamp">${ic('star')} <span><b>${esc(S.holder.name)}</b> are the Teams’ Champions for ${vsMonth(vsBefore(S.month))}</span></p>`:''}
 <h3>${vsArt(S.month).name} team series</h3>
 <p class="nums">The Tempest League’s team table for ${month}, player clubs and career teams together. Two rounds a week, 10 shots each. A team’s best three cards count.</p>
 ${S.holder&&S.holder.club===S.club?'<div class="acts"><button type="button" class="alt" data-tlcard="teamchamps">Share your champions card</button></div>':''}
 <p>This round ${vsCloses(S.closes).replace(/^C/,'c')}. The draw gave the <b>${VKITS[S.kit].name.toLowerCase()}</b>.</p>
 ${!S.player&&!crew?'<p>Join a team under Team to shoot in the series.</p>'
  :`${S.reshoot&&!done?'<p class="lock">Your card for this round was set aside when the series changed to go by your career’s team. Shoot it again before the round closes.</p>':''}
  ${crew?`<p>You shoot for <b>${esc(crew)}</b>. Your teammates shoot their cards when yours goes in.</p>`:''}
  ${done?(mine?.posted?'':'<p class="nums">Your card for this round is already in.</p>'):`<div class="acts"><button type="button" class="go" data-vsgo="team">${kept||mine?'Finish your team card':'Shoot your team card'}</button></div>`}
  ${S.cards.some(q=>q.posted)?sheet(['Your team this round','Card'],S.cards.filter(q=>q.posted).map((q,i)=>[esc(q.name)+(q.id===me?' (you)':''),`${Number(q.score).toFixed(3)}${i>2?' (not counted)':''}`])):'<p class="nums">Nobody in your team has shot this round yet.</p>'}`}
 <h4>The table</h4>
 ${S.table.length?sheet(['Team','Points','Rounds','Average','Lowest','Highest'],S.table.map((t,i)=>[`${i+1}. ${esc(t.name)}${t.club===S.club?' (yours)':t.by?` <small>with ${esc(t.by)}</small>`:''}`,t.points,t.rounds,t.avg.toFixed(3),t.low.toFixed(3),t.high.toFixed(3)]))+'<p class="nums">Ties go to team average.</p>'
  :'<p class="nums">The first points go up when this month’s first round closes.</p>'}`}
function vsTopHTML(D){
 const champ=D.cup?.holder?.id;
 return D.top.length?sheet(['','Rating','Matches','Won'],D.top.slice(0,50).map((p,i)=>[`${i+1}. ${esc(p.name)}${p.id===D.me.id?' (you)':''}${p.id===champ?' <em class="wc">World Champion</em>':''}`,p.rating,p.played,p.won]))+(D.top.length>2?'<div class="acts"><button type="button" class="alt" data-tlcard="ratings">Share the top three</button></div>':''):'<p>No matches have finished yet. The first ratings start here.</p>'}
// the cards the league gives out
function vsCard(kind){
 const D=VS.data,c=D.cup,S=D.series;
 if(kind==='champion')return {head:'CHAMPION',sub:`Tempest League, ${vsArt(vsBefore(c.month)).name}`,name:c.holder.name,line:`World Champion for ${vsMonth(c.month)}`,month:vsArt(vsBefore(c.month))};
 if(kind==='teamchamps')return {head:'CHAMPIONS',sub:`Tempest League team series, ${vsArt(vsBefore(S.month)).name}`,plate:S.holder.name,line:`Teams’ Champions for ${vsMonth(vsBefore(S.month))}`,month:vsArt(vsBefore(S.month))};
 return {head:'TOP 3',sub:'Multiplayer ratings',medals:true,rows:D.top.slice(0,3).map(p=>[p.name,String(p.rating),p.id===D.me.id])}}
const VTABS=[['match','Matches',vsMatchHTML],['cup','Tempest League',vsCupHTML],['series','Team series',vsSeriesHTML],['top','Ratings',vsTopHTML]];
function vsHTML(){
 if(!liveSet())return '<p>Multiplayer needs the online board, which isn’t set up for this copy of the game.</p>';
 if(!LIVE.on||!LIVE.uid)return '<p>Sign in to play multiplayer.</p><p><button type="button" class="alt" id="vsin">Sign in</button></p>';
 if(VS.state==='off')return '<p>Multiplayer isn’t switched on yet. The game’s owner needs to run versus.sql in Supabase.</p>';
 if(VS.state==='error')return '<p>Multiplayer can’t be reached right now.</p><div class="acts"><button type="button" class="alt" id="vsagain">Try again</button></div>';
 if(VS.state!=='ok'||!VS.data)return '<p role="status">Looking for matches.</p>';
 const D=VS.data,me=D.me,send=vsStore().send,S=D.series,turn=vsWaiting();
 // a count of what's waiting on you in each part
 const due={match:turn.filter(m=>!m.cup).length,cup:turn.filter(m=>m.cup).length,series:(S?.player||vsCrew())&&!(S.shot??S.cards.find(q=>q.id===me.id)?.posted)?1:0};
 return `<div class="rating vsme"><i${me.rating>99?' class="three"':''}>${me.rating}</i><div><b>Your rating</b><span>${me.played===1?'1 match':`${me.played} matches`}, ${me.won} won. Ratings drop a little each month.</span></div></div>
 ${VS.msg?`<p class="lock" role="alert">${VS.msg}</p>`:''}${send?'<p class="lock">A finished card is waiting to be sent. <button type="button" class="link" id="vsagain">Send it now</button></p>':''}
 <div class="secs vstabs" role="group" aria-label="Parts of multiplayer">${VTABS.map(([id,name])=>`<button type="button" data-vt="${id}" aria-pressed="${VS.tab===id}">${name}${due[id]?`<b>${due[id]}</b>`:''}</button>`).join('')}</div>
 ${VTABS.find(t=>t[0]===VS.tab)[2](D)}`}
function vsPaint(force){
 const box=$('vs');if(!box||$('veil').hidden)return;
 const html=vsHTML();if(!force&&box.dataset.html===html)return;
 box.dataset.html=html;box.innerHTML=html;vsBind()}
function vsBind(){
 const box=$('vs');if(!box)return;const each=(sel,f)=>box.querySelectorAll(sel).forEach(b=>b.onclick=()=>{audio();f(b)});
 on('vsin',()=>cloudDlg());
 on('vsagain',()=>{VS.state=VS.state==='error'?'idle':VS.state;vsRead().then(()=>vsPaint(true))});
 each('[data-vsq]',b=>{b.disabled=true;const [p_format,p_size]=b.dataset.vsq.split(':');playSound('click');vsDo(()=>vsCall('versus_queue',{p_format,p_size}))});
 each('[data-vsno]',b=>{b.disabled=true;vsDo(()=>vsCall('versus_leave',{p_match:b.dataset.vsno}))});
 each('[data-vsgo]',b=>{b.disabled=true;vsGo(b.dataset.vsgo)});
 each('[data-tlcard]',b=>tlShow(vsCard(b.dataset.tlcard),`tempest-league-${b.dataset.tlcard}`));
 each('[data-vt]',b=>{VS.tab=b.dataset.vt;playSound('click');vsPaint(true)});
 on('vscup',()=>{$('vscup').disabled=true;vsDo(()=>vsCall('versus_cup_join',{p_join:!VS.data.cup.mine}))});
 on('vswait',()=>{$('vswait').disabled=true;playSound('click');vsDo(()=>vsCall('versus_cup_wait',{p_join:!VS.data.cup.waiting_mine}))})}
function versusDlg(){
 if(!C||C.kid!=null)return;
 openDlg(`<h2 id="dt">Multiplayer</h2><p>Join a queue and shoot when it suits you.</p><div id="vs">${vsHTML()}</div>${acts([['no','Back to the season']])}`,'no',true);
 $('no').dataset.esc=1;secBar('versus');on('no',hub);vsBind();
 if(vsReady())vsRead().then(()=>vsPaint())}
// someone's profile says if they hold the world title
function vsBadge(r){
 const box=$('vschal'),c=VS.data?.cup;if(!box||!r?.key||c?.holder?.id!==r.key)return;
 box.innerHTML=`<p class="vschamp">${ic('star')} <span>World Champion for ${vsMonth(c.month)}</span></p>`}
function versusTick(){
 if(scr==='play'||unwatched()||!C||C.kid!=null||!vsReady()||VS.state==='off')return;
 if(Date.now()-VS.at>($('vs')&&!$('veil').hidden?30000:600000)){VS.at=Date.now();vsRead().then(()=>vsPaint())}}
setInterval(versusTick,3000);
