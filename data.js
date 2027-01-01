// Shared helpers, Cold bore stages and sound
const $=id=>document.getElementById(id), TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* Every career has one world seed. Ask with the same words and it gives the same answer, so a career's opponents,
   clubs, seasons and surprises are settled the day it starts, and reloading rerolls none of them */
const seeded=(...p)=>{let a=2166136261;for(const c of p.join('|'))a=Math.imul(a^c.charCodeAt(0),16777619)>>>0;return rng(a)};
const worldSeed=()=>(typeof C!=='undefined'&&C?.nm?.s)>>>0;
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(TAU*Math.random());

/* ---------- Tuning. Angles are in mils; one click is a tenth of a mil. ---------- */
const CARD=[ // meters, clicks up, clicks of drift per m/s of wind, seconds of flight
 [50,0,.3,.12], [100,0,.4,.13],[200,5,.9,.27],[300,13,1.5,.43],[400,23,2.1,.6],[500,35,2.7,.8],[600,48,3.4,1.02]];
const row=d=>CARD.find(r=>r[0]===d)||[d,0,0,d*.006];
const FULL_FLAG=6; // m/s that lifts a flag straight out
// field target is zeroed at 25 m, so every other range needs dialing: meters, clicks up, drift per m/s, seconds
const FIELD=Object.fromEntries([[25,0,.2,.1],[30,3,.3,.13],[35,7,.4,.16],[40,12,.5,.2],[45,18,.6,.23],[50,25,.7,.27],[55,33,.85,.31],[60,42,1,.35],[65,52,1.15,.39],[70,63,1.3,.44],[75,75,1.45,.49]].map(r=>[r[0],r]));

/* rs: width of one scoring ring in meters. wind: [slowest, fastest, how much it shifts] */
const STAGES=[
 {id:'breathe',name:'Breathe',sub:'100 m, still air',d:100,rs:.025,n:5,sight:0,wind:[0,0,0],pal:'morning',medals:[40,47,51],
  brief:'Your sights dip as you breathe in and rise as you breathe out. Wait for the pause at the end of a breath, hold there, and keep squeezing until the shot breaks.'},
 {id:'dial',name:'Dial it in',sub:'300 m, still air',d:300,rs:.05,n:5,sight:1,wind:[0,0,0],pal:'noon',medals:[38,45,50],teach:1,
  brief:'Bullets drop on the way. Find 300 on the range card, dial that many clicks of elevation, then shoot. Your first shot is a sighter and doesn’t count.'},
 {id:'flags',name:'Read the flags',sub:'300 m, steady wind',d:300,rs:.05,n:5,sight:2,wind:[2,4,.35],pal:'noon',medals:[37,44,49],teach:1,called:1,
  brief:'Wind carries the bullet the way the flags fly. Multiply the wind speed by the card’s figure for 300 meters and dial that many clicks against it. Wind from the left means dial left. You have two sighters.'},
 {id:'steel',name:'Steel',sub:'200 to 600 m, 75 seconds',steel:1,time:75,n:9,sight:0,wind:[.3,1,.2],pal:'evening',medals:[3,5,6],
  brief:'Six plates, nine rounds, 75 seconds. Dial for each distance, or leave the turrets alone and aim high using the marks in the scope: each mark is 10 clicks.'},
 {id:'cold',name:'One shot',sub:'600 m, one shot',d:600,rs:.08,n:1,sight:0,wind:[2,4.3,.8],pal:'glow',medals:[6,8.5,10],
  brief:'One round, 600 meters, no sighters, and nobody calls the wind. A flag straight out means 6 m/s. Halfway up means 3.'},
 {id:'match',name:'The match',sub:'500 m, shifting wind',d:500,rs:.07,n:10,sight:3,wind:[1.2,3.4,1.3],pal:'morning',medals:[70,84,94],
  brief:'Ten shots for score after three sighters. The wind will change on you, so look at the flags before every shot, not just the first.'},
 {id:'open',name:'Open range',sub:'Your distance, no limit',d:300,rs:.05,n:Infinity,sight:0,wind:[0,0,0],pal:'noon',free:1,
  brief:'Pick a distance and a wind and shoot as long as you like. Nothing is scored.'}];
const RS={50:.012,100:.025,200:.04,300:.05,400:.06,500:.07,600:.08};
const WINDS={still:['Still air',[0,0,0]],light:['Light and steady',[1,2,.2]],fresh:['Fresh and steady',[3,5,.4]],shifty:['Shifting',[1,3.5,1.6]]};
const PLATES=[[200,-6.4,-3.1,.27],[300,4.2,-1.9,.36],[400,-2.2,-.2,.46],[500,7.2,1,.55],[600,1.4,2.6,.64],[500,-7.4,1.6,.55]];

const PAL={
 morning:{sky:['#1c74b0','#bfe3e6'],far:['#8dbcda','#76a6cb'],mid:['#5b83ba','#2d4a86'],snow:['#fffdf5','#b4d0ea'],hill:['#4c9068','#2f6a55'],fir:['#22594d','#143b3b'],mead:['#8bbd4b','#5c963c'],bank:'#6f8f3d',back:'#1b4a45'},
 noon:{sky:['#0f66ad','#9ed8ee'],far:['#7fb3da','#659acb'],mid:['#4a78b8','#234384'],snow:['#ffffff','#a8c9ec'],hill:['#57a05a','#2f7550'],fir:['#1f6350','#11423e'],mead:['#9cc94a','#67a53b'],bank:'#7a9a3c',back:'#174f47'},
 evening:{sky:['#b04c1a','#fbe0a0'],far:['#dba583','#c48a80'],mid:['#b0667a','#56396e'],snow:['#fff0d2','#d79fb0'],hill:['#8a8340','#5d5d3b'],fir:['#4a5236','#2e3a30'],mead:['#d3b344','#a48c36'],bank:'#a78f3a',back:'#3b4733'},
 winter:{sky:['#2c6fa8','#d3e9f2'],far:['#a9c6dd','#94b5d2'],mid:['#6c8fbc','#3a5a92'],snow:['#ffffff','#bcd4ea'],hill:['#c9dbe8','#aec6da'],fir:['#1f4a52','#12323f'],mead:['#f4f9fc','#cfe0ec'],bank:'#dbe9f2',back:'#2a4b5e'},
 glow:{sky:['#223468','#ef8a6b'],far:['#a9688f','#8a5788'],mid:['#e2755f','#46387a'],snow:['#ffdcc4','#8a79b8'],hill:['#2c5570','#1f3c5c'],fir:['#17324f','#0e2038'],mead:['#4b7f6d','#2c5458'],bank:'#3f6b60',back:'#132a44'}};

let sound=true;
/* ---------- Sound, all synthesised ---------- */
let ac=null,noise=null,fxOut=null,fxVol=1; // shots and buttons go through fxOut, so they have a level of their own
const audio=()=>{if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
 try{ac=new (window.AudioContext||window.webkitAudioContext)();fxOut=ac.createGain();fxOut.gain.value=fxVol;fxOut.connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}catch{ac=null}};
const hiss=(at,len,f0,f1,vol,type='lowpass')=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type=type;f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1,at+len);g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0005,at+len);s.connect(f).connect(g).connect(fxOut);s.start(at,Math.random());s.stop(at+len)};
const tone=(at,len,f0,f1,vol,type='sine')=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+len);g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0005,at+len);o.connect(g).connect(fxOut);o.start(at);o.stop(at+len)};
let uiAt=-1; // when a button last went off, so its own handler's tick doesn't double it
const playSound=k=>{if(!sound||!ac)return;const t=ac.currentTime+.005;
 if(k==='click'&&t-uiAt<.09)return;
 // a button: a small air rifle. It starts at a fixed point in the noise, so it never touches the game's luck
 if(k==='ui'){uiAt=t;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type='lowpass';f.frequency.setValueAtTime(6200,t);f.frequency.exponentialRampToValueAtTime(700,t+.08);
  g.gain.setValueAtTime(.17,t);g.gain.exponentialRampToValueAtTime(.0005,t+.08);s.connect(f).connect(g).connect(fxOut);s.start(t,.1);s.stop(t+.09);tone(t,.07,230,75,.17);tone(t+.055,.02,2300,1700,.03,'triangle')}
 if(k==='shot'){hiss(t,.35,7000,300,.5);tone(t,.25,150,38,.5);hiss(t+.42,.7,900,200,.1);hiss(t+.85,1,600,150,.05)}
 if(k==='bolt'){hiss(t,.05,2600,1800,.12,'bandpass');hiss(t+.16,.06,1700,1200,.12,'bandpass');hiss(t+.42,.05,2300,1500,.14,'bandpass')}
 if(k==='click')hiss(t,.022,4200,3000,.12,'bandpass');
 if(k==='steel'){tone(t,.9,2140,2110,.14);tone(t,.6,3370,3340,.07);tone(t,.12,820,600,.12)}
 if(k==='air'){hiss(t,.09,5200,900,.22);tone(t,.07,260,90,.25);hiss(t+.11,.03,1900,900,.16,'bandpass')}
 if(k==='far'){hiss(t,.08,2600,600,.05);tone(t,.05,300,120,.05)} // somebody else’s shot, along the line
 if(k==='bb'){hiss(t,.05,3800,1200,.18);tone(t,.04,420,200,.1)}
 if(k==='tin'){tone(t,.22,1150,640,.16,'triangle');tone(t,.12,2300,1500,.07,'triangle');tone(t+.16,.14,820,500,.06,'triangle')}
 if(k==='pop'){hiss(t,.16,6000,500,.45);tone(t,.09,500,90,.3)}
 if(k==='heart'){tone(t,.09,62,44,.22);tone(t+.16,.08,54,40,.14)}
 if(k==='cheer')for(let i=0;i<9;i++)hiss(t+i*.05,.9,900+i*160,700,.035,'bandpass');
 if(k==='beep')tone(t,.35,1250,1250,.12,'square')};

