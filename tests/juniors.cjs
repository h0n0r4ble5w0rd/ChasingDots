// The opening and the junior years, played through the screens. Then an existing career meeting the new story screen.
// Match shots are stood in for; everything else is pressed as a player would.
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 const {context,page,errors}=await device(browser,{width:390,height:760}),wait=(ms=250)=>page.waitForTimeout(ms);
 check(/Start Chasing[\s\S]*Test it out/.test(await page.textContent('#tband'))&&!/Cold bore/i.test(await page.textContent('body')),'the main menu has its new names');
 await page.click('#tband [data-a=cont]');await wait(900);
 check(await page.isVisible('#auser'),'starting leads to an account page');
 check(!(await page.locator('#askip').count())&&!/without an account/i.test(await page.textContent('body')),'with no way round it for a new player');
 // stand in for having made one: accounts themselves are tested in cloud.cjs
 await signedIn(page);await page.reload();await wait(400);await page.click('#tband [data-a=cont]');await wait(900);
 await page.fill('#mname','Robin');await page.click('#mform .go');await wait();
 await page.click('#dlg [data-s="0"]');await wait();
 await page.evaluate(()=>{shut();C.kid=4;C.marks=[.6,.5,.4,.5];C.tut.range=1;saveC();kidHub()}); // the four drills
 await page.click('#kgo');await wait();
 check(await page.locator('[data-trait]').count()===6,'six traits to choose from');
 check(await page.isDisabled('#tgo'),'a trait has to be picked');
 await page.click('[data-trait=hands]');check(await page.isDisabled('#tgo'),'and so does a discipline to start in');
 await page.click('[data-home=indoor]');await page.click('#tgo');await wait();
 check(/10 m air rifle/.test(await page.textContent('#dlg')),'which is introduced before it starts');await page.click('#go');await wait();
 check(await page.evaluate(()=>C.home==='indoor'&&C.cls==='ar10'),'and remembered');
 check(await page.evaluate(()=>C.jr&&C.age===16&&JR.weeks===14&&C.jr.cr>=10&&C.jr.cr<=50),'junior season begins at 16 with an allowance');
 // the walkthrough only moves when the thing it asks for is pressed
 const at=t=>page.waitForFunction(t=>{const n=document.querySelector('#veil:not([hidden]) .tnote')||document.querySelector('#tour:not([hidden]) #tcard');return !!n&&n.textContent.includes(t)},t,{timeout:8000}).then(()=>true,()=>false);
 check(await at('Spend your first week')&&!(await page.isVisible('#tnext')),'the walkthrough starts in the first junior week, with nothing to click past');
 await wait(600);check(await at('1 of 5'),'and waits for a real press');
 await page.click('#htime .grid [data-a]');check(await at('Do the week'),'a press on a practice moves it on');
 await page.click('#dlg #auto');check(await at('See what you’ve built'),'and so does spending the week');
 await page.click('#hswitch [data-v=stats]');check(await at('Your two wheels'),'their stats are found by pressing for them');
 await page.click('#hswitch [data-v=plan]');check(await at('3 of 5'),'and left the same way');
 await page.click('#hinbox');check(await at('Close it to go on'),'the inbox is opened');await page.click('#dlg #no');check(await at('4 of 5'),'and closed');
 await page.click('#hnav [data-j=shop]');check(await at('Small upgrades'),'junior kit is opened');await page.click('#dlg #no');check(await at('Your meets'),'and closed');
 await page.click('#tnext');await wait();
 check(await page.evaluate(()=>!document.getElementById('tour')&&C.tut.jr===1&&C.tut.on===1&&!C.tut.hub),'five steps, with the short adult one still to come');
 check(!(await page.locator('#hnav [data-g]').count())&&await page.isVisible('#hnav .nextlock'),'the rest of the club house stays out of sight, with one line on when it opens');
 await page.click('#hnav [data-j=look]');await wait();
 check(!(await page.locator('#dlg [data-sec=kit], #dlg [data-sec=setup]').count()),'the adult shop stays shut to juniors');
 await page.evaluate(()=>{shut();hub()});await wait();
 const meet=async()=>{await page.evaluate(()=>{while(run.shots.filter(s=>!s.sighter).length<stage.n)run.shots.push({score:9.5,landed:true,x:.1,y:.1});run.left=0;run.sight=0;finish()});await wait();await page.click('#go');await wait()};
 let sawReload=false,offers=0;
 for(let k=0;k<40;k++){const s=await page.evaluate(()=>C.jr&&{w:C.jr.w,y:C.jr.y,meet:!!jrMeet()});if(!s)break;
  if(s.meet){await page.click('#jgo');await wait();
   if(await page.isVisible('#veil #alt1')&&/Your first .* match/.test(await page.textContent('#dlg'))){offers++;await page.click('#dlg #alt1');await wait()} // the practice on offer before a first match
   await page.click('#dlg #go');await wait(); // the line-up, then out to it
   await meet()}else{await page.click('#jrun');await wait()}
  if(!sawReload&&s.y===2){sawReload=true;const before=await page.evaluate(()=>JSON.stringify([C.jr,C.jh,C.trait,C.story,C.conf,C.home,C.cls]));
   await page.reload();await wait(400);await page.click('#tband [data-a=cont]');await wait(900);if(await page.isVisible('#askip'))await page.click('#askip');await wait();
   check(await page.evaluate(()=>JSON.stringify([C.jr,C.jh,C.trait,C.story,C.conf,C.home,C.cls]))===before,'a junior season reads back after a reload')}}
 check(offers===1,'the first junior meet offers a practice, once',offers);
 check(await page.evaluate(()=>!C.jr&&C.age===18&&C.season===1&&C.tier===0&&C.money>=120&&C.money<=420&&C.jh.n===8),'two seasons later they’re 18, with their record');
 check(!errors.length,'no errors on the way',errors.slice(0,2).join(' | '));await context.close();

 {const save=fixtures().find(([n])=>n==='before-juniors-959bf3e')[1],was=JSON.parse(save),{context,page,errors}=await device(browser,{save}),wait=(ms=250)=>page.waitForTimeout(ms);
  await page.click('#tband [data-a=cont]');await wait(900);if(await page.isVisible('#askip'))await page.click('#askip');await wait();
  check(await page.locator('[data-trait]').count()===6,'an existing career gets a story and picks a trait');
  await page.click('[data-trait=lungs]');await page.click('#tgo');await wait(400);
  const now=await page.evaluate(()=>({season:C.season,day:C.day,age:C.age,money:C.money,jr:C.jr,stats:JSON.stringify(C.stats),trait:C.trait,scr}));
  check(now.season===was.season&&now.day===was.day&&now.age===was.age&&now.money===was.money&&!now.jr&&now.scr==='hub','and carries on where it was, not as a junior',JSON.stringify(now));
  check(now.trait==='lungs'&&JSON.parse(now.stats).b===was.stats.b+6&&['c','s','e'].every(k=>JSON.parse(now.stats)[k]===was.stats[k]),'with the trait’s head start and nothing taken away',`${JSON.stringify(was.stats)} -> ${now.stats}`);
  // every leaderboard tab and every way of sorting it
  await page.evaluate(()=>{C.jh={n:4,best:9.6,m:[2,1,0],champ:1};saveC();shut();bdDlg()});await wait();
  const tabs=await page.$$eval('#bdcat option',b=>b.map(x=>x.value));let odd='';
  for(const t of tabs){await page.selectOption('#bdcat',t);await wait(60);
   const sorts=await page.$$eval('#bdsort option',b=>b.map(x=>x.value));
   for(const k of sorts){await page.selectOption('#bdsort',k);await wait(60);const said=await page.textContent('#bdlist');if(/undefined|NaN|null/.test(said))odd+=`${t}/${k}: ${said.slice(0,80)} `}}
  check(!odd&&['all','prof','habits','jr','ar10','hall'].every(t=>tabs.includes(t)),'every figure reads properly',odd||tabs.join());
  check(!errors.length,'every leaderboard view opens',errors.slice(0,2).join(' | '));
  check(!errors.length,'no errors for an existing career',errors.join(' | '));await context.close()}
 await browser.close();finish('opening and juniors')})().catch(e=>{console.log(e.message.slice(0,900));process.exit(1)});
