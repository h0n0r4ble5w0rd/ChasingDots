// Sound beyond the range itself: a crowd muttering at events, the soundtrack, and a shot for every button.
// The crowd, the buttons and the range theme are made here; PlushNote's songs are files in music/.
// The switches belong to the device, not the career.
const SND={key:'chasingdots.audio',music:true,match:true,crowd:true,set:'all',at:0,buf:{},busy:{},node:{},bad:new Set(),idle:0,song:null};
const BAND={name:'PlushNote',url:'https://open.spotify.com/artist/0dZ7hai4CIY5N9eTF9J0vf'};
const ALBUMS=[['all','Everything'],['theme','Range theme'],['lion',"Lion's Mane"],['reborn','Reborn']];
const record=(album,dir,titles)=>titles.map(([t,f])=>({album,t,f:`music/${dir}/${f}.mp3`}));
const SONGS=[{album:'theme',t:'Morning on the Range'},
 ...record('lion','lions-mane',[['Encore','1-encore'],['Oracle','2-oracle'],['Scene','3-scene'],['Aero','4-aero'],['Urbahn','5-urbahn']]),
 ...record('reborn','reborn',[['GT2','1-gt2'],['Again','2-again'],['HyperG','3-hyperg'],['Beamer','4-beamer'],['Fantasy','5-fantasy'],['Once (was mine)','6-once-was-mine']])];
try{const q=JSON.parse(localStorage.getItem(SND.key)||'{}');SND.music=q.music!==0;SND.match=q.match!==0;SND.crowd=q.crowd!==0;if(ALBUMS.some(a=>a[0]===q.set))SND.set=q.set}catch{}
const keepSnd=()=>{try{localStorage.setItem(SND.key,JSON.stringify({music:+SND.music,match:+SND.match,crowd:+SND.crowd,set:SND.set}))}catch{}};

/* ---------- Making the loops ---------- */
// dice of its own: a loop sounds the same every time, and making one never moves the game's luck
const sndDice=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const sndNoise=(o,secs,r)=>{const b=o.createBuffer(1,Math.ceil(secs*o.sampleRate),o.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=r()*2-1;return b};
// drawn off to one side, then whatever still rings past the end is folded into the start so it loops without a seam
async function makeLoop(secs,tail,rate,level,draw){
 const Off=window.OfflineAudioContext||window.webkitOfflineAudioContext,o=new Off(1,Math.ceil((secs+tail)*rate),rate);
 draw(o,secs);
 const full=await new Promise((yes,no)=>{o.oncomplete=e=>yes(e.renderedBuffer);o.startRendering()?.catch(no)});
 const a=full.getChannelData(0),n=Math.round(secs*rate),out=ac.createBuffer(1,n,rate),d=out.getChannelData(0);
 for(let i=0;i<a.length;i++)d[i%n]+=a[i];
 let sum=0,peak=0;for(const v of d){sum+=v*v;peak=Math.max(peak,Math.abs(v))}
 const k=peak?Math.min(level/Math.sqrt(sum/n),.5/peak):0;for(let i=0;i<n;i++)d[i]*=k;
 return out}

// muttering: a room of mumbled syllables, each a buzz through two mouth shapes, too far off to make out
const VOWELS=[[730,1090],[570,840],[300,870],[530,1840],[390,1990],[660,1720],[440,1020]];
function drawCrowd(o,secs){
 const r=sndDice(7),room=o.createBiquadFilter();room.type='lowpass';room.frequency.value=1700;room.connect(o.destination);
 for(let v=0;v<18;v++){
  const base=v%3?90+r()*65:165+r()*80,near=.15+r()*r()*.85;
  for(let t=r()*2.5;t<secs;){
   const src=o.createOscillator(),f1=o.createBiquadFilter(),f2=o.createBiquadFilter(),g=o.createGain();
   src.type='sawtooth';f1.type=f2.type='bandpass';f1.Q.value=6;f2.Q.value=9;
   src.frequency.setValueAtTime(base,t);f1.frequency.setValueAtTime(500,t);f2.frequency.setValueAtTime(1300,t);g.gain.setValueAtTime(0,t);
   let end=t;
   for(let s=3+(r()*9|0);s&&end<secs;s--){const len=.09+r()*.14,[a,b]=VOWELS[r()*VOWELS.length|0];
    src.frequency.setTargetAtTime(base*(.9+r()*.25),end,.04);f1.frequency.setTargetAtTime(a,end,.025);f2.frequency.setTargetAtTime(b,end,.025);
    g.gain.linearRampToValueAtTime(near*(.4+r()*.6),end+len*.35);g.gain.linearRampToValueAtTime(near*.07,end+len);end+=len+.012}
   g.gain.linearRampToValueAtTime(0,end+.05);
   src.connect(f1).connect(g);src.connect(f2).connect(g);g.connect(room);src.start(t);src.stop(end+.06);
   t=end+.3+r()*2.1}}
 const air=o.createBufferSource(),low=o.createBiquadFilter(),g=o.createGain();
 const cut=o.createBiquadFilter();cut.type='highpass';cut.frequency.value=130; // no rumble under it
 air.buffer=sndNoise(o,secs,r);low.type='lowpass';low.frequency.value=420;g.gain.value=.22;air.connect(low).connect(cut).connect(g).connect(o.destination);air.start(0)}

// the menu song, "Morning on the Range": sixteen bars in D, written for this game
const BEAT=60/84,BARS=16;
const CHORD={D:[38,62,66,69],Bm:[35,62,66,71],G:[43,62,67,71],A:[45,61,64,69],Em:[40,59,64,67],Fsm:[42,61,66,69]};
const SONG=[ // chord, then the tune as [beat, note, beats]
 ['D',[[0,78,1],[1,81,.5],[1.5,83,.5],[2,81,2]]],['Bm',[[0,78,1.5],[1.5,76,.5],[2,74,1],[3,76,1]]],
 ['G',[[0,79,1],[1,78,.5],[1.5,76,.5],[2,74,2]]],['A',[[0,76,3],[3,69,1]]],
 ['D',[[0,78,1],[1,81,.5],[1.5,83,.5],[2,86,2]]],['Bm',[[0,83,1.5],[1.5,81,.5],[2,78,2]]],
 ['G',[[0,79,1],[1,83,1],[2,81,1],[3,78,1]]],['A',[[0,76,3]]],
 ['Em',[[0,76,.5],[.5,79,.5],[1,83,2],[3,81,1]]],['A',[[0,81,1.5],[1.5,76,.5],[2,73,2]]],
 ['Fsm',[[0,73,.5],[.5,78,.5],[1,81,2],[3,78,1]]],['Bm',[[0,83,2],[2,78,1],[3,74,1]]],
 ['G',[[0,71,.5],[.5,74,.5],[1,79,1.5],[2.5,78,.5],[3,76,1]]],['Em',[[0,79,1],[1,78,1],[2,76,1],[3,74,1]]],
 ['A',[[0,76,1],[1,73,1],[2,76,1],[3,81,1]]],['A',[[0,76,2],[2,73,1],[3,69,1]]]];
const hz=m=>440*2**((m-69)/12);
function drawSong(o){
 const r=sndDice(11),out=o.createBiquadFilter();out.type='lowpass';out.frequency.value=5200;out.connect(o.destination);
 const echo=o.createDelay(1),back=o.createGain(),wet=o.createGain();echo.delayTime.value=BEAT*.75;back.gain.value=.28;wet.gain.value=.28;
 echo.connect(back).connect(echo);echo.connect(wet).connect(out);
 const pad=o.createBiquadFilter();pad.type='lowpass';pad.frequency.value=1100;pad.connect(out);
 const note=(to,at,f,vol,rise,len,type='sine')=>{const s=o.createOscillator(),g=o.createGain();s.type=type;s.frequency.value=f;
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+rise);g.gain.exponentialRampToValueAtTime(.0006,at+len);s.connect(g);g.connect(to);s.start(at);s.stop(at+len+.02);return g};
 const pluck=(at,m,vol,len)=>{const a=note(out,at,hz(m),vol,.006,len,'triangle');note(out,at,hz(m)*2,vol*.3,.004,len*.45);a.connect(echo)};
 const brush=at=>{const s=o.createBufferSource(),f=o.createBiquadFilter(),g=o.createGain();s.buffer=hush;f.type='bandpass';f.frequency.value=5200;f.Q.value=.8;
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.05,at+.012);g.gain.exponentialRampToValueAtTime(.0005,at+.11);s.connect(f).connect(g).connect(out);s.start(at,r()*.5);s.stop(at+.13)};
 const hush=sndNoise(o,1,r);
 SONG.forEach(([name,tune],bar)=>{const t=bar*4*BEAT,[root,...tri]=CHORD[name];
  for(const m of tri)for(const cents of [-6,6]){const s=o.createOscillator(),g=o.createGain();s.type='triangle';s.frequency.value=hz(m);s.detune.value=cents;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.028,t+.5);g.gain.setValueAtTime(.028,t+4*BEAT-.2);g.gain.linearRampToValueAtTime(0,t+4*BEAT+.6);s.connect(g).connect(pad);s.start(t);s.stop(t+4*BEAT+.65)}
  note(out,t,hz(root),.17,.03,BEAT*1.9);note(out,t+2*BEAT,hz(root),.12,.03,BEAT*1.7);
  for(const [b,m,len] of tune)pluck(t+b*BEAT,m,.13,Math.max(.7,len*BEAT+.45));
  brush(t+BEAT);brush(t+3*BEAT);
  if(bar>=8)for(let i=0;i<8;i++)pluck(t+i*BEAT/2,tri[[0,1,2,1][i%4]]+(i>3?12:0),.022,.45)})}

const LOOPS={music:()=>makeLoop(BARS*4*BEAT,3,32000,.05,drawSong),crowd:()=>makeLoop(13,2,22050,.022,drawCrowd)};

/* ---------- Which of them should be heard ---------- */
const sndEvent=()=>scr==='play'&&!!stage?.crowd&&$('lesson').hidden;
// how loud each should be right now, 0 to 1. In the menus the music is up front; at an event it sits under the crowd,
// and both fall back while you hold your breath
const sndWant=()=>{const on=sound&&!document.hidden,event=sndEvent(),held=!paused&&run?.held;
 const music=!on?0:scr!=='play'?+SND.music:event&&SND.match?paused?.45:held?.08:.35:0;
 return {music,crowd:on&&SND.crowd&&event?paused?.45:held?.3:music?.8:1:0}};

/* ---------- The soundtrack ---------- */
// everything starts with the range theme, then the songs in a new order each visit; an album plays in its own order
const SHUFFLE=(()=>{const r=sndDice(Date.now()|0),L=SONGS.slice(1);for(let i=L.length-1;i>0;i--){const j=r()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return [SONGS[0],...L]})();
const queue=()=>{const L=(SND.set==='all'?SHUFFLE:SONGS.filter(q=>q.album===SND.set)).filter(q=>!SND.bad.has(q.f));return L.length?L:[SONGS[0]]};
const nowSong=()=>{const L=queue();return L[SND.at%L.length]};
const credit=q=>q.f?`${q.t}, by ${BAND.name}`:q.t;
const showSong=()=>{for(const id of ['hnow','sndnow']){const e=$(id),t=`Playing: ${credit(nowSong())}`;if(e&&e.textContent!==t)e.textContent=t}};
const nextSong=()=>{stopTheme();SND.at=(SND.at+1)%queue().length;showSong();sndMix()};
const stopTheme=()=>{const s=SND.theme;if(!s)return;SND.theme=null;s.onended=null;s.stop()};
// the one player the songs go through. It streams, so a song is only fetched when its turn comes
function songDeck(){
 if(SND.song)return SND.song;
 const el=new Audio();el.preload='auto';ac.createMediaElementSource(el).connect(SND.bus);
 el.onended=()=>nextSong();
 el.onerror=()=>{if(!SND.src)return;console.warn('Sound: could not play',SND.src);SND.bad.add(SND.src);SND.src='';showSong();sndMix()};
 return SND.song=el}
function playMusic(want){
 if(!SND.bus){if(!want)return;SND.bus=ac.createGain();SND.bus.gain.value=0;SND.bus.connect(ac.destination);SND.level=0}
 if(SND.level!==want){const g=SND.bus.gain;g.cancelScheduledValues(ac.currentTime);g.setTargetAtTime(want,ac.currentTime,want>SND.level?.5:.22);SND.level=want}
 SND.idle=want?0:SND.idle+1;
 if(!want){if(SND.idle>12){stopTheme();SND.song?.pause()}return} // faded out long ago: a song waits where it was
 const q=nowSong();
 if(q.f){stopTheme();const el=songDeck();
  if(SND.src!==q.f){SND.src=q.f;el.src=q.f}
  if(el.paused)el.play().catch(()=>{}); // refused until the page has been touched; the next press tries again
  return}
 SND.song?.pause();
 if(SND.theme)return;
 if(!SND.buf.music){renderLoop('music');return}
 const s=ac.createBufferSource(),alone=queue().length===1;s.buffer=SND.buf.music;s.loop=alone;s.connect(SND.bus);
 if(!alone)s.onended=()=>{SND.theme=null;nextSong()};
 s.start();SND.theme=s}
function renderLoop(k){if(SND.busy[k])return;SND.busy[k]=true;LOOPS[k]().then(b=>{SND.buf[k]=b;sndMix()}).catch(e=>console.warn('Sound:',e.message))}
function playCrowd(want){
 let n=SND.node.crowd;
 if(!n){if(!want)return;
  if(!SND.buf.crowd){renderLoop('crowd');return}
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=SND.buf.crowd;s.loop=true;g.gain.value=0;s.connect(g).connect(ac.destination);s.start();n=SND.node.crowd={s,g,want:0,idle:0}}
 if(n.want!==want){n.g.gain.cancelScheduledValues(ac.currentTime);n.g.gain.setTargetAtTime(want,ac.currentTime,want>n.want?.5:.22);n.want=want}
 n.idle=want?0:n.idle+1;if(n.idle>12){n.s.stop();delete SND.node.crowd}}
function sndMix(){
 if(!ac)return;
 const w=sndWant();playMusic(w.music);playCrowd(w.crowd);showSong()}
setInterval(sndMix,200);

// browsers only let sound start once the player has touched the page
for(const k of ['pointerdown','pointerup','keydown'])addEventListener(k,()=>{audio();sndMix()},true);
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){SND.song?.pause();ac.suspend().catch(()=>{})}else ac.resume().catch(()=>{})});
// every button outside the match controls goes off like an air rifle
document.addEventListener('click',e=>{const b=e.target.closest?.('button,summary,a[href],[role=button]');if(!b||b.disabled||b.closest('#hud'))return;audio();playSound('ui')},true);

/* ---------- The switches ---------- */
$('hsnd').onclick=()=>soundDlg(shut);
const SWITCHES=[['all','All sound'],['music','Music in menus'],['match','Music at events'],['crowd','Crowd at events']];
const sndOn=k=>k==='all'?sound:SND[k];
function soundDlg(back){
 openDlg(`<h2 id="dt">Sound</h2>${SWITCHES.map(([k,n])=>`<div class="sndrow" role="group" aria-label="${n}"><p>${n}</p>${[[1,'On'],[0,'Off']].map(([v,word])=>`<button type="button" data-snd="${k}" data-v="${v}" aria-pressed="${+sndOn(k)===v}">${word}</button>`).join('')}</div>`).join('')}
 <div class="sndset" role="group" aria-label="Soundtrack"><p>Soundtrack</p>${ALBUMS.map(([k,n])=>`<button type="button" data-set="${k}" aria-pressed="${SND.set===k}">${n}</button>`).join('')}</div>
 <p class="sndnow" id="sndnow">Playing: ${credit(nowSong())}</p>
 <p class="sndnow"><button type="button" class="alt" id="sndnext">Next song</button> <a href="${BAND.url}" target="_blank" rel="noopener">${BAND.name} on Spotify</a></p>
 ${acts([['no','Done']])}`,'no');
 $('no').dataset.esc=1;on('no',back);
 const L=$('dlg').querySelectorAll('[data-snd]'),A=$('dlg').querySelectorAll('[data-set]');
 L.forEach(b=>b.onclick=()=>{audio();const k=b.dataset.snd,v=b.dataset.v==='1';if(k==='all')setSound(v);else{SND[k]=v;keepSnd()}
  L.forEach(q=>q.setAttribute('aria-pressed',+sndOn(q.dataset.snd)===+q.dataset.v));sndMix()});
 A.forEach(b=>b.onclick=()=>{audio();stopTheme();SND.set=b.dataset.set;SND.at=0;keepSnd();A.forEach(q=>q.setAttribute('aria-pressed',q===b));showSong();sndMix()});
 on('sndnext',nextSong)}
