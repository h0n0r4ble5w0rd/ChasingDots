// The hands-on practice and the guide: nothing moves until it's done, everything can be left, and the save is untouched.
// Only steps that don't depend on timing are played through here.
const {chromium,fixtures,device,check,finish}=require('./lib.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 const save=fixtures().find(([n])=>n==='before-juniors-959bf3e')[1];
 const {context,page,errors}=await device(browser,{save}),wait=(ms=300)=>page.waitForTimeout(ms);
 // an ordinary adult career with the tutorials behind it
 await page.evaluate(()=>{C=tidy({...C,legend:false,trait:TRAITS[0].id,story:STORIES[0].id,cls:'ar10',picked:C.season,tut:{on:0,range:1,hub:1,ref:1,six:1}});saveC();title();howToPlay()});await wait();
 check(/Practice 10 m air rifle[\s\S]*Tour the club house[\s\S]*Shooting a shot/.test(await page.textContent('#dlg')),'the guide offers practice and a tour');
 const kept=await page.evaluate(()=>JSON.stringify(C));
 await page.click('[data-ch=shoot]');await wait(1500);
 check(await page.evaluate(()=>scr==='play'&&!!stage.lesson&&run.ls.i===0),'practice opens on the range and waits for you');
 check(await page.isVisible('#lskip'),'with a way out on screen');
 await page.click('#lskip');await wait();
 check(await page.evaluate(()=>scr==='title'&&!stage&&$('lesson').hidden)&&/How to play/.test(await page.textContent('#dlg')),'skipping it comes back to the guide');
 // the long range one: the dials are pressed, and only the right setting counts
 await page.evaluate(()=>{shut();discPractice('r300',()=>{window.__back=1})});await wait();
 const up=await page.evaluate(()=>rowOf(stage,stage.d)[1]);
 for(let i=0;i<up-1;i++)await page.click('[data-dial=e1]');await wait(1200);
 check(await page.evaluate(()=>run.ls.i===0),'one click short does not pass');
 await page.click('[data-dial=e1]');
 check(await page.waitForFunction(()=>run.ls.i===1,null,{timeout:8000}).then(()=>true,()=>false),'the right elevation does');
 const [way,n]=await page.evaluate(()=>{const v=run.wind.base*rowOf(stage,stage.d)[2]*(F.wind??1),n=-Math.sign(v)*Math.round(Math.abs(v));return [Math.sign(n),Math.abs(n)]});
 for(let i=0;i<n;i++)await page.click(`[data-dial=w${way}]`);
 check(await page.waitForFunction(()=>run.ls.i===2,null,{timeout:8000}).then(()=>true,()=>false),'and then the right windage');
 await page.click('#lskip');await wait();
 check(await page.evaluate(()=>window.__back===1&&!stage),'leaving calls back once');
 // every discipline has a practice that opens
 const bad=await page.evaluate(()=>Object.keys(CLASSES).filter(id=>{try{discPractice(id,()=>{});const ok=stage.lesson.steps.length>0&&!!$('lesson').querySelector('h2');lessonOver(false);return !ok}catch(e){return true}}));
 check(!bad.length,'all disciplines can be practised',bad.join());
 const changed=await page.evaluate(was=>{const a=JSON.parse(was),b=JSON.parse(JSON.stringify(C));return Object.keys({...a,...b}).filter(k=>k!=='secs'&&JSON.stringify(a[k])!==JSON.stringify(b[k])).map(k=>`${k}: ${JSON.stringify(a[k])} > ${JSON.stringify(b[k])}`)},kept);
 check(!changed.length,'none of it touches the career, only the time played',changed.join('; ').slice(0,400));
 // the tour from the guide, left with Escape
 await page.evaluate(()=>{title();howToPlay()});await wait();await page.click('[data-ch=walk]');await wait(600);
 check(await page.isVisible('#tcard'),'the tour can be taken again');
 await page.keyboard.press('Escape');await wait();
 check(await page.evaluate(()=>!document.getElementById('tour')&&C.tut.on===0),'and left with Escape');
 // the first match in a discipline brings its practice first, and it can be passed over
 const meetUp=cls=>page.evaluate(cls=>{shut();C.cls=cls;enter({...tier().ev[3],kind:'open',day:C.day,fee:0})},cls),said=()=>page.textContent('#dlg');
 await page.evaluate(()=>{C=tidy({name:'Nia',look:{},legend:false,kid:null,trait:TRAITS[0].id,story:STORIES[0].id,cls:'ar10',tut:{on:1,range:1,hub:1,jr:1,ref:1,six:1}});C.picked=C.season;hub();shut()});
 await meetUp('r50');await wait();
 check(/Your first 50 m rifle match/.test(await said()),'a first match offers its practice');
 await page.click('#dlg #alt1');await wait();
 check(/You’re shooting 50 m rifle/.test(await said())&&await page.evaluate(()=>!stage),'skipping goes to the match');
 await meetUp('r50');await wait();check(/You’re shooting/.test(await said()),'and it is not asked again');
 await meetUp('p3');await wait();await page.click('#dlg #go');await wait(900);
 check(await page.evaluate(()=>!!stage?.lesson&&!!$('lesson').querySelector('#lskip')),'taking it opens the practice, with a way out');
 await page.click('#lskip');await wait();
 check(await page.evaluate(()=>!stage)&&/You’re shooting 10 m three positions/.test(await said()),'leaving the practice goes on to the match');
 check(await page.evaluate(()=>{const c=tidy(JSON.parse(JSON.stringify(C)));return c.seen.l_r50===true&&c.seen.l_p3===true&&c.seen.l_ft===false}),'the save remembers which have been offered');
 await meetUp('ft');await wait();await page.click('#dlg #go');await wait(900);await page.evaluate(()=>lessonOver(true));await wait();
 check(/Go to the match/.test(await said()),'finishing the practice offers the match');await page.click('#dlg #go');await wait();
 check(await page.evaluate(()=>!stage&&C.seen.l_ft===true)&&/You’re shooting/.test(await said()),'and takes you there');
 // an online match: the offer comes between drawing the match and shooting it
 await page.evaluate(()=>{shut();window.__shot=null;vsCall=async()=>({data:{id:'x',class:'rt',format:'kit',kit:1,shots:10,seed:5}});vsShoot=i=>{window.__shot=i.class};vsGo('x')});await wait();
 check(/Your first 10 m running target match/i.test(await said())&&await page.evaluate(()=>window.__shot===null),'an online match in a new discipline offers it too');
 await page.click('#dlg #alt1');await wait();check(await page.evaluate(()=>window.__shot==='rt'),'and then shoots the match');
 await page.evaluate(()=>{shut();C.tut.on=0});await meetUp('lr');await wait();check(/You’re shooting/.test(await said()),'no offers once the tutorial has been skipped');
 await page.evaluate(()=>{shut()});
 // the first offer can be turned down whole
 await page.evaluate(()=>{C.tut={on:1};rangeTour()});await wait();await page.click('#alt2');await wait();
 check(await page.evaluate(()=>C.tut.on===0&&C.tut.range===1&&C.tut.hub===1),'the whole tutorial can be skipped');
 check(!errors.length,'no errors on the way',errors.slice(0,2).join(' | '));await context.close();
 await browser.close();finish('tutorials');
})();
