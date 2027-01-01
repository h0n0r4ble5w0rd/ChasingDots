// Player teams: scouting from a profile, shared perks and fair scores, with two players against the real setup.sql
const {chromium,fixtures,check,finish}=require('./lib.cjs');
const {psql,player,PASS}=require('./fake.cjs');
const one=sql=>psql(sql+'\n');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']}),saves=Object.fromEntries(fixtures());
 psql('delete from public.clubs; delete from public.club_members; delete from public.board;\n');
 const settle=d=>d.wait(2800);
 // a world shooter who founds a team, and a county shooter
 const a=await player(browser,{save:saves['late-game']}),b=await player(browser,{save:saves['profiles-720b1f4'],width:390,height:760});
 await a.sign('team_cap',PASS,true);await settle(a);await b.sign('team_new',PASS,true);await settle(b);
 await a.run(async()=>{C.money=49999;for(const k of ORDER)C.stats[k]=260;saveC();await mpRead();await mpFound('Test Marksmen',1)});
 check(one("select count(*) from public.clubs")==='0'&&await a.run(()=>C.money)===49999,'founding takes $50,000');
 await a.run(async()=>{C.money=50000;saveC();await mpFound('Test Marksmen',1)});
 check(one("select count(*) from public.clubs where name='Test Marksmen'")==='1','a team is founded');
 check(await a.run(()=>C.money)===0,'and the fee is paid',await a.run(()=>C.money));
 await a.run(()=>{C.money=50000;saveC()}); // for the perks bought below
 check(await a.run(()=>C.team==='mp'&&C.mp.name==='Test Marksmen'),'and the founder shoots for it');
 await a.run(()=>mpSetOpen(mpMine().id,false));
 check(one('select open from public.clubs')==='f','and stops taking new members',await a.run(()=>MP.msg));
 // the newcomer is at least a club shooter so they can shoot for a team. Below Overall 150 there are no player clubs for them
 await b.run(async()=>{C.tier=Math.max(2,C.tier);C.money=50000;for(const k of ORDER)C.stats[k]=149;saveC();LIVE.kept='';await saveCard()});
 check(await b.run(()=>{teamsDlg(3);const d=$('dlg'),out=!d.querySelector('[data-tab="3"]')&&/open at Overall 150/.test(d.textContent);shut();hub();return out}),'below Overall 150 there is no Player clubs tab');
 const early=await b.run(()=>C.name);
 await a.run(async n=>{await liveConnect();const r=await LIVE.client.from('board').select('id,card');const q=r.data.find(q=>q.card.name===n&&q.id!==LIVE.uid);shut();profileDlg({...playerClean(q.card),key:q.id},()=>shut(),false)},early);await a.wait(1500);
 check(/once they reach Overall 150/.test(await a.text())&&!await a.page.locator('#mpinvite').count(),'and a founder can’t invite them yet',await a.text());
 await b.run(async()=>{for(const k of ORDER)C.stats[k]=160;saveC();LIVE.kept='';await saveCard()});

 // the founder opens their profile and invites them
 const nb=await b.run(()=>C.name);
 await a.run(async n=>{await liveConnect();const r=await LIVE.client.from('board').select('id,card');const q=r.data.find(q=>q.card.name===n&&q.id!==LIVE.uid);shut();profileDlg({...playerClean(q.card),key:q.id},()=>shut(),false)},nb);await a.wait(1500);
 check(/Scouting report/.test(await a.text())&&/Invite to Test Marksmen/.test(await a.text()),'a founder sees a scouting report and can invite',await a.text());
 await a.page.click('#mpinvite');await a.wait(1500);
 check(/Invited/.test(await a.text()),'the invite is sent',await a.text());
 await b.run(async()=>{shut();await mpRead();hub()});
 const told=await b.run(()=>(C.inbox||[]).map(q=>q.t).join(' | '));
 check(/has scouted you/.test(told),'the player is told, in the inbox',told);
 await b.run(()=>teamsDlg(3));await b.wait(900);
 check(/Invites/.test(await b.text())&&/They scouted you/.test(await b.text()),'and sees the invite',await b.text());
 check(!(await b.page.locator('[data-mj]').first().isDisabled()),'a closed team can be joined by someone it invited');
 await b.page.locator('[data-mj]').first().click();await b.page.click('#yes');await b.wait(1800);
 check(one('select count(*) from public.club_members')==='2','they join',one('select count(*) from public.club_members'));

 // one member buys, both have it
 await b.run(async()=>{await mpRead();shut();teamsDlg(3)});
 const before=await b.run(()=>C.money);
 await b.run(()=>mpBuyPerk('suite'));
 check(one("select level from public.club_perks where perk='suite'")==='1','a member buys a perk for the team');
 check(await b.run(()=>C.money)===before-400&&await b.run(()=>tu('suite'))===1,'and pays for it',await b.run(()=>[C.money,tu('suite')]));
 const had=await a.run(()=>C.money);await a.run(()=>mpRead());
 check(await a.run(()=>tu('suite'))===1&&await a.run(()=>C.money)===had,'the other member has it without paying');
 // buying over the top of someone else's purchase costs nothing
 await a.run(async()=>{const cost=C.money;await mpBuyPerk('suite');return cost});
 check(one("select max(level) from public.club_perks where perk='suite'")==='2','the next level goes on top');
 // what you get grows with your own stage
 for(let i=0;i<2;i++)await a.run(()=>mpBuyPerk('suite'));await b.run(()=>mpRead());
 const got=await b.run(()=>({all:C.mp.perks.suite,mine:tu('suite'),cap:perkCap()}));
 check(got.all===4&&got.mine===got.cap&&got.cap<4,'a newer shooter gets it up to their stage',JSON.stringify(got));

 // fair scores: a clubmate is measured against their own stage, and stays within a quarter of a ring of yours
 const fair=await b.run(()=>{const t=s=>typical(s),mine=stageOf(),row=(sg,form)=>({sg,tier:sg>>1,d:{ar10:[10,Math.round(form*100),0,Math.round(form*100),0,0,0,0]}});
  return {typ:t(mine),ace:fairScore(row(5,10.9)),usual:fairScore(row(5,t(5))),weak:fairScore(row(0,4)),newcomer:fairScore(row(0,t(0)-.25)), /* a newcomer's card is in whole rings, about .45 under what they shot */none:fairScore({sg:3,d:{}})}});
 const near=(x,y)=>Math.abs(x-y)<.011;
 check(near(fair.ace,fair.typ+.25),'an expert lifts a team by a set amount at most',JSON.stringify(fair));
 check(near(fair.usual,fair.typ),'an ordinary world shooter is ordinary in a newer squad',JSON.stringify(fair));
 check(near(fair.weak,fair.typ-.25),'a weak record can only cost so much',JSON.stringify(fair));
 check(near(fair.newcomer,fair.typ+.2),'a good newcomer is a good squad mate',JSON.stringify(fair));
 check(near(fair.none,fair.typ),'no record counts as ordinary',JSON.stringify(fair));
 check(await b.run(()=>C.squad.filter(m=>m.u).length===1&&C.squad.length>=2),'the squad has the clubmate and stand-ins',await b.run(()=>JSON.stringify(C.squad)));
 // the save keeps the team's perks
 check(await b.run(()=>tidy(JSON.parse(localStorage.getItem('innerten.career'))).mp.perks.suite===4),'perks are kept in the save');
 await b.run(()=>{shut();hub();teamsDlg(3)});await b.wait(900);
 check(/counts for you as/.test(await b.text()),'the roster says what each clubmate counts for',await b.text());
 // the Hall of Fame: Legends from the copy of the board made on release day
 psql("delete from public.board_legacy; insert into public.board_legacy (id, card) values (gen_random_uuid(), '{\"name\":\"Old Hand\",\"lg\":1,\"ovr\":310,\"g\":4,\"s\":1,\"b\":0,\"worlds\":2}');\n");
 await a.run(async()=>{shut();hub();BD.tab='hall';bdDlg()});await a.wait(1500);
 check(/Hall of Fame/.test(await a.text())&&/1\. Old Hand/.test(await a.text())&&!/Rank by/.test(await a.page.locator('#dlg').innerHTML()),'the Hall of Fame lists the Legends',await a.text());
 await a.page.screenshot({path:(process.env.SHOTS||'/tmp')+'/hall.png'});
 // the longest career there could be still fits the board's size limit, with all eight proficiencies on its card
 const fits=await a.run(async()=>{shut();hub();for(const k in C.stats)C.stats[k]=205;C.season=99;C.champ=40;C.secs=999999;C.medals=[999,999,999];
  for(const id of Object.keys(CLASSES)){C.life.tally[id]={n:999,a:999*10.55,s:9999,x:999,k:999,h:999};C.life.recent[id]=[10.91,10.12,10.55];C.life.best[id]=id==='bia'||id==='sb'?1812.34:10.99;C.wins[id]=999;C.crowns[id]=1;C.hwins[id]=1;C.xwins[id]=1}
  saveC();LIVE.kept='';return {sent:await saveCard(),st:myRow().st.length}});
 check(fits.sent&&fits.st===8,'even the longest career’s card is taken',JSON.stringify(fits));
 for(const [i,d] of [a,b].entries())check(!d.errors.length,`device ${i+1} has no errors`,d.errors.slice(0,3).join(' | '));
 await browser.close();finish('player teams');
})();
