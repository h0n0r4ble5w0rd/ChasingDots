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
 // the first offer can be turned down whole
 await page.evaluate(()=>{C.tut={on:1};rangeTour()});await wait();await page.click('#alt2');await wait();
 check(await page.evaluate(()=>C.tut.on===0&&C.tut.range===1&&C.tut.hub===1),'the whole tutorial can be skipped');
 check(!errors.length,'no errors on the way',errors.slice(0,2).join(' | '));await context.close();
 await browser.close();finish('tutorials');
})();
