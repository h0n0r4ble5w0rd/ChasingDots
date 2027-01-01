// The sound that plays by itself: the soundtrack in the menus and under the crowd at events, neither in practice, a shot
// for a button press and not for the match controls, and switches that stick
const {fs,ROOT,chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const save=Object.fromEntries(fixtures())['late-game'];
 const {context,page,errors}=await device(browser,{save,setup:signedIn}),wait=ms=>page.waitForTimeout(ms);
 const want=()=>page.evaluate(()=>{sndMix();return {music:SND.level||0,crowd:SND.node.crowd?.want||0}});
 const deck=()=>page.evaluate(()=>({song:nowSong().t,src:SND.src||'',playing:!!SND.song&&!SND.song.paused}));
 const playing=f=>page.waitForFunction(f=>SND.src===f&&!SND.song.paused&&SND.song.currentTime>0,f,{timeout:30000}).then(()=>true,()=>false);
 const made=k=>page.waitForFunction(k=>!!SND.buf[k],k,{timeout:120000}).then(()=>true,()=>false); // a busy machine is slow to make them

 await page.click('#tband [data-a=snd]');
 check(await page.evaluate(()=>$('dt').textContent==='Sound'&&$('dlg').querySelectorAll('[data-snd]').length===8&&$('dlg').querySelectorAll('[data-set]').length===4),'the start screen has the switches and the albums');
 check(await made('music'),'the menu song is made');
 check((await want()).music===1,'and plays in the menus');
 await page.click('#dlg [data-snd=music][data-v="0"]');
 check((await want()).music===0&&await page.evaluate(()=>JSON.parse(localStorage.getItem('chasingdots.audio')).music===0),'menu music switches off, and it is remembered');
 await page.click('#dlg [data-snd=music][data-v="1"]');
 await page.click('#dlg [data-snd=all][data-v="0"]');
 check((await want()).music===0&&await page.evaluate(()=>!sound&&$('sound').textContent==='Sound off'),'all sound off silences it too');
 await page.click('#dlg [data-snd=all][data-v="1"]');

 // the songs: every one listed is there, an album plays in order, a finished or missing song gives way to the next
 const files=await page.evaluate(()=>SONGS.filter(q=>q.f).map(q=>q.f));
 check(files.length===11&&!files.some(f=>!fs.existsSync(ROOT+'/'+f)||fs.statSync(ROOT+'/'+f).size<1e5),'all eleven songs are in music/',files.filter(f=>!fs.existsSync(ROOT+'/'+f)).join(' '));
 await page.click('#dlg [data-set=lion]');
 check(await playing('music/lions-mane/1-encore.mp3')&&await page.evaluate(()=>$('sndnow').textContent==='Playing: Encore, by PlushNote'),'choosing an album plays its first song and says so',JSON.stringify(await deck()));
 await page.click('#sndnext');
 check(await playing('music/lions-mane/2-oracle.mp3'),'Next song moves on',JSON.stringify(await deck()));
 await page.evaluate(()=>SND.song.dispatchEvent(new Event('ended')));
 check(await playing('music/lions-mane/3-scene.mp3'),'and so does the end of a song',JSON.stringify(await deck()));
 await page.evaluate(()=>{SONGS.push({album:'lion',t:'Gone',f:'music/lions-mane/gone.mp3'});SND.at=queue().length-1;sndMix()});
 check(await page.waitForFunction(()=>SND.bad.has('music/lions-mane/gone.mp3')&&nowSong().t!=='Gone',null,{timeout:30000}).then(()=>true,()=>false),'a song that will not load is passed over');
 await page.evaluate(()=>{SONGS.pop()});
 check(await page.evaluate(()=>JSON.parse(localStorage.getItem('chasingdots.audio')).set==='lion'),'the choice of album is remembered');
 await page.click('#dlg [data-set=theme]');
 check((await deck()).playing===false&&await page.waitForFunction(()=>!!SND.theme,null,{timeout:120000}).then(()=>true,()=>false),'the range theme is still there to pick');
 await page.click('#dlg [data-set=reborn]');
 check(await playing('music/reborn/1-gt2.mp3'),'the other album plays too',JSON.stringify(await deck()));
 await page.click('#no');
 check(await page.evaluate(()=>$('veil').hidden),'Done closes it');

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
 check(w.crowd===.8&&w.music===.35,'at a match the song carries on, quietly, under the crowd',JSON.stringify(w));
 check(!await pressed('rest'),'the match controls stay quiet');
 // read in the same breath: the next frame goes by what the player is really doing
 const hush=await page.evaluate(()=>{run.held=true;sndMix();const v=[SND.level,SND.node.crowd.want];run.held=false;return v});
 check(hush[0]===.08&&hush[1]===.3,'both fall back while you hold your breath',hush);
 await page.evaluate(()=>{pause()});w=await want();
 check(w.crowd===.45&&w.music===.45&&await page.evaluate(()=>!!$('csound')),'the pause screen has its own level, and the switches',JSON.stringify(w));
 await page.click('#csound');await page.click('#dlg [data-snd=match][data-v="0"]');w=await want();
 check(w.music===0&&w.crowd===.45,'music at events switches off by itself',JSON.stringify(w));
 await page.click('#dlg [data-snd=match][data-v="1"]');
 await page.click('#dlg [data-snd=crowd][data-v="0"]');w=await want();
 check(w.crowd===0,'so does the crowd',JSON.stringify(w));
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
