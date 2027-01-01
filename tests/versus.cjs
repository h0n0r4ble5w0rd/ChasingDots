// Postal matches with two players against the real versus.sql: setting one, shooting it on the real line, resuming,
// sending a card later, ratings, and that none of it touches either career
const {chromium,fixtures,check,finish}=require('./lib.cjs');
const {psql,player,PASS}=require('./fake.cjs');
const one=sql=>psql(sql+'\n');
// holds at the bottom of a breath, squeezes between beats and wobbles a little, like a steady shooter
const BOT=()=>{window.shootCard=(shots=999,hand=.01)=>{let g=0,nx=0,ny=0;
 while(scr==='play'&&run&&!paused&&g++<400000){
  if(run.shots.filter(s=>!s.sighter&&s.landed).length>=shots&&!run.bullet)break;
  const sp=spanOf();if(g%20===0){nx=gauss()*hand;ny=gauss()*hand}
  inp.mx=(-run.npa.x+run.tgt.x+nx)/sp[0];inp.my=(run.npa.y-run.tgt.y+ny)/sp[1];
  if(!run.held&&!run.bolt&&!run.bullet&&!run.locked&&run.b<.06&&run.p>.7&&run.go<=0)setHold(true);
  inp.fire=run.held&&run.heldFor>.45&&!run.bolt&&!run.bullet&&!run.locked&&run.armed&&(run.pull>0||(run.ph>.12&&run.ph<.45));
  if(run.held&&run.heldFor>run.window){setHold(false);inp.fire=false}
  step(1/60)}}};
const career=d=>d.run(()=>{const q=JSON.parse(localStorage.getItem('innerten.career'));return JSON.stringify([q.money,q.cls,q.fresh,q.stats,q.life,q.gear,q.conf,q.season,q.day,q.wins,q.medals,q.rec])});
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']}),saves=Object.fromEntries(fixtures());
 psql('delete from public.versus_matches; delete from public.versus_players; delete from public.clubs; delete from public.club_members; delete from public.board;\n');
 const settle=d=>d.wait(2800);
 const a=await player(browser,{save:saves['late-game']}),b=await player(browser,{save:saves['profiles-720b1f4'],width:390,height:780});
 await a.sign('post_ann',PASS,true);await settle(a);await b.sign('post_ben',PASS,true);await settle(b);
 for(const d of [a,b])await d.run(async()=>{shut();C.tut={...C.tut,on:false,first:1,ref:1,hub:1,range:1};LIVE.kept='';await saveCard();hub();shut()});
 await a.page.evaluate(BOT);await b.page.evaluate(BOT);
 const bn=await b.run(()=>C.name),before=[await career(a),await career(b)];

 // Ann joins the kit queue: four queues and nothing to fill in
 const inbox=d=>d.run(()=>(C.inbox||[]).map(q=>q.t).join(' | '));
 await a.run(()=>versusDlg());await a.wait(1500);
 check(/Your rating/.test(await a.text())&&await a.page.locator('[data-vsq]').count()===4,'the page opens with four queues',await a.text());
 check(await a.run(()=>GROUPS.multi.name==='Multiplayer'&&pagesOf('multi').map(p=>p[0]).join()==='versus'),'it has a tab of its own');
 await a.page.click('[data-vsq="kit:duel"]');await a.wait(1800);
 check(/1 of 2 in/.test(await a.text())&&/Leave the queue/.test(await a.text())&&!/Shoot your card/.test(await a.text()),'waiting for a second shooter',await a.text());
 check(await a.page.locator('.card.vsm',{hasText:'Kit, 1 against 1'}).locator('.vsn').textContent()==='1 in queue','the queue is counted',await a.text());
 await a.page.click('[data-vsno]');await a.wait(1800);
 check(await a.page.locator('[data-vsq]').count()===4&&one('select count(*) from public.versus_matches')==='0','out of the queue again',await a.text());
 await a.page.click('[data-vsq="kit:duel"]');await a.wait(1800);

 // Ben joins on a phone, the lobby fills, and both have two days
 await b.run(()=>versusDlg());await b.wait(1500);
 await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-phone.png'});
 await b.page.click('[data-vsq="kit:duel"]');await b.wait(1800);
 check(one('select count(*) from public.versus_entries')==='2','the lobby is full',await b.text());
 check(/Your turn/.test(await b.text())&&/Shoot your card/.test(await b.text())&&/Closes .*in 2 days/.test(await b.text()),'two days to shoot',await b.text());
 check(/Your lobby filled.*The draw gave the (club|national|world) kit/.test(await inbox(b)),'it says so in the inbox, with the kit',await inbox(b));
 const drawn=one('select kit from public.versus_matches where started_at is not null');
 check(/^[123]$/.test(drawn)&&new RegExp(['Club kit','National kit','World kit'][drawn-1]).test(await b.text()),'the drawn kit is on the card',drawn);
 await b.page.click('[data-vsgo]');await b.wait(900);
 const line=await b.run(()=>({scr,versus:C.versus,cls:C.cls,auto:autoOn(),n:stage.n,sg:stage.sight,stat:C.stats.b,team:C.team,diff:diffX(),week:M.vs.class,kit:M.vs.kit}));
 check(line.scr==='play'&&line.versus==='kit'&&line.cls===line.week&&line.n===10&&line.sg===5&&!line.auto&&line.stat===[45,60,80][line.kit-1]&&!line.team&&line.diff===1,'on the line with the kit, not the career',JSON.stringify(line));
 await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-line.png'});
 const wind=await b.run(()=>run.wind&&[run.wind.base,run.wind.vary,run.wind.a,run.wind.b]);
 await b.run(()=>shootCard(3));
 check(await career(b)===before[1],'nothing is written to the career while shooting');
 // leaving keeps the card
 const mid=await b.run(()=>({n:run.shots.length,arms:run.arms}));
 await b.run(()=>pause());await b.page.locator('#dlg button',{hasText:'Leave the line'}).click();await b.wait(900);
 check(await b.run(()=>!C.versus&&C.cls===JSON.parse(localStorage.getItem('innerten.career')).cls),'your own career is back');
 check(/Finish your card/.test(await b.text()),'the card can be finished',await b.text());
 await b.page.reload();await b.wait(2500);await b.page.evaluate(BOT);
 await b.run(async()=>{shut();hub();versusDlg()});await b.wait(1800);
 await b.page.click('[data-vsgo]');await b.wait(900);
 check(await b.run(()=>run.shots.length)===mid.n,'the same shots are on the card after a reload',JSON.stringify(mid));
 check(Math.abs(await b.run(()=>run.arms)-mid.arms)<3,'and the arms are no fresher');
 // the connection drops before the last shot: the card waits and goes later
 b.net.down=true;
 await b.run(()=>shootCard());await b.wait(1500);
 check(/Card finished/.test(await b.text())&&/couldn’t be sent yet/.test(await b.text()),'kept when it can’t be sent',await b.text());
 check(one('select count(*) from public.versus_entries where score is not null')==='0','nothing has arrived');
 b.net.down=false;await b.run(()=>vsRead());await b.wait(600);
 check(one('select count(*) from public.versus_entries where score is not null')==='1','and arrives when it can');
 check(await career(b)===before[1],'Ben’s career is as it was');

 // Ann can't see Ben's score until hers is in
 await a.run(async()=>{await vsRead();vsPaint(true)});await a.wait(600);
 check(/has shot/.test(await a.text()),'Ann can see that Ben has shot',await a.text());
 check(await a.run(()=>VS.data.matches[0].entries.every(e=>e.score==null)),'but not what he scored');
 await a.page.click('[data-vsgo]');await a.wait(900);
 await a.run(()=>shootCard(999,2));await a.wait(2000); // a shaky day, shaky enough that the steady card always wins, so the two cards can't be level
 check(/Your card is in/.test(await a.text()),'sent',await a.text());
 await a.page.click('#go');await a.wait(1800);
 const marks=one("select string_agg(place||':'||rating,',' order by place) from public.versus_entries e join public.versus_players p using (user_id)");
 check(/^1:15,2:0$/.test(marks),'the winner gains 15',marks);
 check(/Results/.test(await a.text()),'the result is shown',await a.text());
 await a.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-desk.png'});
 await a.run(()=>{$('veil').scrollTop=9999});await a.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-desk2.png'});
 check(await career(a)===before[0],'Ann’s career is as it was');
 await b.run(async()=>{shut();hub();await vsRead()});
 const told=[await inbox(a),await inbox(b)];
 check(told.filter(t=>/you placed 1st of 2/.test(t)).length===1&&told.filter(t=>/you placed 2nd of 2/.test(t)).length===1,'the result lands in both inboxes',told.join(' // '));
 // outdoors and in the field, the wind and the ranges come from the match, so they're the same for both
 const blow=(d,cls)=>d.run(k=>{vsShoot({id:'00000000-0000-0000-0000-00000000000f',format:'kit',kit:2,class:k,shots:10,seed:12345});
  const w={wind:run.wind?.vary?[run.wind.base,run.wind.vary,run.wind.a,run.wind.b]:null,ranges:stage.nextD&&Array.from({length:10},(_,i)=>stage.nextD(i)),d:stage.d};vsStep();vsStore({run:null});shut();hub();return w},cls);
 for(const cls of ['ar10','pr50','ft','rt']){
  const [wa,wb]=[await blow(a,cls),await blow(b,cls)];
  check(JSON.stringify(wa)===JSON.stringify(wb),`${cls} is the same match for both`,JSON.stringify([wa,wb]));
  if(cls==='pr50')check(wa.wind&&wa.wind[1]>0,'with wind outdoors',JSON.stringify(wa));
  if(cls==='ft')check(wa.ranges?.length===10&&wa.ranges.every((v,i)=>v!==wa.ranges[i-1])&&wa.d===wa.ranges[0],'and ten ranges that change each shot',JSON.stringify(wa))}
 // a whole field target card: the range follows the drawn order
 await a.run(()=>vsShoot({id:'00000000-0000-0000-0000-00000000000e',format:'kit',kit:3,class:'ft',shots:10,seed:777}));await a.wait(300);
 const walk=await a.run(()=>{const want=Array.from({length:10},(_,i)=>stage.nextD(i)),got=[];let last=0;
  for(let i=1;i<=10;i++){shootCard(i);const n=run.shots.filter(s=>!s.sighter&&s.landed).length;if(n>last){got.push(n<10?stage.d:want[9]);last=n}}
  return {want,got}});
 check(walk.got.slice(0,9).every((d,i)=>d===walk.want[i+1]),'each shot is followed by the next range',JSON.stringify(walk));
 await a.wait(2000);await a.page.click('#go');await a.wait(1200);
 // a group of 3 to 12: the count shows before you join, and what it still needs after
 const group=d=>d.page.locator('.card.vsm',{hasText:'Kit, group'});
 await a.run(async()=>{shut();hub();vsStore({send:null});VS.tab='match';versusDlg()});await a.wait(1500);
 await a.page.click('[data-vsq="kit:group"]');await a.wait(1800);
 check(/1 in queue/.test(await group(a).textContent())&&/1 of 12 in\. 2 more to start\./.test(await group(a).textContent()),'a group needs three',await group(a).textContent());
 await b.run(async()=>{shut();hub();VS.tab='match';versusDlg()});await b.wait(1500);
 check(/1 in queue/.test(await group(b).textContent())&&/Join the queue/.test(await group(b).textContent()),'others see who is waiting',await group(b).textContent());
 await b.page.click('[data-vsq="kit:group"]');await b.wait(1800);
 check(/2 in queue/.test(await group(b).textContent())&&/1 more to start/.test(await group(b).textContent()),'two in',await group(b).textContent());
 await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-group.png'});
 await b.page.click('[data-vsno]');await b.wait(1800);await a.run(async()=>{await vsRead();vsPaint(true)});await a.page.click('[data-vsno]');await a.wait(1800);
 check(/0 in queue/.test(await group(a).textContent()),'and out again',await group(a).textContent());
 // a professional group, filled by the clock is covered in versus.sql; here it only has to open the line
 await a.run(async()=>{shut();hub();vsStore({send:null});versusDlg()});await a.wait(1500);
 await a.page.click('[data-vsq="pro:duel"]');await a.wait(1800);
 await b.run(async()=>{shut();hub();versusDlg()});await b.wait(1500);
 await b.page.click('[data-vsq="pro:duel"]');await b.wait(1800);
 await b.page.locator('[data-vsgo]').first().click();await b.wait(900);
 const pro=await b.run(()=>({versus:C.versus,stat:C.stats.b,mine:JSON.parse(localStorage.getItem('innerten.career')).stats.b,fresh:C.fresh,auto:autoOn()}));
 check(pro.versus==='pro'&&pro.stat===pro.mine&&pro.fresh===100&&!pro.auto,'a professional match uses your own career',JSON.stringify(pro));
 await b.run(()=>{vsStep();vsStore({run:null});shut();hub()});
 // a profile holds no way to pick an opponent
 await a.run(async n=>{shut();hub();const r=await LIVE.client.from('board').select('id,card');const q=r.data.find(q=>q.card.name===n);profileDlg({...playerClean(q.card),key:q.id},()=>shut(),false)},bn);await a.wait(900);
 check(await a.page.locator('#vsdare').count()===0,'no challenging from a profile');
 // the month, on a clock the test can move: two enter the championship and the final is shot
 const at=t=>psql(`update public.test_clock set at = '${t}';\n`);
 psql("create table if not exists public.test_clock (at timestamptz); delete from public.test_clock; insert into public.test_clock values ('2027-03-02 10:00+00'); create or replace function public.versus_now() returns timestamptz language sql stable as $$ select coalesce((select at from public.test_clock), now()) $$; delete from public.versus_matches; delete from public.versus_cups; grant select on public.test_clock to authenticated;\n");
 const look=async(d,tab)=>{await d.run(async t=>{shut();hub();VS.tab=t;await vsRead();versusDlg()},tab);await d.wait(900)};
 a.net.unset=false;
 await look(a,'cup');
 check(/Tempest League/.test(await a.text())&&/March’s knock-out/.test(await a.text())&&/Enter March Mayhem/.test(await a.text()),'entry is open',await a.text());
 await a.page.click('#vscup');await a.wait(1500);
 check(/Withdraw your entry/.test(await a.text())&&/1 shooter entered/.test(await a.text()),'entered',await a.text());
 check(await a.page.locator('.bracket li').count()===1&&/\(you\)/.test(await a.page.locator('.bracket').textContent())&&/Open place/.test(await a.page.locator('.bracket').textContent()),'the bracket shows at once, with a place open',await a.text());
 await look(b,'cup');await b.page.click('#vscup');await b.wait(1500);
 check(/2 shooters entered/.test(await b.text()),'both in',await b.text());
 check(!/Open place/.test(await b.page.locator('.bracket').textContent())&&(await b.page.locator('.bracket li p').count())===2,'and the pair is set out',await b.page.locator('.bracket').textContent());
 await b.page.locator('.bracket').scrollIntoViewIfNeeded();await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-preview.png'});

 // a team, for the series
 await a.run(async()=>{C.money=50000;C.money=50000;for(const k of ORDER)C.stats[k]=260;saveC();LIVE.kept='';await saveCard();await mpRead();await mpFound('Post Office',2)});
 await look(a,'series');
 check(/Shoot your team card/.test(await a.text()),'a member can shoot for the team',await a.text());
 await a.page.click('[data-vsgo=team]');await a.wait(900);
 check(await a.run(()=>scr==='play'&&C.versus==='kit'&&stage.n===10&&stage.name==='Team series'),'on the line for the team');
 await a.run(()=>shootCard());await a.wait(2000);
 check(/Your card is in/.test(await a.text()),'the team card is in',await a.text());
 await a.page.click('#go');await a.wait(1500);
 check(/Your team this round/.test(await a.text())&&!/Shoot your team card/.test(await a.text()),'and listed, once',await a.text());
 await a.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-series.png'});
 // b is on one of the game's own teams: they shoot for it, and the computer shoots for the teammates
 await b.run(()=>{C.tier=Math.max(C.tier,1);joinTeam(clubOf('home'));saveC()});
 const theirs=await b.run(()=>({team:C.team,club:C.club}));
 check(theirs.team==='home','b is on a generated team',theirs);
 await look(b,'series');
 check((await b.text()).includes(`You shoot for ${theirs.club}`)&&/Shoot your team card/.test(await b.text()),'a career team can shoot',await b.text());
 await b.page.click('[data-vsgo=team]');await b.wait(900);
 check(await b.run(()=>scr==='play'&&stage.n===10&&stage.name==='Team series'),'on the line for their own team');
 await b.run(()=>shootCard());await b.wait(2000);
 await b.page.click('#go');await b.wait(1500);
 check(await b.run(()=>VS.data.series.cards.length===4&&VS.data.series.cards.every(q=>q.posted&&q.score>0)&&VS.data.series.cards.filter(q=>q.mate).length===3),'and three teammates shot too',await b.run(()=>VS.data.series.cards));
 check(await b.run(()=>teamLineup('ar10').every(m=>VS.data.series.cards.some(q=>q.name===m.n))),'under their own names',await b.run(()=>VS.data.series.cards.map(q=>q.name)));
 await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-crew.png'});
 // a move between the game's teams renames the entry; going alone takes it off
 const named=()=>b.run(()=>({crew:VS.data.series.crew,club:VS.data.series.club,me:VS.data.me.id}));
 await b.run(()=>{C.club='Quarry Lane Rifles';saveC()});await look(b,'series');
 check((await named()).crew==='Quarry Lane Rifles'&&/You shoot for Quarry Lane Rifles/.test(await b.text())&&/Your card is|Your team this round/.test(await b.text()),'the entry takes the new name',await b.text());
 const was=await b.run(()=>C.team);
 await b.run(()=>{C.team=null;saveC()});await look(b,'series');
 check((await named()).club===null&&/Join a team under Team/.test(await b.text()),'independent, there is nothing to shoot',await b.text());
 await b.run(t=>{C.team=t;saveC()},was);await look(b,'series');
 check((await named()).crew==='Quarry Lane Rifles','and back again');
 // an old membership of a player club doesn't claim a career that's on another team
 const bid=(await named()).me;
 psql(`insert into public.club_members (club_id,user_id) select id,'${bid}' from public.clubs where name='Post Office';delete from public.versus_crews where user_id='${bid}';\n`);
 await look(b,'series');
 check((await named()).crew==='Quarry Lane Rifles'&&await b.run(()=>!VS.data.series.player&&!mpMine?.()?.never),'the board goes by the career, not the old membership',await b.text());
 // a card set aside can be shot again, on the same device
 psql(`with gone as (delete from public.versus_team_cards where user_id='${bid}' returning *) insert into public.versus_team_voided (round,user_id,was) select round,user_id,to_jsonb(gone) from gone;\n`);
 await look(b,'series');
 check(/set aside/.test(await b.text())&&/Shoot your team card/.test(await b.text()),'told to shoot again',await b.text());
 check(/shoot your team card again/i.test(await inbox(b)),'and in the inbox',await inbox(b));
 await look(b,'series');await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-reshoot.png'});
 await b.page.click('[data-vsgo=team]');await b.wait(900);
 await b.run(()=>shootCard());await b.wait(2000);
 await b.page.click('#go');await b.wait(1500);
 check(await b.run(()=>VS.data.series.shot&&VS.data.series.cards.length===4)&&!/set aside/.test(await b.text()),'shot again for their own team',await b.text());
 psql(`delete from public.club_members where user_id='${bid}';\n`);

 // the 8th: the draw, and the tie is waiting
 at('2027-03-08 09:00+00');
 await look(b,'match');
 check(/Tempest League tie is ready: final/.test(await inbox(b)),'told about the tie',await inbox(b));
 await look(b,'cup');
 check(/Final/.test(await b.text())&&/Shoot your card/.test(await b.text()),'the final is drawn',await b.text());
 await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-cup.png'});
 await b.page.locator('[data-vsgo]').first().click();await b.wait(900);
 check(await b.run(()=>stage.name==='Tempest League'&&stage.n===10),'one series');
 await b.run(()=>shootCard());await b.wait(2000);
 await look(a,'cup');await a.page.locator('[data-vsgo]').first().click();await a.wait(900);
 await a.run(()=>shootCard(999,2));await a.wait(2000); // a shaky day, shaky enough that the steady card always wins
 at('2027-03-10 09:00+00');
 await look(a,'cup');
 check(await a.run(()=>VS.data.cup.done&&!!VS.data.cup.champion),'a champion is made',await a.text());
 check(/won it/.test(await a.text())&&await a.page.locator('.draw li').count()===1,'the draw shows the final',await a.text());
 await a.page.locator('.draw').scrollIntoViewIfNeeded();await a.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-draw.png'});
 // the month after: the title is shown, and the team table has been decided
 at('2027-04-02 09:00+00');
 await look(b,'cup');
 check(/is World Champion for April/.test(await b.text()),'the champion holds the title',await b.text());
 const champ=await b.run(()=>VS.data.cup.holder.id===VS.data.me.id);
 check(champ,'the steadier shooter took it');
 check(/You are the World Champion for April/.test(await inbox(b)),'and is told',await inbox(b));
 await look(a,'series');
 check(/(Post Office|Quarry Lane Rifles) are the Teams’ Champions for March/.test(await a.text()),'March’s champion team',await a.text());
 // the holders get their title card, and the career team is listed beside the player club
 const champs=await a.run(()=>({mine:VS.data.series.holder.club===VS.data.series.club,won:VS.data.series.holder.name,table:VS.data.series.table.length}));
 check(champs.mine===(champs.won==='Post Office')&&await a.page.locator('[data-tlcard=teamchamps]').count()===(champs.mine?1:0),'only the champions can share it',champs);
 await look(a,'top');
 check(/World Champion/.test(await a.text()),'marked in the ratings',await a.text());
 await a.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-top.png'});
 await look(b,'series');await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-series-phone.png'});

 // May: nobody enters in the first week, so both wait for a catch-up bracket
 at('2027-05-09 09:00+00');
 for(const d of [a,b]){await look(d,'cup');await d.page.click('#vswait');await d.wait(1800)}
 check(/You’re on the list, with 1 other\./.test(await b.text())&&/Leave the list/.test(await b.text()),'on the list for the next bracket',await b.text());
 check(/The next one so far/.test(await b.text())&&await b.page.locator('.bracket').last().locator('li p:not(.empty)').count()===2,'and the next bracket fills in as people wait',await b.text());
 await b.page.locator('#vswait').scrollIntoViewIfNeeded();await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-waiting.png'});
 at('2027-05-10 09:00+00');
 await look(b,'cup');
 check(/Bracket 1, yours/.test(await b.text())&&/Shoot your card/.test(await b.text())&&!/Join the next bracket/.test(await b.text()),'the bracket opens when the round ends',await b.text());
 check(/catch-up bracket tie is ready: final/.test(await inbox(b)),'told about it',await inbox(b));
 await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-late.png'});
 await b.page.locator('[data-vsgo]').first().click();await b.wait(900);
 check(await b.run(()=>stage.name==='Catch-up bracket'&&stage.n===10),'on the line for it');
 await b.run(()=>shootCard());await b.wait(2000);
 await look(a,'cup');await a.page.locator('[data-vsgo]').first().click();await a.wait(900);
 await a.run(()=>shootCard(999,.3));await a.wait(2000);
 at('2027-05-12 09:00+00');
 await look(b,'cup');
 check(/Won by [^.]*\(you\)/.test(await b.text())&&/You won a catch-up bracket/.test(await inbox(b)),'won it',await b.text());
 check(await b.run(()=>!VS.data.cup.champion&&VS.data.cup.holder?.id!==VS.data.me.id),'and it crowns nobody');
 // and if the owner hasn't run versus.sql, the page says so
 await look(a,'top');
 a.net.unset=true;await a.run(async()=>{VS.state='idle';await vsRead();vsPaint(true)});
 check(/isn’t switched on yet/.test(await a.text()),'it says when it isn’t switched on',await a.text());
 for(const [i,d] of [a,b].entries())check(!d.errors.length,`device ${i+1} has no errors`,d.errors.slice(0,3).join(' | '));
 await browser.close();finish('postal matches');
})();
