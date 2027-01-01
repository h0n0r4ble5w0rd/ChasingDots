// A match shot all the way through its final by a stand-in, then another one. The range stays on screen behind the
// results, so it has to keep drawing once the match is put away, and the next match has to run
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
// holds at the bottom of a breath and squeezes after a beat, with a little wobble
const BOT=`window.botPlay=frames=>{let g=0,nx=0,ny=0;while(scr==='play'&&run&&!paused&&g++<frames){const r=rowOf(stage,stage.d);
 run.w=clamp(-run.off.x,-60,60);run.e=clamp((stage.air?0:r[1])-run.off.y,stage.air?-40:0,80);const sp=spanOf();if(g%20===0){nx=gauss()*.02;ny=gauss()*.02}
 inp.mx=(-run.npa.x+run.tgt.x+nx)/sp[0];inp.my=(run.npa.y-run.tgt.y+ny)/sp[1];
 if(!run.held&&!run.bolt&&!run.bullet&&!run.locked&&run.b<.06&&run.p>.7&&run.go<=0)setHold(true);
 inp.fire=run.held&&run.heldFor>.45&&!run.bolt&&!run.bullet&&!run.locked&&run.armed&&(run.pull>0||(run.ph>.12&&run.ph<.45));
 if(run.held&&run.heldFor>run.window){setHold(false);inp.fire=false}step(1/60)}}`;
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 const save=Object.fromEntries(fixtures())['late-game'];
 const {context,page,errors}=await device(browser,{save,setup:signedIn}),wait=ms=>page.waitForTimeout(ms);
 await page.click('#tband [data-a=cont]');await wait(500);await page.evaluate(BOT);
 const start=()=>page.evaluate(()=>{shut();C.trait='hands';C.home='indoor';C.tut={on:0,hub:1,range:1,ref:1,six:1,first:1};
  C.intro=Object.fromEntries([...Object.keys(LOCKS),...pieces().map(p=>p.id),'_p'].map(k=>[k,1]));C.news='';C.brk=false;C.picked=C.season;C.fresh=100;saveC();hub();shut();
  // a field a ring weaker than usual: this is about getting through a final, and the stand-in sometimes just misses the cut
  enter({...tier().ev[3],kind:'tour',bouts:2,day:C.day,sight:undefined,avg:tier().ev[3].avg-1})});
 // press whatever each screen asks for, and shoot when there's shooting to do
 const press=()=>page.evaluate(()=>{if(!$('veil').hidden){const L=[...$('dlg').querySelectorAll('button:not([disabled])')],b=$('dlg').querySelector('#go,.go:not([disabled])')||L.find(x=>x.id!=='no')||$('no');b?.click();return 'dlg'}
  if(scr==='play'&&run&&!paused){botPlay(900);return 'play'}return scr});
 const running=async()=>{const a=await page.evaluate(()=>now);await wait(600);return await page.evaluate(()=>now)-a>.2};
 await start();
 let final=false,home=false;
 for(let i=0;i<400&&!home;i++){final=final||await page.evaluate(()=>!!stage?.final);home=await press()==='hub';await wait(60)}
 check(final&&home,'a match is shot through its final',`final ${final}, home ${home}`);
 check(await running(),'and the game is still running afterwards');
 await start();
 for(let i=0;i<20&&await page.evaluate(()=>scr!=='play');i++){await press();await wait(150)}
 await wait(300);const t=await page.evaluate(()=>run?.t||0);await wait(900);
 check(await page.evaluate(t=>scr==='play'&&run.t>t,t),'so the next match runs too');
 check(!errors.length,'no page errors',errors.join(' | '));
 await context.close();await browser.close();finish('finals')})();
