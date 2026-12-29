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

 // Ann sets up a kit match and invites Ben
 await a.run(()=>versusDlg());await a.wait(1500);
 check(/Your rating/.test(await a.text())&&/Set up a match/.test(await a.text()),'the page opens',await a.text());
 check(await a.page.locator('.tabs, nav').filter({hasText:'Multiplayer'}).count()>0,'it is in the World group');
 await a.page.click('[data-vf=who][data-v=invite]');await a.page.fill('#vsfind',bn.slice(0,4));
 check(await a.page.locator('#vshost').isDisabled(),'nobody invited, nothing to set up');
 await a.page.locator('[data-vi]',{hasText:bn}).click();
 await a.page.click('[data-vf=shots][data-v="10"]');await a.page.click('#vshost');await a.wait(1800);
 check(one('select count(*) from public.versus_entries')==='2','the match is set',await a.text());
 check(/Your turn/.test(await a.text())&&/Shoot your card/.test(await a.text()),'and waits for your card',await a.text());

 // Ben hears of it, accepts and shoots on a phone
 await b.run(async()=>{shut();hub();await vsRead()});
 check(/postal challenge is waiting/.test(await b.run(()=>C.news||'')),'the invited player is told',await b.run(()=>C.news));
 await b.run(()=>versusDlg());await b.wait(900);
 await b.page.click('[data-vsyes]');await b.wait(1800);
 await b.page.click('[data-vsgo]');await b.wait(900);
 const line=await b.run(()=>({scr,versus:C.versus,cls:C.cls,auto:autoOn(),n:stage.n,sg:stage.sight,stat:C.stats.b,team:C.team,diff:diffX()}));
 check(line.scr==='play'&&line.versus==='kit'&&line.n===10&&line.sg===5&&!line.auto&&line.stat===70&&!line.team&&line.diff===1,'on the line with the kit, not the career',JSON.stringify(line));
 await b.page.screenshot({path:process.env.SHOTS?process.env.SHOTS+'/vs-line.png':'/tmp/vs-line.png'});
 const wind=await b.run(()=>[run.wind.base,run.wind.vary,run.wind.a,run.wind.b]);
 await b.run(()=>shootCard(3));
 check(await career(b)===before[1],'nothing is written to the career while shooting');
 // leaving keeps the card
 const mid=await b.run(()=>({n:run.shots.length,arms:run.arms}));
 await b.run(()=>pause());await b.page.locator('#dlg button',{hasText:'Leave the line'}).click();await b.wait(900);
 check(await b.run(()=>!C.versus&&C.cls===JSON.parse(localStorage.getItem('innerten.career')).cls),'your own career is back');
 check(/Finish your card/.test(await b.text())&&!/Give up your seat/.test(await b.text()),'the card can be finished, not thrown away',await b.text());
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
 await a.run(()=>shootCard());await a.wait(2000);
 check(/Your card is in/.test(await a.text()),'sent',await a.text());
 await a.page.click('#go');await a.wait(1800);
 const marks=one("select string_agg(place||':'||rating,',' order by place) from public.versus_entries e join public.versus_players p using (user_id)");
 check(/^1:15,2:0$/.test(marks),'the winner gains 15',marks);
 check(/Results/.test(await a.text()),'the result is shown',await a.text());
 await a.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-desk.png'});
 await a.run(()=>{$('veil').scrollTop=9999});await a.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-desk2.png'});
 check(await career(a)===before[0],'Ann’s career is as it was');

 // outdoors, the wind comes from the match, so it's the same for both
 const blow=d=>d.run(()=>{vsShoot({id:'00000000-0000-0000-0000-00000000000f',format:'kit',kit:2,class:'r50',shots:10,seed:12345});const w=[run.wind.base,run.wind.vary,run.wind.a,run.wind.b];vsStep();vsStore({run:null});shut();hub();return w});
 const [wa,wb]=[await blow(a),await blow(b)];
 check(wa[1]>0&&wa.every((v,i)=>Math.abs(v-wb[i])<1e-9),'both shoot in the same wind',JSON.stringify([wa,wb]));
 await a.run(()=>versusDlg());await a.wait(900);
 // a professional open match, taken from the list
 await a.page.click('[data-vf=format][data-v=pro]');await a.page.click('[data-vf=who][data-v=open]');await a.page.click('[data-vf=cls][data-v=ar10]');await a.page.click('#vshost');await a.wait(1800);
 await b.run(async()=>{shut();hub();await vsRead();versusDlg()});await b.wait(1200);
 check(/Open matches/.test(await b.text()),'it is listed',await b.text());
 await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-phone.png'});
 await b.page.locator('.vsm [data-vsyes]').first().click();await b.wait(1800);
 await b.page.locator('[data-vsgo]').first().click();await b.wait(900);
 const pro=await b.run(()=>({versus:C.versus,stat:C.stats.b,mine:JSON.parse(localStorage.getItem('innerten.career')).stats.b,fresh:C.fresh,auto:autoOn()}));
 check(pro.versus==='pro'&&pro.stat===pro.mine&&pro.fresh===100&&!pro.auto,'a professional match uses your own numbers, fresh',JSON.stringify(pro));
 await b.run(()=>shootCard());await b.wait(2000);
 check(/Your card is in/.test(await b.text()),'Ben shoots it',await b.text());
 check(await career(b)===before[1],'still nothing changes in the career');

 // a challenge straight from a profile
 await a.run(async n=>{shut();hub();const r=await LIVE.client.from('board').select('id,card');const q=r.data.find(q=>q.card.name===n);profileDlg({...playerClean(q.card),key:q.id},()=>shut(),false)},bn);await a.wait(900);
 await a.page.click('#vsdare');await a.wait(1200);
 check(await a.run(()=>VS.form.who==='invite'&&VS.form.invite.size===1&&!!$('vs')),'a profile can be challenged');
 // the month, on a clock the test can move: two enter the championship and the final is shot
 const at=t=>psql(`update public.test_clock set at = '${t}';\n`);
 psql("create table if not exists public.test_clock (at timestamptz); delete from public.test_clock; insert into public.test_clock values ('2027-03-02 10:00+00'); create or replace function public.versus_now() returns timestamptz language sql stable as $$ select coalesce((select at from public.test_clock), now()) $$; delete from public.versus_matches; delete from public.versus_cups; grant select on public.test_clock to authenticated;\n");
 const look=async(d,tab)=>{await d.run(async t=>{shut();hub();VS.tab=t;await vsRead();versusDlg()},tab);await d.wait(900)};
 a.net.unset=false;
 await look(a,'cup');
 check(/March’s World Championship/.test(await a.text())&&/Enter the championship/.test(await a.text()),'entry is open',await a.text());
 await a.page.click('#vscup');await a.wait(1500);
 check(/Withdraw your entry/.test(await a.text())&&/1 shooter entered/.test(await a.text()),'entered',await a.text());
 await look(b,'cup');await b.page.click('#vscup');await b.wait(1500);
 check(/2 shooters entered/.test(await b.text()),'both in',await b.text());

 // a team, for the series
 await a.run(async()=>{for(const k of ORDER)C.stats[k]=260;saveC();LIVE.kept='';await saveCard();await mpRead();await mpFound('Post Office',2)});
 await look(a,'series');
 check(/Shoot your team card/.test(await a.text()),'a member can shoot for the team',await a.text());
 await a.page.click('[data-vsgo=team]');await a.wait(900);
 check(await a.run(()=>scr==='play'&&C.versus==='kit'&&stage.n===10&&stage.name==='Team series'),'on the line for the team');
 await a.run(()=>shootCard());await a.wait(2000);
 check(/Your card is in/.test(await a.text()),'the team card is in',await a.text());
 await a.page.click('#go');await a.wait(1500);
 check(/Your team this round/.test(await a.text())&&!/Shoot your team card/.test(await a.text()),'and listed, once',await a.text());
 await a.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-series.png'});
 await look(b,'series');
 check(/Join or found a player team/.test(await b.text()),'without a team there is nothing to shoot',await b.text());

 // the 8th: the draw, and the tie is waiting
 at('2027-03-08 09:00+00');
 await look(b,'match');
 check(/World Championship tie is ready: final/.test(await b.run(()=>C.news||'')),'told about the tie',await b.run(()=>C.news));
 await look(b,'cup');
 check(/Final/.test(await b.text())&&/Shoot your card/.test(await b.text()),'the final is drawn',await b.text());
 await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-cup.png'});
 await b.page.locator('[data-vsgo]').first().click();await b.wait(900);
 check(await b.run(()=>stage.name==='World Championship'&&stage.n===20),'twenty shots');
 await b.run(()=>shootCard());await b.wait(2000);
 await look(a,'cup');await a.page.locator('[data-vsgo]').first().click();await a.wait(900);
 await a.run(()=>shootCard(999,.3));await a.wait(2000); // a shaky day
 at('2027-03-11 09:00+00');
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
 check(/You are the World Champion for April/.test(await b.run(()=>C.news||'')),'and is told',await b.run(()=>C.news));
 await look(a,'series');
 check(/Post Office are the Teams’ Champions for March/.test(await a.text()),'March’s champion team',await a.text());
 await look(a,'top');
 check(/World Champion/.test(await a.text()),'marked in the ratings',await a.text());
 await a.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-top.png'});
 await look(b,'series');await b.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/vs-series-phone.png'});

 // and if the owner hasn't run versus.sql, the page says so
 a.net.unset=true;await a.run(async()=>{VS.state='idle';await vsRead();vsPaint(true)});
 check(/isn’t switched on yet/.test(await a.text()),'it says when it isn’t switched on',await a.text());
 for(const [i,d] of [a,b].entries())check(!d.errors.length,`device ${i+1} has no errors`,d.errors.slice(0,3).join(' | '));
 await browser.close();finish('postal matches');
})();
