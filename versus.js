// 2.0 multiplayer: postal matches. You set one, others take a seat, everyone shoots when it suits them, and it
// settles when every card is in. Nothing about it can be automated, and nothing from a match touches your career.
// Each month also has a knock-out for the title of World Champion, and a series between player teams.
// The rules, the ratings and the calendar live in versus.sql; this is the page, and the line you shoot from.
const VSKEY='chasingdots.versus'; // this device's mark, a card half shot, and a card waiting to be sent
const VS={state:'idle',data:null,at:0,busy:null,msg:'',real:null,tab:'match',form:{format:'kit',kit:2,cls:'ar10',shots:20,who:'open',seats:2,days:3,invite:new Set(),find:''}};
const VSCLASS=['ar10','r50','r300','p3','rt']; // biathlon is a race and field target changes range at random, so neither is posted
// the three kits: the same numbers and the same gear for everyone who shoots one
const VKITS={1:{name:'Club kit',stat:45,gear:1,tier:1,text:'Modest numbers and a first set of gear. The hold moves a lot.'},
 2:{name:'National kit',stat:70,gear:2,tier:2,text:'A trained shooter with good gear.'},
 3:{name:'World kit',stat:95,gear:4,tier:3,text:'Near the top, with top gear. Small mistakes decide it.'}};

function vsStore(set){
 let s={};try{s=JSON.parse(localStorage.getItem(VSKEY))||{}}catch{}
 if(!s.device)set=set||{};
 if(!set)return s;
 s={...s,...set};s.device=s.device||Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
 try{localStorage.setItem(VSKEY,JSON.stringify(s))}catch{}
 return s}

/* ---------- The career that shoots a postal match ----------
   It's a stand-in, swapped in for the length of the match and never saved. A kit match is the kit and nothing else.
   A professional match is your own career at its best: fresh, rifle zeroed, nothing tampered with */
function vsCareer(info){
 const me=C;let V;
 if(info.format==='pro'){V=JSON.parse(JSON.stringify(me));Object.assign(V,{fresh:100,bump:0,hype:0,prep:0,hard:false,extreme:false,crowns:{},hwins:{},sabWeek:undefined})}
 else{const K=VKITS[info.kit],every=(o,v)=>Object.fromEntries(Object.keys(o).map(k=>[k,v]));
  V=tidy({name:me.name,nm:me.nm,look:me.look,age:25,season:1,tier:K.tier,legend:false,reg:me.reg,sub:me.sub,
   stats:every(STAT,K.stat),adv:{hold:K.stat,position:K.stat,ski:0},skill:every(SKILL,K.stat),soc:every(SOC,50),
   gear:Object.fromEntries(KIT.map(q=>[q.id,Math.min(K.gear,q.ups.length)])),conf:50,fresh:100,intro:{},tut:{first:1,ref:1},secs:me.secs});
  V.team=null;V.coach=null;V.staff=[];V.tech=[];V.learned=[];V.sponsors=[]}
 V.cls=info.class;V.versus=info.format;V.kid=null;V.jr=undefined;V.tut={on:false,first:1,ref:1};
 return V}

function vsShoot(info){
 if(VS.real||!C||C.kid!=null)return;
 const me=C,left=vsStore().run?.id===info.id?vsStore().run:null;
 VS.real=me;
 try{
  C=vsCareer(info);
  const n=info.class==='p3'?Math.round(info.shots/3)*3:info.shots;
  M={ev:{kind:'versus',n:info.shots,secs:20,press:.5},hits:0,sab:{},vs:info};
  const sg=info.format==='kit'?5:sighters(sightBase()),time=Math.round((n+sg)*(20+(isOut()?5:0)));
  const name=info.team?'Team series':info.cup?'World Championship':`Postal match, ${info.format==='kit'?VKITS[info.kit].name.toLowerCase():'professional'}`;
  M.ev.name=name;
  const st=lineStage({name,n,sight:sg,time,quit:vsStep,quitText:'Leave the line',done:vsDone,onLand:vsKeep});
  st.land=undefined; // the same conditions for everyone, wherever they live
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
 const info=M.vs,n=info.class==='p3'?Math.round(info.shots/3)*3:info.shots,card=run.shots.filter(q=>!q.sighter).slice(0,n).map(q=>Math.round((q.score||0)*10)/10);
 while(card.length<n)card.push(0);
 const total=(card.reduce((a,v)=>a+v*10,0)/10).toFixed(1);
 vsStore({run:null,send:{id:info.id,team:info.team,card}});VS.msg='';
 vsRestore();stage=null;run=null;hub();
 openDlg(`<h2 id="dt">Card finished</h2><div class="res"><div><div class="big">${total}</div><div>${plural(n,'shot')}, ${(total/n).toFixed(2)} a shot</div></div></div><p id="vssent" role="status">Sending your card in.</p>${acts([['go','Back to multiplayer']])}`,'go');
 on('go',versusDlg);
 vsSend().then(ok=>{const el=$('vssent');if(el)el.textContent=ok?'Your card is in. The other cards stay face down until everyone has shot.':VS.msg||'It couldn’t be sent yet. It’s kept on this device and goes when the connection is back.'})}

/* ---------- Talking to the database ---------- */
const VSWHY=[[/match_closed/,'That match has closed.'],[/match_full/,'Every seat is taken.'],[/not_invited/,'That match is by invitation.'],[/started_elsewhere/,'That card was started on another device. Finish it there.'],
 [/already_shot/,'Your card for that match is already in.'],[/too_many_matches/,'You already have five matches open. Wait for one to finish.'],[/cannot_leave/,'Someone has already gone to the line, so the match stands.'],
 [/no_such_player/,'One of those players can’t be found.'],[/bad_card/,'That card didn’t add up, so it wasn’t taken.'],
 [/cup_closed/,'Entry for this month has closed.'],[/cup_full/,'The championship is full this month.'],[/no_team/,'Join or found a player team first.']];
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
  const r=await vsCall('versus_list');
  if(r.error){VS.state=vsAbsent(r.error)?'off':'error';return}
  VS.data=r.data;VS.state='ok';vsNews()})().catch(()=>{VS.state='error'}).finally(()=>{VS.busy=null;VS.at=Date.now()})}
// a finished card waits on this device until the database has taken it
async function vsSend(quietly){
 const s=vsStore().send;if(!s||!vsReady())return false;
 const r=await (s.team?vsCall('versus_team_post',{p_round:s.team,p_device:vsStore().device,p_card:s.card}):vsCall('versus_post',{p_match:s.id,p_device:vsStore().device,p_card:s.card}));
 if(!r.error){vsStore({send:null});VS.msg='';if(!quietly)vsRead();return true}
 if(VSWHY.some(([re])=>re.test(r.error.message||''))){vsStore({send:null});VS.msg=vsWhy(r.error)}
 return false}
async function vsDo(f){ // one thing at a time, then read it back
 VS.msg='';vsPaint(true);
 const r=await f();if(r?.error)VS.msg=vsWhy(r.error);
 await VS.busy;await vsRead();vsPaint(true);return r}
async function vsGo(id){
 const r=await (id==='team'?vsCall('versus_team_start',{p_device:vsStore().device}):vsCall('versus_start',{p_match:id,p_device:vsStore().device}));
 if(r.error){VS.msg=vsWhy(r.error);await vsRead();vsPaint(true);return}
 vsShoot(r.data)}

/* ---------- News ---------- */
const vsMine=m=>m.entries?.find(e=>e.id===VS.data?.me?.id);
const vsWaiting=()=>(VS.data?.matches||[]).filter(m=>!m.done&&vsMine(m)&&!vsMine(m).posted);
const vsHeard=new Set();
function vsNews(){
 if(!C||C.kid!=null||scr==='play')return;
 const D=VS.data,say=(key,text)=>{if(vsHeard.has(key))return false;vsHeard.add(key);note(text);return true};
 let told=false;
 const fresh=vsWaiting().filter(m=>!vsMine(m).accepted&&!vsHeard.has(m.id));
 if(fresh.length){fresh.forEach(m=>vsHeard.add(m.id));note(`${fresh.length>1?`${fresh.length} postal challenges are`:'A postal challenge is'} waiting. See World, then Multiplayer.`);told=true}
 const tie=vsWaiting().find(m=>m.cup);
 if(tie)told=say(tie.id,`Your World Championship tie is ready: ${vsRound(tie.size,tie.round).toLowerCase()}. See World, then Multiplayer.`)||told;
 if(D.cup?.holder?.id===D.me.id&&vsStore().crowned!==D.cup.month){vsStore({crowned:D.cup.month});note(`You are the World Champion for ${vsMonth(D.cup.month)}.`);told=true}
 if(told){saveC();if(scr==='hub'&&$('veil').hidden)hub()}}

/* ---------- The page ---------- */
const VMONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const vsMonth=m=>VMONTHS[m%100-1], vsBefore=m=>m%100===1?m-89:m-1;
const vsRound=(size,r)=>{const left=size/2**(r-1);return left<=2?'Final':left===4?'Semi-final':left===8?'Quarter-final':`Round of ${left}`};
const vsName=m=>m.cup?`World Championship, ${vsRound(m.size,m.round).toLowerCase()}`:`${m.format==='kit'?VKITS[m.kit].name:'Professional'}, ${CLASSES[m.class].short}, ${m.class==='p3'?Math.round(m.shots/3)*3:m.shots} shots`;
const vsCloses=at=>{const d=new Date(at),h=(d-new Date(VS.data?.now||Date.now()))/36e5;
 return h<=0?'Closing now':h<1?'Closes within the hour':h<24?`Closes in ${plural(Math.floor(h),'hour')}`:`Closes ${d.toLocaleDateString('en-US',{weekday:'long'})}, in ${plural(Math.round(h/24),'day')}`};
const vsWho=m=>m.entries.filter(e=>e.id!==VS.data.me.id).map(e=>`${esc(e.name)} (${e.rating})${!e.accepted?' invited':e.posted?' has shot':''}`).join(', ')||'Nobody else yet';
const vsSwing=e=>e.became==null?'':e.became>e.was?`+${e.became-e.was}`:e.became<e.was?`−${e.was-e.became}`:'0';
function vsTurnCard(m){
 const e=vsMine(m),kept=vsStore().run?.id===m.id,mine=m.host===VS.data.me.id,locked=m.format==='pro'&&!classOpen(m.class);
 const give=!e.started&&!m.cup;
 const act=!e.accepted?`<button class="go" data-vsyes="${m.id}"${locked?' disabled':''}>Accept</button><button type="button" class="alt" data-vsno="${m.id}">Decline</button>`
  :`<button class="go" data-vsgo="${m.id}">${kept||e.started?'Finish your card':'Shoot your card'}</button>${give?`<button type="button" class="alt" data-vsno="${m.id}">${mine?'Call it off':'Give up your seat'}</button>`:''}`;
 return `<article class="card vsm"><div class="who"><h3>${vsName(m)}</h3><span>${vsCloses(m.closes)}</span></div><p class="nums">${vsWho(m)}</p>${locked&&!e.accepted?`<p class="nums">A professional match needs the discipline open in your career.</p>`:''}<footer>${act}</footer></article>`}
function vsDoneHTML(m){
 if(m.void)return `<article class="card vsm"><div class="who"><h3>${vsName(m)}</h3><span>No result: not enough cards came in</span></div></article>`;
 return `<article class="card vsm wide"><div class="who"><h3>${vsName(m)}</h3></div><div class="vsres">${sheet(['Shooter','Place','Score','Rating'],m.entries.map(e=>[esc(e.name)+(e.id===VS.data.me.id?' (you)':''),ordinal(e.place),e.posted?Number(e.score).toFixed(1):'Not shot',`${e.became} (${vsSwing(e)})`]))}</div></article>`}
function vsFormHTML(){
 const F=VS.form,pick=(key,v,label,off)=>`<button type="button" class="word" data-vf="${key}" data-v="${v}" aria-pressed="${String(F[key])===String(v)}"${off?' disabled':''}>${label}</button>`;
 if(F.format==='pro'&&!classOpen(F.cls))F.cls='ar10';
 const people=(VS.data.people||[]),find=F.find.trim().toLowerCase(),shown=[...people.filter(p=>F.invite.has(p.id)),...people.filter(p=>!F.invite.has(p.id)&&(!find||p.name.toLowerCase().includes(find)))].slice(0,12);
 return `<h3>Set up a match</h3>
 <fieldset aria-label="Format">${pick('format','kit','Kit')}${pick('format','pro','Professional')}</fieldset>
 <p class="nums">${F.format==='kit'?'Everyone shoots the same kit with the same numbers. Only your own hands differ.':'Everyone shoots with their own career: skills, gear, coaches and club. It isn’t an even match.'}</p>
 ${F.format==='kit'?`<fieldset aria-label="Kit">${[1,2,3].map(k=>pick('kit',k,VKITS[k].name)).join('')}</fieldset><p class="nums">${VKITS[F.kit].text}</p>`:''}
 <fieldset aria-label="Discipline">${VSCLASS.map(id=>pick('cls',id,CLASSES[id].short,F.format==='pro'&&!classOpen(id))).join('')}</fieldset>
 <fieldset aria-label="Length">${pick('shots',10,'10 shots')}${pick('shots',20,'20 shots')}</fieldset>
 <fieldset aria-label="Who can take part">${pick('who','open','Open to anyone')}${pick('who','invite','Invite players')}</fieldset>
 ${F.who==='open'?`<fieldset aria-label="Seats">${[2,3,4,6,8].map(n=>pick('seats',n,n===2?'1 against 1':`${n} seats`)).join('')}</fieldset>`
  :`<label for="vsfind">Find a player</label><input id="vsfind" autocomplete="off" maxlength="18" value="${esc(F.find)}">
  <fieldset aria-label="Players to invite">${shown.map(p=>`<button type="button" class="word" data-vi="${p.id}" aria-pressed="${F.invite.has(p.id)}">${esc(p.name)} (${p.rating})</button>`).join('')||'<p>No players by that name.</p>'}</fieldset><p class="nums">${F.invite.size?`${plural(F.invite.size,'player')} invited, 7 at most.`:'Choose up to 7.'}</p>`}
 <fieldset aria-label="Days to shoot">${[1,2,3,5,7].map(n=>pick('days',n,plural(n,'day'))).join('')}</fieldset>
 <div class="acts"><button type="button" class="go" id="vshost"${F.who==='invite'&&!F.invite.size?' disabled':''}>Set up the match</button></div>`}
const vsWaitCard=m=>`<article class="card vsm"><div class="who"><h3>${vsName(m)}</h3><span>${vsCloses(m.closes)}</span></div><p class="nums">Your card: ${Number(vsMine(m).score).toFixed(1)}. ${vsWho(m)}</p></article>`;
function vsMatchHTML(D){
 const open=D.open||[],turn=vsWaiting(),wait=D.matches.filter(m=>!m.done&&vsMine(m)?.posted),done=D.matches.filter(m=>m.done).slice(0,8);
 return `${turn.length?`<h3>Your turn</h3><div class="cards">${turn.map(vsTurnCard).join('')}</div>`:''}
 ${wait.length?`<h3>Waiting on others</h3><div class="cards">${wait.map(vsWaitCard).join('')}</div>`:''}
 ${open.length?`<h3>Open matches</h3><div class="cards">${open.map(m=>{const locked=m.format==='pro'&&!classOpen(m.class);return `<article class="card vsm"><div class="who"><h3>${vsName(m)}</h3><span>${vsCloses(m.closes)}</span></div><p class="nums">Set by ${esc(m.host)} (${m.rating}). ${m.taken} of ${m.seats} seats taken.</p><footer><span>${locked?'Open that discipline first':''}</span><button class="${locked?'alt':'go'}" data-vsyes="${m.id}"${locked?' disabled':''}>Join</button></footer></article>`}).join('')}</div>`:''}
 ${vsFormHTML()}
 ${done.length?`<h3>Results</h3><div class="cards">${done.map(vsDoneHTML).join('')}</div>`:''}`}
function vsCupHTML(D){
 const c=D.cup;if(!c)return '';
 const month=vsMonth(c.month),entering=!c.done&&!c.round,me=D.me.id,turn=vsWaiting().filter(m=>m.cup),wait=D.matches.filter(m=>m.cup&&!m.done&&vsMine(m)?.posted);
 const side=(t,who,score)=>who?`<b${t.winner===who.id?' class="through"':''}>${esc(who.name)}${who.id===me?' (you)':''}</b>${score!=null?` ${Number(score).toFixed(1)}`:''}`:'<i>No one</i>';
 const rounds=[...new Set(c.ties.map(t=>t.round))];
 return `${c.holder?`<p class="vschamp">${ic('star')} <span><b>${esc(c.holder.name)}</b> is World Champion for ${month}</span></p>`:''}
 <h3>${month}’s World Championship</h3>
 <p class="nums">A knock-out with the national kit, 20 shots at 10 m. Enter in the first week; from the 8th each round lasts three days. Every tie counts for ratings, and the winner holds the title through the month after.</p>
 ${entering?`<p>${plural(c.entered,'shooter')} entered. Entry closes ${vsCloses(c.entry_closes).replace(/^Closes /,'').replace('Closing now','now')}.</p><div class="acts"><button type="button" class="${c.mine?'alt':'go'}" id="vscup">${c.mine?'Withdraw your entry':'Enter the championship'}</button></div>${c.mine&&c.entered<2?'<p class="nums">It needs at least two shooters to be shot.</p>':''}`
  :c.done?`<p>${c.champion?`<b>${esc(c.champion.name)}</b> won it.`:c.size?'Nobody shot the final, so there is no champion.':'Too few entered to shoot it this month.'} Entry for the next one opens on the 1st.</p>`
  :`<p>${vsRound(c.size,c.round)}. ${vsCloses(c.round_closes)}.${c.mine?'':' Entry for the next one opens on the 1st.'}</p>`}
 ${turn.length?`<div class="cards">${turn.map(vsTurnCard).join('')}</div>`:''}${wait.length?`<div class="cards">${wait.map(vsWaitCard).join('')}</div>`:''}
 ${rounds.map(r=>`<h4>${vsRound(c.size,r)}</h4><ul class="draw">${c.ties.filter(t=>t.round===r).map(t=>`<li>${side(t,t.a,t.sa)}<span>${t.b?'against':'goes through'}</span>${t.b?side(t,t.b,t.sb):''}</li>`).join('')}</ul>`).join('')}`}
function vsSeriesHTML(D){
 const S=D.series;if(!S)return '';
 const me=D.me.id,mine=S.cards.find(q=>q.id===me),kept=vsStore().run?.id==='team:'+S.round,month=vsMonth(S.month);
 return `${S.holder?`<p class="vschamp">${ic('star')} <span><b>${esc(S.holder.name)}</b> are the Teams’ Champions for ${vsMonth(vsBefore(S.month))}</span></p>`:''}
 <h3>${month}’s team series</h3>
 <p class="nums">Two rounds a week, Monday to Wednesday and Thursday to Sunday. Each member shoots 10 shots at 10 m with the national kit, and a team’s three best cards count. Of the teams that shoot, the best takes a point for each of them, the next one fewer, down to one.</p>
 <p>This round ${vsCloses(S.closes).replace(/^C/,'c')}.</p>
 ${!S.club?'<p>Join or found a player team under Shooter, then Teams, to shoot in the series.</p>'
  :`${mine?.posted?'':`<div class="acts"><button type="button" class="go" data-vsgo="team">${kept||mine?'Finish your team card':'Shoot your team card'}</button></div>`}
  ${S.cards.some(q=>q.posted)?sheet(['Your team this round','Card'],S.cards.filter(q=>q.posted).map((q,i)=>[esc(q.name)+(q.id===me?' (you)':''),`${Number(q.score).toFixed(1)}${i>2?' (not counted)':''}`])):'<p class="nums">Nobody in your team has shot this round yet.</p>'}`}
 <h4>The table</h4>
 ${S.table.length?sheet(['Team','Points','Rounds','Average','Lowest','Highest'],S.table.map((t,i)=>[`${i+1}. ${esc(t.name)}${t.club===S.club?' (yours)':''}`,t.points,t.rounds,t.avg.toFixed(2),t.low.toFixed(2),t.high.toFixed(2)]))+'<p class="nums">Level on points: team average, then the lowest shooter’s average, then the highest’s.</p>'
  :'<p class="nums">The first points go up when this month’s first round closes.</p>'}`}
function vsTopHTML(D){
 const champ=D.cup?.holder?.id;
 return D.top.length?sheet(['','Rating','Matches','Won'],D.top.slice(0,50).map((p,i)=>[`${i+1}. ${esc(p.name)}${p.id===D.me.id?' (you)':''}${p.id===champ?' <em class="wc">World Champion</em>':''}`,p.rating,p.played,p.won])):'<p>No matches have finished yet. The first ratings start here.</p>'}
const VTABS=[['match','Matches',vsMatchHTML],['cup','Championship',vsCupHTML],['series','Team series',vsSeriesHTML],['top','Ratings',vsTopHTML]];
function vsHTML(){
 if(!liveSet())return '<p>Multiplayer needs the online board, which isn’t set up for this copy of the game.</p>';
 if(!LIVE.on||!LIVE.uid)return '<p>Multiplayer is for players with an account. Sign in from the main menu.</p>';
 if(VS.state==='off')return '<p>Multiplayer isn’t switched on yet. The game’s owner needs to run versus.sql in Supabase.</p>';
 if(VS.state==='error')return '<p>Multiplayer can’t be reached right now.</p><div class="acts"><button type="button" class="alt" id="vsagain">Try again</button></div>';
 if(VS.state!=='ok'||!VS.data)return '<p role="status">Looking for matches.</p>';
 const D=VS.data,me=D.me,send=vsStore().send,S=D.series,turn=vsWaiting();
 // a count of what's waiting on you in each part
 const due={match:turn.filter(m=>!m.cup).length,cup:turn.filter(m=>m.cup).length,series:S?.club&&!S.cards.find(q=>q.id===me.id)?.posted?1:0};
 return `<div class="rating vsme"><i${me.rating>99?' class="three"':''}>${me.rating}</i><div><b>Your rating</b><span>${me.played===1?'1 match':`${me.played} matches`}, ${me.won} won. A win is worth about 15 and a loss costs 12. On the first of each month, a quarter of anything above 1,000 comes off.</span></div></div>
 ${VS.msg?`<p class="lock" role="alert">${VS.msg}</p>`:''}${send?'<p class="lock">A finished card is waiting to be sent. <button type="button" class="link" id="vsagain">Send it now</button></p>':''}
 <div class="secs vstabs" role="group" aria-label="Parts of multiplayer">${VTABS.map(([id,name])=>`<button type="button" data-vt="${id}" aria-pressed="${VS.tab===id}">${name}${due[id]?`<b>${due[id]}</b>`:''}</button>`).join('')}</div>
 ${VTABS.find(t=>t[0]===VS.tab)[2](D)}`}
function vsPaint(force){
 const box=$('vs');if(!box||$('veil').hidden)return;
 const at=document.activeElement,typing=box.contains(at)&&at.id==='vsfind';
 const html=vsHTML();if(!force&&box.dataset.html===html)return;
 box.dataset.html=html;box.innerHTML=html;vsBind();
 if(typing&&$('vsfind')){const el=$('vsfind');el.focus();el.setSelectionRange(el.value.length,el.value.length)}}
function vsBind(){
 const box=$('vs');if(!box)return;const each=(sel,f)=>box.querySelectorAll(sel).forEach(b=>b.onclick=()=>{audio();f(b)});
 on('vsagain',()=>{VS.state=VS.state==='error'?'idle':VS.state;vsRead().then(()=>vsPaint(true))});
 each('[data-vsyes]',b=>{b.disabled=true;vsDo(()=>vsCall('versus_accept',{p_match:b.dataset.vsyes}))});
 each('[data-vsno]',b=>{b.disabled=true;vsDo(()=>vsCall('versus_leave',{p_match:b.dataset.vsno}))});
 each('[data-vsgo]',b=>{b.disabled=true;vsGo(b.dataset.vsgo)});
 each('[data-vt]',b=>{VS.tab=b.dataset.vt;playSound('click');vsPaint(true)});
 on('vscup',()=>{$('vscup').disabled=true;vsDo(()=>vsCall('versus_cup_join',{p_join:!VS.data.cup.mine}))});
 each('[data-vf]',b=>{const k=b.dataset.vf,v=b.dataset.v;VS.form[k]=['kit','shots','seats','days'].includes(k)?+v:v;playSound('click');vsPaint(true)});
 each('[data-vi]',b=>{const I=VS.form.invite,id=b.dataset.vi;if(I.has(id))I.delete(id);else if(I.size<7)I.add(id);playSound('click');vsPaint(true)});
 if($('vsfind'))$('vsfind').oninput=e=>{VS.form.find=e.target.value;vsPaint(true)};
 on('vshost',async()=>{$('vshost').disabled=true;const F=VS.form,invite=F.who==='invite'?[...F.invite]:[];
  const r=await vsDo(()=>vsCall('versus_host',{p_format:F.format,p_kit:F.format==='kit'?F.kit:null,p_class:F.cls,p_shots:F.shots,p_seats:F.who==='open'?F.seats:2,p_days:F.days,p_invite:invite}));
  if(r&&!r.error){F.invite.clear();F.find='';VS.msg='';playSound('cheer');vsPaint(true);if($('veil').scrollTo)$('veil').scrollTo({top:0})}})}
function versusDlg(){
 if(!C||C.kid!=null)return;
 openDlg(`<h2 id="dt">Multiplayer</h2><p>Postal shooting: shoot your card when it suits you. Nobody sees it until everyone has shot.</p><div id="vs">${vsHTML()}</div>${acts([['no','Back to the season']])}`,'no',true);
 $('no').dataset.esc=1;secBar('versus');on('no',hub);vsBind();
 if(vsReady())vsRead().then(()=>vsPaint())}
// a challenge straight from someone's profile
function vsChallenge(r){
 const box=$('vschal');if(!box||!r?.key||!C||C.kid!=null||!vsReady()||VS.state==='off')return;
 const c=VS.data?.cup;
 box.innerHTML=`${c?.holder?.id===r.key?`<p class="vschamp">${ic('star')} <span>World Champion for ${vsMonth(c.month)}</span></p>`:''}<div class="acts"><button type="button" class="alt" id="vsdare">Challenge to a postal match</button></div>`;
 on('vsdare',()=>{Object.assign(VS,{tab:'match',msg:''});Object.assign(VS.form,{who:'invite',invite:new Set([r.key]),find:''});versusDlg()})}
function versusTick(){
 if(scr==='play'||!C||C.kid!=null||!vsReady()||VS.state==='off')return;
 if(Date.now()-VS.at>($('vs')&&!$('veil').hidden?30000:600000)){VS.at=Date.now();vsRead().then(()=>vsPaint())}}
setInterval(versusTick,3000);
