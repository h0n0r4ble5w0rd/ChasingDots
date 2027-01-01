// Double Duty: offered at the break, shot in another part of the world and another kind of discipline,
// paid for week by week, and followed by a harder season. Older careers take it too.
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});
 const saves=Object.fromEntries(fixtures());
 const open=async(save,size={})=>{const d=await device(browser,{save,setup:signedIn,...size});
  await d.page.click('#tband [data-a=cont]').catch(()=>{});await d.page.waitForTimeout(400);return d};
 // at the break, with travel open and money in the bank
 const toBreak=page=>page.evaluate(()=>{if(guided)tourDrop();shut();C.off=null;C.jr=null;C.kid=null;C.trait||='hands';C.story||='t3';C.reg??=2;C.sub??=1;[C.tier,C.step]=STAGEAT[4];
  C.money=60000;C.season=Math.max(C.season,9);C.brk=true;C.dd=null;C.worn=0;C.offLast=0;C.picked=C.season;C.fresh=100;C.cls='ar10';
  C.intro=Object.fromEntries([...Object.keys(LOCKS),...pieces().map(p=>p.id),'_p'].map(k=>[k,1]));C.tut={on:0,hub:1,range:1,ref:1,six:1,first:1};
  if(!onTeam())joinTeam(clubOf('home'));saveC();hub()});

 for(const [name,size] of [['before-double-duty-93ed94d',{}],['late-game',{width:375,height:740}],['very-old',{}],['year-off',{}]]){
  const {context,page,errors}=await open(saves[name],size);
  await toBreak(page);await page.waitForTimeout(200);
  check(await page.locator('#dlg #ddgo').count()===1&&await page.locator('#dlg #bgo').count()===1,`${name}: the break offers Double Duty beside the break itself`,await page.textContent('#dlg'));
  await page.click('#dlg #ddgo');await page.waitForTimeout(150);
  const pick=await page.evaluate(()=>({paths:[...document.querySelectorAll('#ddwhat option')].map(o=>CLASSES[o.value].path),mine:CLASSES[C.cls].path,
   regions:[...document.querySelectorAll('#ddwhere option')].map(o=>+o.value.split('.')[0]),home:C.reg,text:$('dlg').textContent}));
  check(pick.paths.length>=3&&!pick.paths.includes(pick.mine),`${name}: only disciplines from another path are on offer`,pick.paths.join());
  check(pick.regions.length===16&&!pick.regions.includes(pick.home),`${name}: only places in other parts of the world`,pick.regions.join());
  check(!/undefined|NaN|\[object/.test(pick.text),`${name}: the choice reads cleanly`,pick.text);
  // picking somewhere else and something else changes the price and sticks
  await page.selectOption('#ddwhere',{index:pick.regions.length-1});await page.waitForTimeout(100);
  await page.selectOption('#ddwhat',{index:1});await page.waitForTimeout(100);
  const chosen=await page.evaluate(()=>({at:$('ddwhere').value,what:$('ddwhat').value}));
  const wide=await page.evaluate(()=>$('dlg').scrollWidth-$('dlg').clientWidth);check(wide<=1,`${name}: nothing spills sideways`,String(wide));
  const before=await page.evaluate(()=>({money:C.money,reg:C.reg,sub:C.sub,cls:C.cls,season:C.season,team:C.team,squad:C.squad.map(m=>m.n).join()}));
  await page.click('#dlg #ddfly');await page.waitForTimeout(300);
  const there=await page.evaluate(()=>({dd:C.dd,at:`${C.reg}.${C.sub}`,cls:C.cls,day:C.day,season:C.season,fresh:C.fresh,brk:C.brk,money:C.money,team:C.team,
   kinds:C.cal.map(e=>e.k),head:$('hday').textContent,open:!$('veil').hidden,week:weekMoney(),rent:ddRent(),dues:duesOf(teamOf()),club:teamOf().name,mine:C.club,off:canTakeOff()}));
  check(there.at===chosen.at&&there.cls===chosen.what&&there.day===1&&there.season===before.season&&!there.brk&&there.fresh===60,`${name}: you land there, in that discipline, tired, in the same year`,JSON.stringify(there));
  check(there.money<before.money&&there.rent>0&&!there.off,`${name}: flights are paid, rent runs, and no year off out there`,JSON.stringify(there));
  check(/Double Duty after season \d+/.test(there.head)&&/Fly home early/.test(there.head),`${name}: the home screen says so`,there.head);
  check(there.team===before.team,`${name}: you keep your team`,there.team);
  // moving scene or region from out there would move home to where you're standing
  check(await page.evaluate(()=>{const was=JSON.stringify([C.move,C.scene,C.reg,C.sub]);book({scene:C.scene+1});book({reg:0,sub:0});worldDlg(0);const moves=$('dlg').querySelectorAll('[data-sc],[data-mv]').length;shut();hub();shut();return !moves&&JSON.stringify([C.move,C.scene,C.reg,C.sub])===was}),`${name}: home can't be moved from out there`);
  // the team stays home: a match out there has no teammates and no club table
  // the season tour's top events are free to enter, so the fee is read off an open match
  const field=await page.evaluate(()=>{const M_=setup(evAt(C.cal.find(e=>e.k===3))),open=C.cal.find(e=>e.k===OPEN),was=C.dd,fee=evAt(open).fee;C.dd=null;const usual=evAt(open).fee;C.dd=was;return {mates:M_.mates.length,clubs:M_.clubs.length,n:M_.field.length,fee,usual,edge:ddEdge()}});
  check(field.mates===0&&field.clubs===0&&field.n>5&&field.fee>field.usual&&field.edge>0,`${name}: you shoot it alone, for a higher fee, against a slightly better field`,JSON.stringify(field));
  // nothing that needs the squad beside you, and a week away doesn't wear chemistry down
  const apart=await page.evaluate(()=>{const was=JSON.stringify(C);C.chem=60;C.trained=0;C.week=4;const acts=['squad','duty','night'].map(id=>actOf(id)),listed=TIMETABS().flatMap(t=>t[1]).filter(a=>['squad','duty','night'].includes(a.id)).length;weekTick();const chem=C.chem;C=tidy(JSON.parse(was));return {acts:acts.filter(Boolean).length,listed,chem}});
  check(!apart.acts&&!apart.listed&&apart.chem===60,`${name}: no squad time out there, and chemistry waits`,JSON.stringify(apart));
  // a week settles: rent yes, dues no
  const week=await page.evaluate(()=>{const was=JSON.stringify(C),m=C.money,coach=C.coach,staff=C.staff;C.coach=null;C.staff=[];C.sponsors=[];const lines=[];const pay=tier().pay+grant()+PSHOP[tu('pshop')],r=ddRent();weekTick();const spent=m+pay-C.money;C=tidy(JSON.parse(was));return {spent,r}});
  check(week.spent===week.r,`${name}: a week costs the rent and no dues`,JSON.stringify(week));
  // it survives a reload
  await page.evaluate(()=>saveC());const kept=await page.evaluate(()=>JSON.stringify([C.dd,C.reg,C.sub,C.cls,C.season,C.cal,C.fresh]));
  await page.reload();await page.waitForTimeout(300);await page.click('#tband [data-a=cont]');await page.waitForTimeout(400);
  check(await page.evaluate(()=>JSON.stringify([C.dd,C.reg,C.sub,C.cls,C.season,C.cal,C.fresh]))===kept,`${name}: a reload keeps you out there`,kept);
  // shoot one match for real (by form), then let the days run out
  const shot=await page.evaluate(()=>{shut();const e=C.cal.find(e=>e.k===3);C.day=e.d;const ev=evAt(e);autoShoot(ev,{v:isRace(C.cls)?RACE.par?.[stageOf()]??60:10.2,n:3},talkPlan(ev));const q=C.log.at(-1);return {s:q?.s,cls:q?.cls,done:e.d in C.done}});
  check(shot.done&&shot.s===before.season-1&&shot.cls===chosen.what,`${name}: a match out there is logged to the year it belongs to`,JSON.stringify(shot));
  await page.evaluate(()=>{window.__chem=C.chem=70;if(guided)tourDrop();shut();for(const e of C.cal)if(!(e.d in C.done))C.done[e.d]=0;C.day=SEASON+1;C.week=weekOf(C.day);C.tour={me:40};saveC();arrive()});await page.waitForTimeout(400);
  const home=await page.evaluate(()=>({dd:C.dd,at:[C.reg,C.sub],cls:C.cls,season:C.season,worn:C.worn,day:C.day,brk:C.brk,squad:C.squad.map(m=>m.n).join(),text:$('dlg').textContent,edge:ddEdge(),hist:C.hist.filter(h=>h.s===C.season).length,team:C.teamOut}));
  check(!home.dd&&home.at[0]===before.reg&&home.at[1]===before.sub&&home.cls===before.cls&&home.season===before.season&&home.day===1&&!home.brk,`${name}: home again, with the season about to start and no break`,JSON.stringify(home));
  check(home.worn===home.season&&home.edge>0&&!home.hist&&!home.team,`${name}: the season ahead is harder, and only real seasons are in the history`,JSON.stringify(home));
  check(/Double Duty done/.test(home.text)&&!/undefined|NaN|\[object/.test(home.text),`${name}: coming home is summed up`,home.text);
  const chem=await page.evaluate(()=>({now:C.chem,was:window.__chem,team:onTeam()}));
  check(!chem.team||chem.now===chem.was-8&&/Chemistry is down to/.test(home.text),`${name}: the squad is a little less close after`,JSON.stringify(chem));
  await page.click('#dlg #go');await page.waitForTimeout(300);
  const goals=await page.evaluate(()=>({s:C.aims?.s,season:C.season,got:C.aims?.L.map(q=>[q.id,q.done,aimGot(q)])}));
  check(goals.s===goals.season&&goals.got.length>0&&goals.got.every(q=>!q[1]&&!q[2]),`${name}: the season’s goals don’t count matches shot out there`,JSON.stringify(goals));
  // the hard season: recovery is down, and it isn't offered again straight after
  const hard=await page.evaluate(()=>{const slow=weekFresh(),w=C.worn;C.worn=0;const usual=weekFresh();C.worn=w;const no=(()=>{const s=C.season;C.season++;const b=ddBlock();C.season=s;return b})();return {slow,usual,no}});
  check(hard.slow<hard.usual&&/two years running/.test(hard.no),`${name}: you recover more slowly, and it can’t be taken twice running`,JSON.stringify(hard));
  check(!errors.length,`${name}: no page errors`,errors.slice(0,3).join(' | '));await context.close()}

 // flying home early, and running out of money
 {const {context,page,errors}=await open(saves['before-double-duty-93ed94d']);
  await toBreak(page);await page.click('#dlg #ddgo');await page.click('#dlg #ddfly');await page.waitForTimeout(300);
  await page.click('#ddhome');await page.waitForTimeout(150);await page.click('#dlg #yes');await page.waitForTimeout(300);
  check(await page.evaluate(()=>!C.dd&&C.day===1&&C.worn===C.season&&/Home early/.test($('dlg').textContent)),'you can fly home early',await page.textContent('#dlg'));
  await toBreak(page);await page.click('#dlg #ddgo');await page.click('#dlg #ddfly');await page.waitForTimeout(300);
  const broke=await page.evaluate(()=>{shut();C.money=0;C.sponsors=[];C.tier===3;const lines=[];const t=tier().pay;tier().pay=0;C.coach=null;C.staff=[];C.day=8;let done=false;catchUp(()=>done=true);tier().pay=t;return {early:C.dd?.early,day:C.day,left:!!pending(),money:C.money}});
  check(broke.early===1&&broke.day>100&&!broke.left&&broke.money>=0,'with no rent money you’re sent home',JSON.stringify(broke));
  await page.evaluate(()=>{if(guided)tourDrop();shut();hub()});await page.waitForTimeout(300);
  check(await page.evaluate(()=>!C.dd&&C.day===1),'and the season starts',await page.textContent('#dlg'));
  check(!errors.length,'early return: no page errors',errors.slice(0,3).join(' | '));await context.close()}

 // not before travel is open, and a damaged entry is dropped or made whole
 {const {context,page,errors}=await open(saves['before-double-duty-93ed94d']);
  const locked=await page.evaluate(()=>{shut();[C.tier,C.step]=STAGEAT[1];C.story='chose';C.trait='lungs';C.intro={_p:1};C.brk=true;C.picked=C.season;hub();return {offer:!!document.querySelector('#ddgo'),lock:isLocked('double')}});
  check(!locked.offer&&locked.lock,'it stays out of sight until you can travel',JSON.stringify(locked));
  const fixed=await page.evaluate(()=>[tidy({...C,dd:'x',worn:-4}).dd,tidy({...C,dd:{home:[99,-1],cls:'<b>',prize:'z',medals:'no'}}).dd,tidy({...C,worn:'soon'}).worn]);
  check(fixed[0]===null&&fixed[1].home.join()==='4,0'&&fixed[1].cls==='ar10'&&fixed[1].prize===0&&fixed[1].medals.join()==='0,0,0'&&fixed[2]===0,'a damaged entry can’t break a career',JSON.stringify(fixed));
  // it is announced once, and walked to
  await page.evaluate(()=>{shut();[C.tier,C.step]=STAGEAT[4];C.brk=false;C.intro=Object.fromEntries([...Object.keys(LOCKS).filter(k=>k!=='double'),...pieces().map(p=>p.id),'_p'].map(k=>[k,1]));saveC();hub()});await page.waitForTimeout(300);
  check(/Double Duty/.test(await page.textContent('#dlg #dt')),'it is announced when it opens',await page.textContent('#dlg'));
  check(!errors.length,'locked and damaged: no page errors',errors.slice(0,3).join(' | '));await context.close()}
 await browser.close();finish('double duty')})();
