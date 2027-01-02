// The sound that plays by itself: a song in the menus, a crowd at events and not in practice, a shot for a button
// press and not for the match controls, and switches that stick
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const save=Object.fromEntries(fixtures())['late-game'];
 const {context,page,errors}=await device(browser,{save,setup:signedIn}),wait=ms=>page.waitForTimeout(ms);
 const want=()=>page.evaluate(()=>{sndMix();return {music:SND.node.music?.want||0,crowd:SND.node.crowd?.want||0}});
 const made=k=>page.waitForFunction(k=>!!SND.buf[k],k,{timeout:120000}).then(()=>true,()=>false); // a busy machine is slow to make them

 await page.click('#tband [data-a=set]');await page.click('#dlg #ssnd');
 check(await page.evaluate(()=>$('dt').textContent==='Sound'&&$('dlg').querySelectorAll('[data-snd]').length===8&&$('dlg').querySelectorAll('[data-vol]').length===4),'the start screen has the switches and levels');
 check(await made('music'),'the menu song is made');
 check((await want()).music===1,'and plays in the menus');
 await page.click('#dlg [data-snd=music][data-v="0"]');
 check((await want()).music===0&&await page.evaluate(()=>JSON.parse(localStorage.getItem('chasingdots.audio')).music===0),'menu music switches off, and it is remembered');
 await page.click('#dlg [data-snd=music][data-v="1"]');
 await page.click('#dlg [data-snd=all][data-v="0"]');
 check((await want()).music===0&&await page.evaluate(()=>!sound&&$('sound').textContent==='Sound off'),'all sound off silences it too');
 await page.click('#dlg [data-snd=all][data-v="1"]');
 // levels: a slider each, on top of the overall one, and shots and buttons have theirs
 const slide=(k,v)=>page.evaluate(([k,v])=>{const r=$('dlg').querySelector(`[data-vol=${k}]`);r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}))},[k,v]);
 await slide('music',50);
 check(await page.evaluate(()=>{sndMix();return SND.node.music.to===.25&&SND.node.music.want===1&&$('dlg').querySelector('[data-vol=music]').nextElementSibling.textContent==='50%'}),'the menu music turns down');
 await slide('all',50);await slide('fx',80);
 const lv=await page.evaluate(()=>{sndMix();return [SND.node.music.to,fxOut.gain.value,JSON.parse(localStorage.getItem('chasingdots.audio')).vol]});
 check(Math.abs(lv[0]-.0625)<1e-6&&Math.abs(lv[1]-.16)<1e-6&&lv[2].all===50&&lv[2].fx===80&&lv[2].music===50,'the overall level turns everything down, and they are remembered',JSON.stringify(lv));
 await page.click('#dlg [data-snd=fx][data-v="0"]');
 check(await page.evaluate(()=>fxOut.gain.value===0&&SND.node.music.want===1),'shots and buttons switch off on their own');
 await page.click('#dlg [data-snd=fx][data-v="1"]');
 await page.reload();await wait(500);await page.click('#tband [data-a=set]');await page.click('#dlg #ssnd');
 check(await page.evaluate(()=>SND.vol.all===50&&SND.vol.fx===80&&$('dlg').querySelector('[data-vol=music]').value==='50'&&Math.abs(fxVol-.16)<1e-6),'and they are still set after a reload');
 await slide('all',100);await slide('fx',100);await slide('music',100);
 await page.click('#no');
 check(await page.evaluate(()=>$('dt').textContent==='Settings'),'Done goes back to Settings');
 await page.click('#dlg #no');
 check(await page.evaluate(()=>$('veil').hidden),'and Done there closes it');
 await made('music'); // the reload threw the loop away

 // both loops: something to hear, nothing clipped, and no jump where they come round
 await page.evaluate(()=>{LOOPS.crowd().then(b=>SND.buf.crowd=b)});
 check(await made('crowd'),'the crowd is made');
 for(const k of ['music','crowd']){
  const q=await page.evaluate(k=>{const d=SND.buf[k].getChannelData(0);let peak=0,sum=0,step=0;for(let i=0;i<d.length;i++){peak=Math.max(peak,Math.abs(d[i]));sum+=d[i]*d[i];if(i)step=Math.max(step,Math.abs(d[i]-d[i-1]))}
   return {peak,rms:Math.sqrt(sum/d.length),seam:Math.abs(d[0]-d[d.length-1]),step}},k);
  check(q.rms>.008&&q.peak<=.5&&q.seam<=q.step,`the ${k} loop is sound`,JSON.stringify(q))}

 const pressed=id=>page.evaluate(id=>{uiAt=-1;$(id).click();return uiAt>=0},id);
 await page.click('#tband [data-a=cont]');await wait(500);
 await page.evaluate(()=>{shut();C.trait='hands';C.home='indoor';C.tut={on:0,hub:1,range:1,ref:1,six:1,first:1};
  C.intro=Object.fromEntries([...Object.keys(LOCKS),...pieces().map(p=>p.id),'_p'].map(k=>[k,1]));C.news='';C.brk=false;C.picked=C.season;C.fresh=100;saveC();hub();shut()});
 check(await pressed('hrec'),'a button press fires');
 await page.evaluate(()=>{shut()});await page.click('#hsnd');
 check(await page.evaluate(()=>$('dt').textContent==='Sound'),'the club house has the switches too');await page.click('#no');
 await page.evaluate(()=>{shut();hub();shut();enter({...tier().ev[3],kind:'tour',bouts:2,day:C.day,sight:undefined})});
 for(let i=0;i<20&&await page.evaluate(()=>scr!=='play'||!$('veil').hidden);i++){await page.evaluate(()=>{const b=$('dlg').querySelector('#go,.go:not([disabled])')||$('no');b?.click()});await wait(150)}
 await wait(500);
 let w=await want();
 check(w.crowd===1&&w.music===0,'at a match the crowd mutters and the song stops',JSON.stringify(w));
 check(!await pressed('rest'),'the match controls stay quiet');
 // read in the same breath: the next frame goes by what the player is really doing
 const hush=await page.evaluate(()=>{run.held=true;sndMix();const v=SND.node.crowd.want;run.held=false;return v});
 check(hush===.3,'the crowd hushes while you hold your breath',hush);
 await page.evaluate(()=>{pause()});w=await want();
 check(w.crowd===.45&&await page.evaluate(()=>!!$('csound')),'it drops at the pause screen, which has the switches',JSON.stringify(w));
 await page.click('#csound');await page.click('#dlg [data-snd=crowd][data-v="0"]');w=await want();
 check(w.crowd===0,'the crowd switches off',JSON.stringify(w));
 await page.click('#dlg [data-snd=crowd][data-v="1"]');await page.click('#no');
 check(await page.evaluate(()=>$('dt').textContent==='Paused'),'Done goes back to the pause screen');
 await page.click('#go');
 await page.evaluate(()=>{stage.quit()});await wait(400);
 await page.evaluate(()=>{shut();hub();shut()});w=await want();
 check(w.crowd===0&&w.music===1,'back at the club the song returns',JSON.stringify(w));
 await page.evaluate(()=>{cbCareer=false;menu();brief(STAGES[0])});
 await page.evaluate(()=>{$('dlg').querySelector('#go,.go:not([disabled])')?.click()});await wait(400);
 w=await want();
 check(await page.evaluate(()=>scr==='play')&&w.crowd===0&&w.music===0,'nobody watches you test it out',JSON.stringify(w));
 check(!errors.length,'no page errors',errors.join(' | '));
 await context.close();await browser.close();finish('sound')})();
