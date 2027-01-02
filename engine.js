// The shooting engine. One loop runs Cold bore, the back-yard exercises and 10 m air rifle.
/* ---------- Feel. Everything a proficiency or a piece of kit can change is in here ---------- */
const F0={breath:.85,   // how far a breath moves the sights, mils
 window:5.5,cycle:4.4,  // steady seconds on a held breath; seconds per breath
 wobble:.17,held:.045,  // sway while breathing, and while held
 flinch:0,spread:.028,  // disturbance at the break; rifle and pellet spread
 squeeze:[.38,.62],bolt:1.05,
 nerve:0,pulse:.035,wind:1,    // how strongly pressure turns into heartbeat
 drain:0,recover:6,settle:.3}; // arm strength per second up, back per second down, seconds to settle
let W=0,H=0,D=1,scope={x:0,y:0,r:100},scr='title',stage=null,run=null,F=F0,paused=false,pan=null,closeCv=null,now=0,mood='morning';
let best={};try{best=JSON.parse(localStorage.getItem('coldbore.best')||'{}')||{};sound=localStorage.getItem('coldbore.sound')!=='off'}catch{}
const keep=()=>{try{localStorage.setItem('coldbore.best',JSON.stringify(best));localStorage.setItem('coldbore.sound',sound?'on':'off')}catch{}};
const inp={mx:.35,my:-.25,hold:false,fire:false,keys:{}};

const windAt=(t,lag=0)=>{const w=run.wind,u=t-lag;return clamp(w.base+w.vary*(.62*Math.sin(u/6.5+w.a)+.38*Math.sin(u/2.7+w.b)),-FULL_FLAG,FULL_FLAG)};
const spanOf=()=>stage.span||(stage.steel?[11,6.5]:[5,4.2]), fieldOf=()=>stage.field||7, clickOf=()=>stage.click||.1;
const knock=()=>stage.steel||stage.tins, carded=()=>!knock()&&!stage.track;
// a stage can bring its own range card
const rowOf=(st,d)=>st.table?.[d]||row(d);
function rangeCard(st){const tb=$('card').querySelector('tbody');tb.innerHTML=Object.values(st.table||Object.fromEntries(CARD.map(r=>[r[0],r]))).sort((a,b)=>a[0]-b[0]).map(r=>`<tr data-d="${r[0]}"${!st.steel&&r[0]===st.d?' class="on"':''}><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}

/* ---------- Drawing a frame ---------- */
const vc=$('view').getContext('2d');
function draw(){
 const c=vc;c.setTransform(D,0,0,D,0,0);if(!pan)return;
 if(scr!=='play'){if(scr==='make'){c.drawImage(pan,0,0,W,H);drawLine(c,now);return}
  const d=depthAt(),z=1.04;c.save();c.translate(W/2*(1-z)+d.x,H/2*(1-z)+d.y);c.scale(z,z);c.drawImage(pan,0,0,W,H);drawLine(c,now);
  const w=2.6+1.2*Math.sin(now/5)+.5*Math.sin(now/1.9),k=clamp(W/1100,.55,1.1),x=W*(scr==='title'?.92:W<1000?.76:.8),y=H*(W<1000?.27:.1);if(scr==='menu'||W>=1000){pole(c,x,H*.64,y,6*k);pennant(c,x,y+17*k,150*k,34*k,w,calm.matches?0:now)}
  c.restore();if(near&&W>=900)c.drawImage(near,d.x*2.6-W*.04,d.y*2.2-H*.02,W*1.08,H*1.08);return}
 c.drawImage(pan,0,0,W,H);drawLine(c,now);
 c.fillStyle='#14213d26';c.fillRect(0,0,W,H);
 const S=scope,R=S.r,room=S.x-R;
 if(stage.wind&&room>70){const L=Math.min(104,room*.5),y=S.y-R*.55;for(const q of [-1,1]){const x=S.x+q*(R+Math.min(126,room*.56));pole(c,x,S.y+R*.5,y,5);pennant(c,x,y+13,L,L*.24,windAt(run.t,q>0?.5:0),now+q)}}
 const ppm=R/fieldOf()*run.zoom*run.tz,v=run.view,kick=run.kick,ox=S.x+kick*4,oy=S.y+kick*16;
 c.save();c.beginPath();c.arc(S.x,S.y,R,0,TAU);c.clip();c.fillStyle='#0a1020';c.fillRect(S.x-R,S.y-R,R*2,R*2);
 const sx=m=>ox+(m-v.x)*ppm,sy=m=>oy-(m-v.y)*ppm; // m.y up
 if(closeCv)c.drawImage(closeCv,sx(-CB.x),sy(CB.y),CB.x*2*ppm,CB.y*2*ppm);
 if(stage.steel)drawSteel(c,sx,sy,ppm);
 else if(stage.tins)run.plates.forEach((q,i)=>{const t=q.down?run.t-q.down:0,lit=stage.order&&i===run.cur&&!run.over;if(stage.tins==='disc'){if(!i){c.fillStyle='#dfe5e8';c.fillRect(S.x-R,S.y-R,R*2,R*2);c.fillStyle='#fbfaf4';c.fillRect(sx(-8),sy(1.7),16*ppm,3.4*ppm);c.fillStyle='#14213d';c.fillRect(sx(-8),sy(-1.7),16*ppm,.2*ppm)}disc(c,sx(q.x),sy(q.y),ppm*(stage.disc||1),lit,t)}else if(t<1.4)tin(c,sx(q.x),sy(q.y),ppm,i,lit,t)});
 else if(stage.track==='balloon')balloon(c,sx(run.tgt.x),sy(run.tgt.y),ppm);
 else if(stage.track||stage.air){
  c.fillStyle='#26324d';c.fillRect(S.x-R,S.y-R,R*2,R*2);const near=stage.track?1:10/stage.d,b=4.7*ppm*near;c.fillStyle='#3a4a6e';c.fillRect(sx(0)-b,sy(0)-b,b*2,b*2);
  const k=4.1*ppm*near,X=sx(stage.track?run.tgt.x:0),Y=sy(stage.track?run.tgt.y:0);if(stage.track){c.fillStyle='#fdf8e6';c.fillRect(S.x-R,S.y-R,R*2,R*2);c.fillStyle='#14213d';c.beginPath();c.arc(X,Y,1.52*ppm,0,TAU);c.fill();c.fillStyle='#fbfaf4';c.beginPath();c.arc(X,Y,.2*ppm,0,TAU);c.fill()}
  else{const x=stage.mover?sx(run.tgt.x):X;if(stage.mover){c.fillStyle='#14213d';c.fillRect(S.x-R,Y+k*.72,R*2,k*.12)}c.fillStyle='#fdf8e6';c.fillRect(x-k,Y-k,k*2,k*2);card10(c,x,Y,ppm*near/10,run.shots.filter(s=>s.landed),true)}}
 else if(stage.plate)plateTarget(c,sx(0),sy(0),half()*ppm,run.shots.filter(s=>s.landed));
 else drawCards(c,sx,sy,ppm);
 const b=run.bullet;if(b&&!stage.air){const f=clamp((run.t-b.t0)/b.tof,0,1),e=1-(1-f)*(1-f),x=lerp(b.from.x,b.to.x,e),y=lerp(b.from.y,b.to.y,e)+Math.sin(f*Math.PI)*.35;c.fillStyle=stage.venue?'#fff':'#ffffffb0';c.beginPath();c.arc(sx(x),sy(y),lerp(7,stage.venue?2.6:1.6,f),0,TAU);c.fill()}
 const dy=run.low*R*1.25;
 if(stage.sights==='open')openSight(c,S,dy);else if(stage.sights==='peep')peepSight(c,S,dy,ppm*(stage.d>10?10/stage.d:1),stage.ring||0);else reticle(c,S,ppm);
 if(stage.sights!=='open'&&stage.career&&C)kitMarks(c,S,dy,stage.sights==='peep');
 if(run.low>.01){c.fillStyle=`rgba(10,16,32,${.5*run.low})`;c.fillRect(S.x-R,S.y-R,R*2,R*2)}
 // the edge of the eye: it darkens, slides with the kick, and closes in under pressure
 const st=run.stress*(.6+.4*run.beat),g=c.createRadialGradient(S.x-kick*10,S.y-kick*46,R*(.86-kick*.16-st*.24),S.x,S.y,R);g.addColorStop(0,'#0a102000');g.addColorStop(1,'#0a1020');c.fillStyle=g;c.fillRect(S.x-R,S.y-R,R*2,R*2);
 drawImpact(c,sx,sy);
 c.lineCap='round';c.lineWidth=R*.03;c.strokeStyle='#ffffff1f';c.beginPath();c.arc(S.x,S.y,R*.92,Math.PI*1.1,Math.PI*1.36);c.stroke();c.lineCap='butt';
 c.restore();
 drawBezel(c);drawScore(c);
 const arc=(a0,a1,col)=>{c.lineCap='round';for(const [w,k] of [[.044,'#150a05b3'],[.026,col]]){c.lineWidth=R*w;c.strokeStyle=k;c.beginPath();c.arc(S.x,S.y,R*1.034,a0,a1);c.stroke()}c.lineCap='butt'};
 if(run.held){const q=clamp(1-run.heldFor/run.window,0,1);if(q>0)arc(Math.PI-.7*q,Math.PI+.7*q,q>.35?'#fbfaf4':'#ffd45e');else arc(Math.PI-.7,Math.PI+.7,Math.sin(now*14)>0?'#ff4a3d':'#8f1c22')}
 if(run.pull>0)arc(-.7*run.pull,.7*run.pull,run.waiting?'#ffd45e':'#ff4a3d');
 if(timed()&&!run.over){const q=thumping();c.beginPath();c.arc(S.x,S.y+R*1.03,R*(q?.042:.022),0,TAU);c.fillStyle=q?'#cf1f2b':'#fbfaf4';c.fill();if(q){c.lineWidth=R*.012;c.strokeStyle='#fbfaf4';c.stroke()}}
 if(run.focus.t>0){const q=run.focus.t/F.focus.len;c.lineWidth=R*.018;c.strokeStyle='#ffd45e';c.beginPath();c.arc(S.x,S.y,R*1.085,-Math.PI/2,-Math.PI/2+TAU*q);c.stroke()}
 if(stage.track&&run.on>.02)arc(-.9*run.on,.9*run.on,'#ffd45e');
 if(run.tempo.ref&&tempoCard()&&!run.over&&!run.locked)drawTempo(c,S);
}
// your count, low in the sight: the dot runs along, and the bright part is where the last shots broke
function drawTempo(c,S){const T=run.tempo,tol=tempoTol(T.ref),end=T.ref+tol,R=S.r,h=clamp(R*.03,4,8),w=R*.56,lab=52,x=S.x-(w+lab)/2+lab,y=S.y+R*(R<180?.6:.73),at=t=>x+w*clamp(t/end,0,1);
 c.fillStyle='#150a05d9';c.beginPath();c.roundRect(x-lab-10,y-13,w+lab+20,26+h/2,13);c.fill();
 c.font='600 12px Archivo,Arial';c.textAlign='left';c.textBaseline='middle';c.fillStyle='#ffdfc6';c.fillText('Tempo',x-lab,y+1);
 c.fillStyle='#ffffff38';c.fillRect(x,y-h/2,w,h);c.fillStyle=T.n>=2?'#ffd45e':'#c9d3ee';c.fillRect(at(T.ref-tol),y-h/2,at(end)-at(T.ref-tol),h);
 c.beginPath();c.arc(at(T.t),y,h*.95,0,TAU);c.fillStyle=T.t>end?'#ff4a3d':'#fbfaf4';c.fill();c.lineWidth=1.5;c.strokeStyle='#150a05';c.stroke()}
function drawSteel(c,sx,sy,ppm){for(const q of run.plates){const x=sx(q.x),y=sy(q.y),R=q.r*ppm,f=q.down?clamp((run.t-q.down)*5,0,1):0,g=y+R*3.3;
 c.fillStyle='#5a3a26';c.fillRect(x-R*.13,y,R*.26,g-y);c.fillStyle='#fbfaf4';c.fillRect(x-R*.95,g-R*1.2,R*1.9,R*.95);c.fillStyle='#14213d';c.font=`800 ${R*.8}px Archivo,Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(q.d,x,g-R*.69);
 if(f<1){c.save();c.translate(x,y+R);c.scale(1,1-f*.92);c.beginPath();c.arc(0,-R,R,0,TAU);c.fillStyle=f?'#ffd45e':'#fbfaf4';c.fill();c.lineWidth=Math.max(1,R*.1);c.strokeStyle='#14213d';c.stroke();c.beginPath();c.arc(0,-R,R*.4,0,TAU);c.fillStyle='#cf1f2b';c.fill();c.restore()}
 for(const s of q.near){c.fillStyle='#5a3a26cc';c.beginPath();c.arc(sx(s.x),sy(s.y),3.5,0,TAU);c.fill()}}}
function drawCards(c,sx,sy,ppm){const h=half()*ppm,ln=lane(),S=scope,mine=stage?.line?.lane??3; // practice puts you in lane 3
 for(let i=-2;i<3;i++){const x=sx(i*ln),y=sy(0),g=sy(-foot())+h*.12,no=mine+i;if(Math.abs(x-S.x)>S.r+h*1.3||no<1||stage?.final&&no>stage.line?.total)continue;
  c.fillStyle='#8a5530';c.fillRect(x-h*.98,y,h*.13,g-y);c.fillRect(x+h*.85,y,h*.13,g-y);c.fillStyle='#5a3420';c.fillRect(x-h*1.2,y-h*1.2,h*2.4,h*2.4);target(c,x,y,h,i?null:run.shots.filter(s=>s.landed));
  c.fillStyle=i?'#14213d':'#cf1f2b';c.fillRect(x-h*.24,y+h*1.24,h*.48,h*.36);c.fillStyle='#fff';c.font=`800 ${h*.3}px Archivo,Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(no,x,y+h*1.435)}
 for(const q of [-1,1]){const x=sx(q*ln*.5),y=sy(half()*1.2+1.9);pole(c,x,sy(-foot()),y,Math.max(2,ppm*.07));pennant(c,x,y+ppm*.22,ppm*1.7,ppm*.42,windAt(run.t,.9+q*.3),now+q*2)}}
function kitMarks(c,S,dy,peep){ // a coloured rim for your sights, and your barrel under the foresight
 const g=shown(),R=S.r,x=S.x,y=S.y+dy,T=R*(peep?.7:.93);
 if(g.sights){const [a,b]=paint('sights',g.sights);c.strokeStyle=a;c.lineWidth=R*.022;c.beginPath();c.arc(x,y,T+R*.045,0,TAU);c.stroke();
  if(g.sights>=3){c.strokeStyle=b;c.lineWidth=R*.014;for(let i=0;i<4;i++){c.beginPath();c.arc(x,y,T+R*.08,i*Math.PI/2+.5,i*Math.PI/2+1.07);c.stroke()}}}
 if(!peep)return;const top=y+T+R*.07;
 if(g.rifle){const [a]=kitColor(C.look,'rifle')||paint('rifle',g.rifle);c.fillStyle=a;c.fillRect(x-R*.052,top+R*.2,R*.104,R*.05)}
 if(g.barrel){const [a,b]=paint('barrel',g.barrel),w=R*(.07+.02*Math.min(g.barrel,3));c.fillStyle=a;c.fillRect(x-w,top+R*.05,w*2,R*.08);c.fillStyle=b;c.fillRect(x-w,top+R*.1,w*2,R*.03)}}
function reticle(c,S,ppm){ // one mark per mil, half marks between
 c.strokeStyle='#0a1020';c.fillStyle='#0a1020';c.lineWidth=1.3;c.beginPath();
 c.moveTo(S.x-S.r,S.y);c.lineTo(S.x-5,S.y);c.moveTo(S.x+5,S.y);c.lineTo(S.x+S.r,S.y);c.moveTo(S.x,S.y-S.r);c.lineTo(S.x,S.y-5);c.moveTo(S.x,S.y+5);c.lineTo(S.x,S.y+S.r);
 for(let i=.5;i<=9;i+=.5){const p=i*ppm,l=i%1?3:7;if(p>S.r*.9)break;for(const q of [-1,1]){c.moveTo(S.x+q*p,S.y-l);c.lineTo(S.x+q*p,S.y+l);c.moveTo(S.x-l,S.y+q*p);c.lineTo(S.x+l,S.y+q*p)}}c.stroke();
 c.lineWidth=5;c.beginPath();const e=S.r*.92;c.moveTo(S.x-S.r,S.y);c.lineTo(S.x-e,S.y);c.moveTo(S.x+e,S.y);c.lineTo(S.x+S.r,S.y);c.moveTo(S.x,S.y+e);c.lineTo(S.x,S.y+S.r);c.stroke();
 c.beginPath();c.arc(S.x,S.y,1.7,0,TAU);c.fillStyle='#cf1f2b';c.fill();
 c.font='700 13px Archivo,Arial';c.textAlign='left';c.textBaseline='middle';for(const i of [2,4,6,8]){const p=i*ppm;if(p>S.r*.86)break;const t=i*10+'';c.lineWidth=3;c.strokeStyle='#fbfaf4cc';c.strokeText(t,S.x+11,S.y+p);c.fillStyle='#0a1020';c.fillText(t,S.x+11,S.y+p)}}
const TRACE=['#a8dbff','#ffc845','#ff6a5c'];   // breathing, held, held too long
const tc=$('trace').getContext('2d');let tw=0,th=0;
function drawTrace(){
 const c=tc,span=11;c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,tw,th);const y=b=>th-13-b*(th-24),x=t=>tw-46-(run.t-t)/span*(tw-120);
 c.font='600 13px Archivo,Arial';c.textBaseline='middle';c.fillStyle='#ffdfc6';c.textAlign='left';c.fillText('Breath',10,th/2);
 c.strokeStyle='#ffe2c659';c.lineWidth=1;c.setLineDash([3,4]);c.beginPath();c.moveTo(64,y(0));c.lineTo(tw-46,y(0));c.stroke();c.setLineDash([]);
 c.lineJoin='round';let k=-1;const T=run.trace;
 for(let i=0;i<T.length;i++){const q=T[i];if(q.k!==k){if(i)c.stroke();c.beginPath();c.strokeStyle=TRACE[q.k];k=q.k;c.lineWidth=k?4:2.5;if(i)c.moveTo(x(T[i-1].t),y(T[i-1].b))}c.lineTo(x(q.t),y(q.b))}c.stroke();
 if(timed()){c.fillStyle='#ff6a5c';for(const t of run.beats){const u=x(t);if(u<66)continue;c.beginPath();c.moveTo(u-4,th);c.lineTo(u,th-9);c.lineTo(u+4,th);c.fill()}}
 c.textAlign='center';for(const s of run.shots){const u=x(s.t);if(u<70||s.miss)continue;c.fillStyle='#ffd45e';c.fillRect(u-1,4,2,th-8);if(s.landed&&carded()){const txt=s.score.toFixed(s.dp??1);c.font='700 13px Archivo,Arial';const w=Math.max(30,c.measureText(txt).width+8);c.fillStyle='#fbfaf4';c.fillRect(u-w/2,3,w,16);c.fillStyle='#14213d';c.fillText(txt,u,12)}}
 const n=T[T.length-1];if(n){c.beginPath();c.arc(x(n.t),y(n.b),5,0,TAU);c.fillStyle=TRACE[n.k];c.fill()}
 c.textAlign='left';c.font='600 13px Archivo,Arial';c.fillStyle='#ffdfc6';if(n)c.fillText(n.k===2?'Breathe':n.k?'Held':n.b<.06?'Now':n.up?'In':'Out',tw-37,th/2);
}
function drawMini(cv=$('mini'),group,shots=run.shots){
 const s=cv.clientWidth||150,c=cv.getContext('2d');cv.width=cv.height=s*D;c.setTransform(D,0,0,D,0,0);
 if(stage.track)return;
 if(knock()){const L=run.plates.slice().sort((a,b)=>stage.steel?a.d-b.d:0),n=L.length;L.forEach((q,i)=>{const x=s*(i%2?.74:.26),y=s*(.18+.32*(i>>1)),r=s*.13;c.beginPath();c.arc(n%2&&i===n-1?s/2:x,y,r,0,TAU);c.fillStyle=q.down?'#ffd45e':'#fff';c.fill();c.lineWidth=2;c.strokeStyle='#14213d';c.stroke();const X=n%2&&i===n-1?s/2:x;c.fillStyle='#14213d';c.font=`700 ${s*.095}px Archivo,Arial`;c.textAlign='center';c.textBaseline='middle';if(stage.steel)c.fillText(q.d,x,y);if(q.down){c.beginPath();c.moveTo(X-r*1.1,y);c.lineTo(X+r*1.1,y);c.strokeStyle='#cf1f2b';c.lineWidth=3;c.stroke()}});return}
 const L=shots.filter(q=>q.landed);let h;
 if(stage.air){const far=Math.max(0,...L.filter(q=>!q.miss).map(q=>Math.hypot(q.x,q.y)*25)),mm=s/2/clamp(far+4,11,27);h=25*mm;c.fillStyle='#fdf8e6';c.fillRect(0,0,s,s);card10(c,s/2,s/2,mm,L)}
 else if(stage.plate){h=s/2/1.1;plateTarget(c,s/2,s/2,h,L)}
 else{h=s/2/1.13;target(c,s/2,s/2,h,L,true)}
 if(group){c.strokeStyle='#1c74b0';c.lineWidth=3;c.beginPath();c.arc(s/2+group.x*h,s/2-group.y*h,Math.max(8,group.r*h),0,TAU);c.stroke()}
}

/* ---------- Starting a stage ---------- */
const perOf=i=>Array.isArray(stage.per)?stage.per[Math.min(i,stage.per.length-1)]:stage.per||0;
function begin(st,opt={}){
 stage=st;F=opt.F||F0;const sg=Math.random()<.5?-1:1,[a,b,vary]=st.wind||[0,0,0];
 run={t:0,tz:1,tempo:{t:0,ref:0,n:0},shots:[],left:st.n,sight:st.sight||0,e:opt.e||0,w:opt.w||0,zoom:1,aim:{x:0,y:0},view:{x:0,y:0},npa:{x:(Math.random()-.5)*1.2,y:(Math.random()-.5)*.9},
  p:0,b:0,held:false,heldFor:0,window:1,debt:0,wob:F.wobble,pull:0,need:0,armed:true,kick:0,rec:0,bolt:0,bullet:null,trace:[],over:0,clock:st.time||0,go:st.time&&!st.air?3:0,
  pressure:opt.pressure||0,stress:(opt.pressure||0)*F.nerve*.6+(opt.puff||0)*.6,puff:opt.puff||0,jolt:0,ph:0,beat:0,arms:opt.arms??100,cap:opt.arms??100,down:false,low:0,mount:1,off:opt.off||{x:0,y:0},cur:0,per:0,on:0,tgt:{x:0,y:0},
  beats:[],wind:{base:sg*lerp(a,b,Math.random()),vary,a:Math.random()*9,b:Math.random()*9},
  plates:st.steel?PLATES.map(q=>({d:q[0],x:q[1],y:q[2],r:q[3]*1000/q[0]/2+.12,near:[]})):st.tins?st.at.map(q=>({d:st.d,x:q[0],y:q[1],near:[]})):null};
 run.per=perOf(0);
 run.focus={n:F.focus?.n||0,t:0};
 if(st.career&&st.land){const o=abroad(st.land,F);F=o.F;run.wind.base*=o.wind;run.wind.vary*=o.wind}
 if(opt.shots){run.shots=opt.shots;run.left=opt.left;run.sight=opt.sight;run.wind=opt.wind}
 inp.mx=inp.my=0;inp.fire=false;go('play');setHold(false);
 const cold=!st.venue;$('card').hidden=!cold;$('board').hidden=!st.board;$('wind').hidden=!cold;$('meters').hidden=!F.nerve&&!F.drain;$('dials').classList.toggle('nodial',!cold&&!st.air);$('string').hidden=!!st.track;$('string').classList.toggle('free',!!st.free&&!st.lesson);
 $('zoom').hidden=!cold;$('rest').hidden=!F.drain;$('trest').hidden=!F.drain;for(const i of ['rest','trest']){$(i).textContent='Rest arms';$(i).classList.remove('now')}$('touch').classList.toggle('three',!!F.drain);$('tfire').hidden=!!st.track;$('clear').hidden=!st.free||!!st.lesson;
 lessonStart();rangeCard(st);document.body.classList.toggle('line',!!st.line);
 // the range officer's call, before anything else
 drawKeyList();
 say([st.line&&(st.final?`Lane ${st.line.lane}. Load. Start.`:`Lane ${st.line.lane}. Load and start.`),st.board&&C?.life?.matches<3?'Shoot between heartbeats, after you breathe out.':''].filter(Boolean).join(' '),7);setZoom(1);focusBtns();if(st.board)st.board();layout();dials();status();
}
/* Focus: a few seconds of quiet, as often as your Focus skill allows */
const focusBtns=()=>{const on_=!!F.focus&&(!stage.track||!!stage.career);for(const id of ['focusb','tfocus']){const b=$(id);b.hidden=!on_;if(on_){b.textContent=run.focus.t>0?'Focusing':`Focus ${run.focus.n}`;b.disabled=!run.focus.n||run.focus.t>0}}$('touch').classList.toggle('focus',!!on_)};
function focus(){if(!run||paused||run.over||!F.focus||!run.focus.n||run.focus.t>0)return;run.focus.n--;run.focus.t=F.focus.len;playSound('click');focusBtns()}
let callT=0;const say=(s,hold=4)=>{$('call').textContent=s;callT=hold};
/* the next thing to do, for someone who has never shot before: aim, breathe, squeeze */
function coachLine(){
 if(!run||run.over||run.go>0||run.locked||run.bullet||run.bolt>0)return '';
 const touch=isTouch(),st=stage,move=touch?'Drag on the round view':'Move the mouse',off=q=>Math.hypot(run.view.x-q.x,run.view.y-q.y);
 if(st.track)return off(run.tgt)>half()?`${move} to keep your front sight on the balloon`:'That’s it. Stay with it';
 if(run.pull>.05)return 'Keep holding until the shot breaks';
 if(run.held&&run.heldFor>run.window)return 'Too long. Let your breath go and start again';
 const tins=!!st.tins,L=tins?(st.order?[run.plates[run.cur]]:run.plates.filter(q=>!q.down)):[run.tgt];
 if(!L.some(q=>q&&off(q)<(tins?.8:half()*.5)))return `1. ${move} to put your front sight on ${tins?'the '+(st.order?'lit can':'next can'):'the red middle'}`;
 if(!tins&&!run.held)return run.b>.2?'2. Wait until you’ve breathed out':`2. ${touch?'Tap Hold breath':`Press ${withKeys('breath')}`}`;
 return `${tins?2:3}. ${touch?'Press and hold Squeeze':`Hold ${withKeys('fire')}`}`}
const dials=()=>{const a=stage.air;$('ev').textContent=run.e?Math.abs(run.e)+(run.e>0?' up':' down'):'0';$('wv').textContent=run.w?Math.abs(run.w)+(run.w<0?' left':' right'):'0'};
const total=()=>run.shots.reduce((a,s)=>a+(s.sighter||!s.landed?0:s.score),0);
/* ---------- How a shot is scored ---------- */
// Scoring gets finer as a career goes on: whole rings, then one, two and three places. Dead in the middle counts 11
const SCALES=[['Base','whole rings'],['Integer','tenths'],['Decimal','hundredths'],['Deep','thousandths']];
const PERFECT=.045,DEEPAT=5; // how near dead center an 11 takes, in rings, and the world titles that open deep scoring
const scaleOf=q=>(q.champ|0)>=DEEPAT?3:[0,0,1,1,2,2][stageOf(q)];
// places after the point. Multiplayer is deep for everyone. The mountain is a game of its own, and keeps tenths
const scoreDp=()=>typeof C==='undefined'||!C?1:C.versus||M?.vs?3:scaleOf(C);
const shotDp=()=>STAGES.includes(stage)?1:scoreDp();
// a card takes as many places as it counts, and never rounds up
const onCard=(v,dp)=>Math.floor(v*10**dp+1e-6)/10**dp;
// ring is how far out the shot landed: 0 is dead center and 10 is the edge of the card. Inside the last tenth of a ring
// the scores are stretched over what's left, so every one up to 10.999 can be shot and 11 is its own pinpoint
const ringValue=(ring,dp)=>ring>10?0:ring<PERFECT?11:onCard(ring<.1?10.9+(.1-ring)/(.1-PERFECT)*.099:11-ring,dp);
// what really happened, whatever the card shows: rhythm, nerves, drills and countbacks go by this
const exactOf=s=>s.exact??s.score;
const exactTotal=()=>run.shots.reduce((a,s)=>a+(s.sighter||!s.landed?0:exactOf(s)),0);
const r3=v=>Math.round(v*1000)/1000;
// the inner ten: the pellet has taken the whole centre dot. In whole rings it splits level cards, written 97-5
const INNER=10.2;
const insOf=L=>L.filter(v=>v>=INNER).length;
const myIns=()=>insOf(run.shots.filter(s=>!s.sighter&&s.landed).map(exactOf));
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`, mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function statline(){const s=stage,n=run.left,t=Math.ceil(run.clock);
 $('istat').textContent=(s.lesson?(s.per?`${Math.max(0,Math.ceil(run.per))} s`:`${run.shots.length} fired`):s.free?`${run.shots.length} fired`:s.track?`${t} s left`:s.air&&s.time?`${run.sight?plural(run.sight,'sighter')+', ':''}${n} to score, ${mmss(run.clock)}`:s.per?`${plural(n,s.tins==='tin'?'can':'shot')} left, ${Math.max(0,Math.ceil(run.per))} s`:knock()?`${plural(n,s.unit||(s.tins==='tin'?'BB':s.tins?'pellet':'round'))}, ${t} s`:run.sight?`${plural(run.sight,'sighter')}, ${n} to score`:`${plural(n,'shot')} left`)+(s.phase?'. '+s.phase(run):'')}
/* the keys, listed in the corner of a match on a wide screen, until hidden */
let keyList=true;try{keyList=localStorage.getItem('chasingdots.keylist')!=='0'}catch{}
const setKeyList=on=>{keyList=on;try{localStorage.setItem('chasingdots.keylist',on?'1':'0')}catch{}drawKeyList()};
function drawKeyList(){const el=$('keylist'),show=keyList&&!isTouch()&&!!stage&&timed()&&!stage.lesson;el.hidden=!show;if(!show){el.innerHTML='';return}
 const k=id=>binds[id].slice(0,2).map(keyName).join(' or ');
 el.innerHTML=`<dl>${[['Squeeze',!stage.track&&k('fire')],['Hold breath',k('breath')],['Sights',!$('dials').classList.contains('nodial')&&(['eup','edown','wleft','wright'].every(id=>binds[id][0]===BINDS.find(b=>b[0]===id)[2][0])?'Arrow keys':['eup','edown','wleft','wright'].map(id=>binds[id][0]&&keyName(binds[id][0])).filter(Boolean).join(', '))],['Rest arms',F.drain&&k('rest')],['Focus',F.focus&&k('focus')],['Pause','Esc']].filter(q=>q[1]).map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><button type="button" class="alt" id="keyhide">Hide keys</button>`;
 $('keyhide').onclick=()=>{setKeyList(false);$('keyhide')?.blur()}}
function status(){
 const s=stage;$('iname').innerHTML=esc(s.name)+(s.steel||s.venue?'':`<i>, ${s.d} m</i>`);statline();
 const L=run.shots.filter(q=>q.landed);$('tally').textContent=knock()?`${run.plates.filter(q=>q.down).length} of ${run.plates.length} down`:s.free?(L.length?`Last ${L[L.length-1].score.toFixed(L[L.length-1].dp??1)}`:'No shots yet'):L.some(q=>!q.sighter)?`${total().toFixed(shotDp())} points`:L.length?'Sighting in':'No shots yet';
 drawMini();shotStrip();
}
const turn=(k,n)=>{if(!run||paused||stage.venue&&!stage.air)return;if(k==='e')run.e=clamp(run.e+n,-60,80);else run.w=clamp(run.w+n,-60,60);playSound('click');dials()};
const where=(x,y)=>{const v=y>.04?'high':y<-.04?'low':'',h=x>.04?'right':x<-.04?'left':'';const a=Math.abs(x),b=Math.abs(y);return a>b*2.4?h:b>a*2.4?v:[v,h].filter(Boolean).join(' ')};
const setRest=v=>{if(!run||!F.drain)return;run.down=v;if(!v)run.mount=1;else{setHold(false);run.pull=0}for(const i of ['rest','trest'])$(i).textContent=v?'Raise rifle':'Rest arms'};
// tired arms catch new shooters out: when it matters, say what to do and light the button that does it
const WEARY=45,restHint=()=>`Your arms are tiring. ${isTouch()?'Tap Rest arms':`Press Rest arms${binds.rest[0]?` (${keyName(binds.rest[0])})`:''}`} to lower the rifle`;

/* ---------- Timing: the two things no amount of training does for you ---------- */
// heartbeat and breath count in matches and grown-up drills. The back yard and the mountain mini game stay as they were
const timed=()=>!!(stage.career||stage.pulsed||stage.venue&&stage.venue!=='garden'); // pulsed: a lesson asking for it
// lower down the ladder the heartbeat answers to your heart rate: calm and it barely touches you, racing and it kicks
const lowRung=()=>typeof C==='undefined'||!C||C.kid!=null||!!C.jr||stageOf()<=2;
const CALM_BPM=76,beatLoad=()=>lowRung()?clamp((run.bpm-66)/32,0,1):null; // null: the full beat, as it is higher up
const thumping=()=>{const l=beatLoad(),w=l==null?1:.7+.5*l;return run.ph<.11*w||run.ph>1-.03*w}; // the part of each beat that bumps the shot
const lineEdge=()=>typeof C!=='undefined'&&C&&C.kid==null?edge():1;
const STANDING={breath:1,pulse:1,drain:1};
// 2.0 asks a little more of your technique than 1.x did. The back yard, the mountain and the junior years are left alone
const pastJunior=()=>timed()&&!(typeof C!=="undefined"&&C&&(C.jr||C.kid!=null)),grit=g=>!pastJunior()?1:typeof C!=="undefined"&&C&&stageOf()<2?1+(g-1)/2:g;   // half as much for the first two stages
// what a badly timed shot adds, in mils, and what a clean one takes away
function timing(){const h=half(),k=lineEdge(),low=stage.stance?.(run)||STANDING,s={onBeat:false,clean:false,up:0,side:0,loose:0,calm:1,why:''};
 if(!timed())return s;
 const over=run.held?Math.max(0,run.heldFor-run.window):0;
 const steady=run.held&&!over&&run.b<=.2,kb=1+(k-1)*.5,miss=grit(1.2); // the beat bites half as much harder with difficulty as breathing does
 if(thumping()){const l=beatLoad(),m=l==null?1:.35+.85*l;s.onBeat=true;s.up=h*(.045+.035*run.stress)*kb*m;s.side=(Math.random()<.5?-1:1)*h*.022*kb*m;s.why=l>.65?'on a racing heart':'on a heartbeat'}
 if(!run.held){s.loose=h*.09*k*miss;s.why=s.why||'while breathing'}
 else if(over>0){s.loose=h*.07*Math.min(2,.5+over)*k*miss;s.why=s.why||'held too long'}
 else if(run.b>.2){s.loose=h*.11*run.b*k*miss;s.why=s.why||'off the breathing pause'}
 // lower positions shrug off more of both
 s.up*=low.pulse;s.side*=low.pulse;s.loose*=low.breath;
 if(!s.why){s.clean=true;s.calm=.55;s.why='clean break'}
 else if(s.onBeat&&steady)s.calm=.8; // good breathing still counts for something
 return s}

/* ---------- Tempo: the same count from ready to the break, shot after shot ---------- */
// three on one count and you're in rhythm. A sure shooter's eye closes in and near misses creep to the middle;
// a doubting one can keep the count and still shoot no better
const TEMPO_MIN=2,TEMPO_MAX=45,tempoTol=r=>Math.max(1.5,r*.2);
const inRhythm=()=>run.tempo.n>=2&&run.tempo.t<=run.tempo.ref+tempoTol(run.tempo.ref);   // the count is still running
const onCount=()=>inRhythm()&&run.tempo.t>=run.tempo.ref-tempoTol(run.tempo.ref);
const sureness=()=>typeof C!=='undefined'&&C&&C.kid==null?confFelt():50,SURE=55,DOUBT=45;
const tempoCard=()=>timed()&&carded()&&!stage.mover&&!stage.lesson;
function keepTempo(){const T=run.tempo,t=T.t,was=onCount();T.t=0;
 if(t<TEMPO_MIN||t>TEMPO_MAX){T.n=0;T.ref=0}
 else if(T.ref&&Math.abs(t-T.ref)<=tempoTol(T.ref)){T.n++;T.ref=lerp(T.ref,t,.35)}
 else{T.n=0;T.ref=t}
 return was}
// what rhythm does to the shot: up to half a ring toward the middle when sure, a touch of scatter when not
function tempoTouch(to){const h=half(),c=sureness();
 if(c>=SURE){const k=clamp((c-SURE)/30,0,1),dx=to.x-run.tgt.x,dy=to.y-run.tgt.y,d=Math.hypot(dx,dy),m=Math.min(d*(.15+.15*k),h*(.02+.025*k));if(d){to.x-=dx/d*m;to.y-=dy/d*m}return 'sharp'}
 if(c<DOUBT){to.x+=gauss()*h*.02;to.y+=gauss()*h*.02;return 'flat'}
 return 'held'}

/* ---------- The shot ---------- */
function fire(){
 const ck=clickOf(),miss=(q,d)=>{const r=row(d);return Math.hypot(run.view.x+(run.w+run.off.x)*ck-q.x,run.view.y+(run.e+run.off.y-r[1])*ck-q.y)};
 const near=knock()?run.plates.filter(q=>!q.down).sort((a,b)=>miss(a,a.d)-miss(b,b.d))[0]||run.plates[0]:null;
 const d=near?near.d:stage.d,r=rowOf(stage,d),w=stage.wind?windAt(run.t):0,fl=F.flinch*(1+run.stress*.8);
 const dx=run.w+run.off.x+w*r[2]*(F.wind??1)*(1-(stage.autosight?.lead||0)),dy=run.e+run.off.y-r[1]; // sight error, in clicks
 const fk=stage.release?.5:1,T=timing(),form=timed()&&!run.sight?formRoll():'',zone=form==='zone'?.35:1,jit=stage.stance?.(run).jit||0,sp=Math.hypot(F.spread*T.calm*zone,jit*zone),to={x:run.view.x+dx*ck+gauss()*sp+gauss()*fl*fk*T.calm*zone+T.side*zone+gauss()*T.loose*zone,y:run.view.y+dy*ck+gauss()*sp+gauss()*fl*fk*T.calm*zone+T.up*zone+gauss()*T.loose*zone};
 if(form==='whiff'){const a=Math.random()*TAU,r=half()*(.16+.18*Math.random());to.x+=Math.cos(a)*r;to.y+=Math.sin(a)*r}
 const beat=timed()&&keepTempo(),tempo=beat&&tempoCard()&&form!=='whiff'?tempoTouch(to):'';
 const s={form,tempo,bpm:run.bpm,onBeat:T.onBeat,clean:T.clean,timing:timed()?T.why:'',t:run.t,to,near,wind:w,dx,dy,held:run.held,over:run.held?run.heldFor-run.window:0,b:run.b,e:run.e,w:run.w,stress:run.stress,sighter:run.sight>0,x:0,y:0,score:0,landed:false};
 run.shots.push(s);if(run.sight)run.sight--;else run.left--;
 run.bullet={t0:run.t,tof:r[3],from:{x:run.view.x,y:run.view.y},to,s};
 const k=stage.venue?(stage.air||stage.tins==='disc'?.22:.14):1;run.kick=k;run.rec=(calm.matches?.5:2.6)*k;run.bolt=F.bolt;run.pull=0;run.armed=false;run.npa.x=clamp(run.npa.x+(Math.random()-.5)*.7*(F.npa??1),-.8,.8);run.npa.y=clamp(run.npa.y+(Math.random()-.5)*.5*(F.npa??1),-.6,.6);
 run.cap=Math.max(35,run.cap-F.drain*.45*(stage.tire??1)*(stage.stance?.(run).drain??1));run.mount=Math.max(run.mount,.6);
 if(stage.venue)playSound(stage.air||stage.tins==='disc'?'air':'bb');else{playSound('shot');setTimeout(()=>playSound('bolt'),420)}
 setHold(false);say('');status();
}
function land(s){
 s.landed=true;
 if(stage.steel){const q=run.plates.find(q=>!q.down&&Math.hypot(s.to.x-q.x,s.to.y-q.y)<=q.r);
  if(q){q.down=run.t;s.score=1;setTimeout(()=>playSound('steel'),q.d*.9);say(`Hit, ${q.d} m`,2)}
  else{const n=s.near;n.near.push(s.to);say(`Missed the ${n.d} ${where((s.to.x-n.x)/3,(s.to.y-n.y)/3)}`,2.6)}}
 else if(stage.tins){const di=stage.tins==='disc',hit=(q,i)=>!q.down&&(!stage.order||i===run.cur)&&(di?Math.hypot(s.to.x-q.x,s.to.y-q.y)<.72*(stage.disc||1):Math.abs(s.to.x-q.x)<.64&&Math.abs(s.to.y-q.y)<.87),i=run.plates.findIndex(hit);
  if(i>=0){run.plates[i].down=run.t;s.score=1;playSound(di?'click':'tin');say(stage.order?`Got it with ${Math.max(0,run.per).toFixed(1)} s to spare`:'Hit',1.4);s.spare=run.per}
  else{const n=stage.order?run.plates[run.cur]:s.near;say('Missed '+(n?where((s.to.x-n.x)/3,(s.to.y-n.y)/3):'')+(s.onBeat?', on a heartbeat':''),1.6);run.jolt+=.1}
  if(stage.order)nextTin()}
 else{const h=half();s.x=(s.to.x-run.tgt.x)/h;s.y=(s.to.y-run.tgt.y)/h;const ring=Math.hypot(s.x,s.y)*10,lane3=stage.venue?0:Math.round(s.to.x/lane()),other=!s.sighter&&Math.abs(lane3)>0&&Math.abs(s.to.x-lane3*lane())<h&&Math.abs(s.to.y)<h;
  s.dp=shotDp();s.exact=ringValue(ring,3);s.score=ringValue(ring,s.dp);
  let m=other?'That hit someone else’s target':s.score===11?`${s.sighter?'Sighter: ':''}${s.score.toFixed(s.dp)}. Dead center, a perfect shot`:s.score?`${s.sighter?'Sighter: ':''}${s.score.toFixed(s.dp)}${s.exact>=10.5?'':', '+where(s.x,s.y)}`:`${s.sighter?'Sighter: ':''}off the card, ${where(s.x/3,s.y/3)}`;
  if(stage.autosight&&(Math.abs(s.dx)>=1||Math.abs(s.dy)>=1)){const k=stage.autosight.fix??1;run.w=clamp(run.w-Math.round(s.dx*k),-60,60);run.e=clamp(run.e-Math.round(s.dy*k),-60,80);dials();m+='. Sights corrected'}
  else if(stage.advice||s.sighter&&stage.sightHelp){ // the sighting device: level 1 gives the direction, level 2 the clicks. Early on your sighters get the direction anyway
   const exact=stage.advice>1,tip=(v,a,b)=>Math.abs(v)>=(exact?1:2)?(exact?Math.round(Math.abs(v))+' ':'')+(v<0?a:b):'',t=[tip(s.dy,'up','down'),tip(s.dx,'right','left')].filter(Boolean).join(' and ');
   if(t)m+=`. Your sights are off: dial ${t}`}
  else if(stage.teach&&!stage.air&&s.exact<9){if(Math.abs(s.dy)>=3)m+=`. You need ${Math.abs(s.dy)} ${s.dy<0?'more':'fewer'} clicks up`;else if(stage.called&&Math.abs(s.dx)>=2)m+=`. The wind moved it ${Math.abs(Math.round(s.dx))} clicks, so dial ${s.dx>0?'left':'right'}`;else if(!s.held)m+='. Hold your breath before you squeeze'}
  if(s.timing)m+=`. ${s.timing[0].toUpperCase()+s.timing.slice(1)}`;
  const moved=!s.sighter&&stage.changeover?.(run);if(moved)m+=`. ${moved}`;
  if(s.form)m+=s.form==='zone'?'. Everything lined up':'. That one got away from you';
  if(s.tempo)m+={sharp:'. In rhythm',held:'. On your count',flat:'. On your count, but the doubt stays'}[s.tempo];
  else if(run.tempo.n===2&&!run.tempo.told&&tempoCard()){run.tempo.told=true;m+='. That’s a rhythm: take the next one on the same count'}
  if(stage.venue&&!s.sighter)run.jolt=clamp(run.jolt+(s.exact<8.5?.16:s.exact<9.5?.05:-.06)*(s.exact<9.5?F.jolt??1:1),-.1,.45);
  if(stage.venue&&!s.sighter){run.streak=s.exact>=10?(run.streak||0)+1:0;
   if(run.streak&&run.streak%3===0){const back=F.focus&&run.focus.n<F.focus.n;if(back){run.focus.n++;focusBtns()}run.jolt=Math.max(-.1,run.jolt-.15);m+=`. ${run.streak} tens running: you settle${back?', and a Focus comes back':''}`;playSound('cheer')}}
  if(!s.sighter&&(s.score===11||stage.air&&s.exact>=10.5&&run.pressure>.4)&&!(run.streak&&run.streak%3===0))playSound('cheer');
  impact(s);if(stage.table&&run.left>0&&!run.sight){const L=Object.keys(stage.table).map(Number).filter(q=>q!==stage.d),was=rowOf(stage,stage.d)[1];stage.d=stage.nextD?stage.nextD(run.shots.filter(q=>!q.sighter).length):L[Math.floor(Math.random()*L.length)];rangeCard(stage);m+=`. Next target ${stage.d}\u00a0m`;
   if(stage.autosight){run.e=clamp(run.e+rowOf(stage,stage.d)[1]-was,-60,80);dials();m+=', sights set'}} // the rig keeps its zero and moves to the new range
  if(W<560&&s.score&&s.score<11)m=m.replace(/^(Sighter: )?\d+(\.\d+)?\. /,'$1'); // a phone already shows the score over the sight
  say(m,6);if(stage.onLand)stage.onLand(s);run.per=perOf(run.shots.length)}
 status();
 if(!stage.order&&!run.locked&&(knock()&&run.plates.every(q=>q.down)||!run.left)&&!run.over)run.over=1.5;
}
function nextTin(){run.cur++;run.left=stage.n-run.cur;run.per=perOf(run.cur);if(!run.left)run.over=1.4;status()}
function tooSlow(){say('Too slow',1.6);run.jolt+=.12;run.pull=0;run.tempo.n=0;run.tempo.t=0;if(stage.order){nextTin();return}
 const s={t:run.t,landed:true,miss:true,score:0,x:9,y:9,dx:0,dy:0,held:false,over:0,b:0,sighter:false,stress:run.stress};run.shots.push(s);run.left--;if(stage.onLand)stage.onLand(s);run.per=perOf(run.shots.length);status();if(!run.left&&!run.locked)run.over=1.4}

/* would this shot land near the middle? release assist waits until it would */
function onTarget(){const r=rowOf(stage,stage.d),ck=clickOf(),w=stage.wind?windAt(run.t):0,x=run.view.x+(run.w+run.off.x+w*r[2]*(F.wind??1)*(1-(stage.autosight?.lead||0)))*ck,y=run.view.y+(run.e+run.off.y-r[1])*ck;return Math.hypot(x-run.tgt.x,y-run.tgt.y)<half()*stage.release}
/* ---------- One tick ---------- */
function step(dt){
 run.t+=dt;const st=stage;
 if(run.go>0){const a=Math.ceil(run.go);run.go-=dt;if(run.go<=0){playSound('beep');say('Go',1)}else if(Math.ceil(run.go)!==a||!$('call').textContent)say(`Stand by, ${Math.ceil(run.go)}`,2)}
 else if(st.time&&!run.over){const a=Math.ceil(run.clock);run.clock=Math.max(0,run.clock-dt);if(Math.ceil(run.clock)!==a)statline();if(!run.clock){say('Time',2);run.over=1.2}}
 if(st.tick&&(run.tk=(run.tk??.25)+dt)>=.25){run.tk=0;st.tick()}
 if(st.per&&!run.sight&&run.go<=0&&!run.over&&!run.locked&&!run.bullet&&run.bolt<=0){const a=Math.ceil(run.per);run.per-=dt;if(Math.ceil(run.per)!==a){statline();if(run.per<4&&run.per>0)playSound('click')}if(run.per<=0)tooSlow()}
 // the count runs while you're ready to shoot. Resting the rifle starts it again, so a breather never breaks your rhythm
 if(run.down)run.tempo.t=0;else if(run.go<=0&&!run.over&&!run.locked&&!run.bullet&&run.bolt<=0)run.tempo.t+=dt;
 run.tz=lerp(run.tz,tempoCard()&&!run.over&&inRhythm()&&sureness()>=SURE?1.16:1,1-Math.exp(-dt*3));
 // nerves: pressure climbs over the last shots, bad shots add to it, resting takes it off
 const last=st.n<99&&run.left<=3&&!run.sight?(4-run.left)*.07:0,closer=F.closer&&(st.final||last)?F.closer:1,goal=clamp((run.pressure*(run.sight?.5:1+last)+(run.pressure?run.jolt:0))*F.nerve*closer+run.puff,0,1.1)*(run.down?.7:1)*(run.focus.t>0?.55:1);
 if(run.focus.t>0&&(run.focus.t-=dt)<=0){run.focus.t=0;focusBtns()}
 if(st.autofocus&&run.held&&run.stress>.4&&run.focus.n&&!run.focus.t&&!run.over)focus();
 run.puff*=Math.exp(-dt/(run.down?5:10));
 run.stress=lerp(run.stress,goal,1-Math.exp(-dt/(run.focus.t>0?1:run.down?F.calm||2.5:4)));run.jolt*=Math.exp(-dt*.05);run.bpm=62+72*run.stress;
 const ph=run.ph;run.ph=(ph+run.bpm/60*dt)%1;if(run.ph<ph){if(run.stress>.3||timed()&&run.held)playSound('heart');run.beats.push(run.t);while(run.beats[0]<run.t-11.5)run.beats.shift()}run.beat=Math.exp(-run.ph*9);
 // arms: a rifle held up gets heavier
 const up=!run.down&&run.bolt<.4,low=st.stance?.(run)||STANDING;if(F.drain&&!run.over){if(up)run.arms=Math.max(0,run.arms-F.drain*low.drain*dt);else run.arms=Math.min(run.cap,run.arms+F.recover*dt)}
 const weary=!!F.drain&&!run.down&&!run.over&&run.arms<WEARY;for(const i of ['rest','trest'])$(i).classList.toggle('now',weary);
 if(weary&&!run.armTold){run.armTold=true;say(restHint(),7)}else if(run.arms>70)run.armTold=false;
 run.low=lerp(run.low,run.down?1:0,1-Math.exp(-dt*9));run.mount*=Math.exp(-dt/F.settle);
 // breathing: in, out, then a natural pause
 const want=inp.hold&&!run.over&&!run.down;
 if(want&&!run.held){run.held=true;run.heldFor=0;run.window=Math.max(1.1,F.window*(1-.6*run.b)*(1-.5*run.debt)*(1-.3*run.stress)*(1-.5*run.puff))}
 if(!want&&run.held){run.held=false;run.debt=F.nodebt?0:clamp(run.debt+Math.max(0,run.heldFor-run.window*.6)*.16,0,1);if(run.b<.08)run.p=0}
 if(run.held){run.heldFor+=dt;const o=run.heldFor-run.window;run.wob=lerp(run.wob,o>0?Math.min(.75,F.held+o*.17):F.held,1-Math.exp(-dt*6));if(o>4.5){setHold(false);say('Out of breath. Let it settle and try again',2.5)}}
 else{run.debt=Math.max(0,run.debt-dt*.12);run.p=(run.p+dt/(F.cycle*(1-.45*run.debt)*(1-.35*run.stress)*(1-.45*run.puff)))%1;const p=run.p;run.b=p<.34?.5-.5*Math.cos(p/.34*Math.PI):p<.7?.5+.5*Math.cos((p-.34)/.36*Math.PI):0;run.wob=lerp(run.wob,F.wobble*(1+run.debt*.7),1-Math.exp(-dt*3))}
 // aim eases to the pointer: a rifle has weight
 const K=inp.keys,sp=spanOf(),nud=dt*1.6;inp.mx+=((K.right?1:0)-(K.left?1:0))*nud/sp[0];inp.my+=((K.down?1:0)-(K.up?1:0))*nud/sp[1];
 const e=1-Math.exp(-dt*11);run.aim.x=lerp(run.aim.x,clamp(inp.mx,-1.3,1.3)*sp[0]+run.npa.x,e);run.aim.y=lerp(run.aim.y,-clamp(inp.my,-1.3,1.3)*sp[1]+run.npa.y,e);
 run.rec*=Math.exp(-dt*6.5);run.kick*=Math.exp(-dt*8);if(run.kick<.004)run.kick=0;
 const t=run.t,tired=1-run.arms/100,o=(1+run.puff*.8)*run.wob*(run.focus.t>0?F.focus.sway:1)*(1+.9*run.stress)*(1+(F.drain?1.1*tired*tired:0))*(1+1.5*run.mount)*(st.sway?st.sway(run):1)*grit(1.1);
 run.view.x=run.aim.x+o*(.6*Math.sin(t*1.31+1)+.45*Math.sin(t*2.17)+.22*Math.sin(t*4.7+2));
 run.view.y=run.aim.y+o*(.55*Math.sin(t*1.63)+.4*Math.sin(t*2.71+4)+.22*Math.sin(t*5.3))-run.b*F.breath*low.breath*(1+run.debt*.4+run.puff*1.2)+F.pulse*low.pulse*.65*(1+4.5*run.stress)
*(run.focus.t>0?.35:1)*run.beat+run.rec;
 if(st.track&&!run.over){const g=st.drift;run.tgt.x=g*(.95*Math.sin(t*.61)+.5*Math.sin(t*1.13+1));run.tgt.y=g*(.5*Math.sin(t*.83+2)+.35*Math.sin(t*1.47));if(run.go<=0){const q=Math.hypot(run.view.x-run.tgt.x,run.view.y-run.tgt.y);run.on+=clamp(1.25*(1-q/st.reach),0,1)*dt/st.time}}
 // a running target: across and back, easing into each turn
 if(st.mover&&!run.over){const {a,v}=st.mover;run.tgt.x=a*Math.asin(.97*Math.sin(t*v*1.45/a))/Math.asin(.97)}
 // trigger: a steady squeeze that breaks when it breaks
 run.bolt=Math.max(0,run.bolt-dt);
 run.waiting=false;
 if(inp.fire&&run.armed&&!run.locked&&!run.bolt&&!run.over&&!run.down&&!st.track&&run.go<=0&&run.left>0){if(!run.pull)run.need=lerp(F.squeeze[0],F.squeeze[1],.25+.5*Math.random());run.pull+=dt/run.need;if(run.pull>=1){if(st.release&&(!onTarget()||thumping())){run.pull=1;run.waiting=true}else fire()}}
 else if(!inp.fire){if(run.pull>.05&&run.shots.length<2)say('Keep squeezing until the shot breaks',2.5);run.pull=0;run.armed=true}
 if(run.bullet&&run.t-run.bullet.t0>=run.bullet.tof){const s=run.bullet.s;run.bullet=null;land(s)}
 run.trace.push({t:run.t,b:run.b,k:run.held?(run.heldFor>run.window?2:1):0,up:run.p<.34});while(run.trace[0].t<run.t-11.5)run.trace.shift();
 if(callT>0&&(callT-=dt)<=0)$('call').textContent='';
 if(st.coach&&(callT<3.5||!$('call').textContent)){const c=coachLine();if($('call').textContent!==c)$('call').textContent=c;callT=0}
 if(st.wind){const w=windAt(run.t),read=st.career&&!st.called&&!st.free?Math.min(F.read||0,st.hard?1:2):0;$('wind').textContent=read===1&&st.wind[1]?`About ${Math.round(Math.abs(w))} m/s from the ${w>0?'left':'right'}`:st.called||st.free||read===2?(Math.abs(w)<.25?'No wind':`Wind ${Math.abs(w).toFixed(1)} m/s from the ${w>0?'left':'right'}`):st.wind[1]?'Read the flags':'No wind'}
 $('mbeat').classList.toggle('on',thumping());const L_=beatLoad();$('mheart').textContent=Math.round(run.bpm)+(L_==null?'':run.bpm<CALM_BPM?' calm':L_<.7?' up':' racing');$('mheartb').style.width=clamp((run.bpm-50),0,100)+'%';$('marms').textContent=Math.round(run.arms);$('marmsb').style.width=run.arms+'%';$('marmsb').className=run.arms<40?'lowbar':'';$('armrow').hidden=!F.drain;
 if(st.lesson)lessonTick(dt);
 if(run&&run.over&&!run.bullet&&(run.over-=dt)<=0)finish();
}

/* ---------- Dialogs ---------- */
const openDlg=(html,focus,wide)=>{delete $('dlg').dataset.page;$('dlg').innerHTML=html.replace(/(\b[A-Z])\.\.(?!\.)/g,'$1.'); // "Mira T.." when a name ends a sentence
 $('dlg').className=wide?'wide':'';const a=$('dlg').querySelector('.acts');if(a&&a.textContent==='Back to the season')a.classList.add('solo');$('veil').hidden=false;$('veil').scrollTop=0;paused=true;inp.fire=false;setHold(false);const f=$(focus);if(f)f.focus({preventScroll:true})};
const shut=()=>{$('veil').hidden=true;paused=false;last=0};
const on=(id,f)=>{const e=$(id);if(e)e.onclick=()=>{audio();f()}};
const isTouch=()=>document.body.classList.contains('touch');
// where the match buttons sit on a touch screen. It belongs to the device, not the career
const CORNERS=[['tl','Top left'],['tr','Top right'],['bl','Bottom left'],['br','Bottom right']];
let corner='br';try{const v=localStorage.getItem('chasingdots.corner');if(CORNERS.some(q=>q[0]===v))corner=v}catch{}
document.body.dataset.corner=corner;
const cornerPick=()=>`<div class="corners" role="group" aria-label="Corner for the match buttons"><p>Match buttons</p>${CORNERS.map(([v,n])=>`<button type="button" data-corner-pick="${v}" aria-pressed="${v===corner}">${n}</button>`).join('')}</div>`;
const setCorner=v=>{corner=v;try{localStorage.setItem('chasingdots.corner',v)}catch{}document.body.dataset.corner=v;if(scr==='play')layout()};
function wireCorners(){const L=$('dlg').querySelectorAll('[data-corner-pick]');L.forEach(b=>b.onclick=()=>{audio();playSound('click');setCorner(b.dataset.cornerPick);L.forEach(x=>x.setAttribute('aria-pressed',x===b))})}
const keysHelp=(o={})=>'<dl>'+[['Aim',isTouch()?'Drag on the round view':'Move the mouse'+(o.zoom?'. The wheel zooms':'')],['Hold breath',isTouch()?'Tap Hold breath, tap again to let go':capFirst(listKeys('breath'))],!o.nofire&&['Squeeze',isTouch()?'Press Squeeze and keep it pressed':`${capFirst(listKeys('fire'))}, held until it fires`],F.focus&&['Focus',isTouch()?'Tap Focus for a few calm seconds':`${capFirst(listKeys('focus'))||'The Focus button'}, for a few calm seconds`],typeof run!=='undefined'&&run&&stage&&timed()&&['Timing','Break the shot between heartbeats, at the bottom of a breath. The dot under the sight turns red on each beat'],o.rest&&['Rest arms',isTouch()?'Tap Rest arms to lower the rifle':binds.rest[0]?`${capFirst(proseKey(binds.rest[0]))} lowers the rifle, and again raises it`:'The Rest arms button lowers the rifle, and again raises it'],o.dial&&[o.dial,isTouch()?'The − + and arrow buttons':dialKeys()]].filter(Boolean).map(q=>`<dt>${q[0]}</dt><dd>${q[1]}</dd>`).join('')+'</dl>';
const acts=L=>`<div class="acts">${L.filter(Boolean).map((q,i)=>`<button class="${i?'alt':'go'}" id="${q[0]}">${q[1]}</button>`).join('')}</div>`;
function pause(){if(scr!=='play'||paused||run.over)return;pauseDlg()}
function pauseDlg(){
 openDlg(`<h2 id="dt">Paused</h2>${keysHelp({zoom:!stage.venue,rest:F.drain,nofire:stage.track,dial:stage.venue?stage.air&&'Sights':'Turrets'})}${cornerPick()}${isTouch()||!timed()?'':`<button type="button" class="word" id="klist" aria-pressed="${keyList}">Key list beside the sights</button>`}${acts([['go','Keep shooting'],!stage.quit&&['again','Restart stage'],!isTouch()&&['ckeys','Change keys'],['csound','Sound'],['back',stage.quit?stage.quitText||'Leave':'Back to stages']])}`,'go');wireCorners();if($('klist'))$('klist').onclick=()=>{audio();setKeyList(!keyList);$('klist').setAttribute('aria-pressed',keyList)};
 on('go',()=>{drawKeyList();shut()});on('again',()=>{begin(stage,stage.opt);shut()});on('ckeys',()=>keysDlg());on('csound',()=>soundDlg(pauseDlg));on('back',()=>stage.quit?stage.quit():menu())}
function keysDlg(back=pauseDlg){openDlg(`<h2 id="dt">Controls</h2>${bindsHTML()}<div class="acts"><button class="go" id="no" data-esc="1">Done</button></div>`,'no');on('no',back);wireBinds(()=>keepScroll(()=>keysDlg(back)))}
const ringScore=(x,y)=>ringValue(Math.hypot(x,y)*10,3);
const groupOf=S=>{const on=S.filter(s=>s.score>0),A=on.length?on:S,g={x:A.reduce((a,s)=>a+s.x,0)/A.length,y:A.reduce((a,s)=>a+s.y,0)/A.length};g.r=A.reduce((a,s)=>Math.max(a,Math.hypot(s.x-g.x,s.y-g.y)),0)+.05;return on.length>1?g:null};
function coach(S,g){ // reads the group the way a coach would: where it sits, then how tight it is
 const air=stage.venue,r=rowOf(stage,stage.d),unit=air?'mm':'cm',per=stage.rs*(air?1e4:1e3),on=S.filter(s=>s.score>0);
 if(S.length===1&&!air){const s=S[0],need=Math.round(-s.wind*r[2]),k=Math.abs(s.e-r[1]),side=n=>n?`${Math.abs(n)} ${n<0?'left':'right'}`:'0';
  return `The wind was ${Math.abs(s.wind).toFixed(1)} m/s from the ${s.wind>0?'left':'right'}, which called for ${side(need)}. You had ${side(s.w)} dialed${k?`, and your elevation was ${plural(k,'click')} ${s.e<r[1]?'low':'high'}`:' and the right elevation'}.${s.held?'':' You were still breathing when the shot broke.'}`}
 if(!on.length||!g)return air?'Nothing to read in that group. Slow down and wait for the sights to settle.':`Nothing reached the card. Check that your elevation matches the range card for ${stage.d} m.`;
 const gx=Math.abs(g.x)>Math.abs(g.y),dist=(Math.hypot(g.x,g.y)*per).toFixed(air?1:0),lost=on.reduce((a,s)=>a+ringScore(s.x-g.x,s.y-g.y)-exactOf(s),0),loose=S.filter(s=>!s.held).length,late=S.filter(s=>s.over>0).length,hot=S.filter(s=>s.stress>.5).length;
 if(lost>S.length*(air?.3:.55)){ // off center: were the sights wrong, or was the aim?
  const off=(gx?g.x:g.y)*half()/clickOf(),sight=on.reduce((a,s)=>a+(gx?s.dx:s.dy),0)/on.length,n=Math.round(Math.abs(sight)),side=where(gx?g.x:0,gx?0:g.y);
  const dp=on[0].dp??1,head=`Your group was good for ${on.reduce((a,s)=>a+onCard(ringScore(s.x-g.x,s.y-g.y),dp),0).toFixed(dp)}, but it sat ${dist} ${unit} ${where(g.x,g.y)||'off center'}. `;
  if(sight*off>0&&Math.abs(sight)>Math.abs(off)*.5&&n)return head+(stage.wind?.[1]&&gx?`That is the wind: your windage averaged ${plural(n,'click')} too far ${side}.`:`That is your ${gx?'windage':'elevation'}: it was ${plural(n,'click')} too ${gx?'far '+side:side}.`);
  return head+`Your sights were right, so ${side?`you were aiming ${side}`:'it was the aim'}. `+(loose?`${loose} of ${S.length} shots broke while you were still breathing, and that moves the sights.`:'Settle on the middle before you start the squeeze.')}
 if(loose)return `Your group is centered. ${loose} of ${S.length} shots broke while you were still breathing, so the points are in the hold.`;
 if(late)return `Your group is centered. ${late} of ${S.length} shots came after your steady time ran out. Let go, breathe, and start again when that happens.`;
 const beat=S.filter(s=>s.onBeat).length;
 if(beat>Math.max(1,S.length*.3))return `Centered, but ${beat} of ${S.length} shots broke on a heartbeat. Start your squeeze just after one, so the shot goes in the quiet before the next.`;
 if(hot>S.length/2)return `Centered, but your heart was racing for ${hot} of ${S.length} shots. Lower the rifle for a few breaths when it climbs.`;
 return 'Centered, and every shot broke inside your steady time. The rest is patience on the squeeze.';
}
function finish(){run.over=0;run.left=0;if(stage.done)stage.done(run);else coldDone()}

/* ---------- Input ---------- */
const cv=$('view');
function setHold(v){inp.hold=v;$('thold').setAttribute('aria-pressed',v);$('thold').textContent=v?'Breathe':'Hold breath'}
const aimAt=e=>{inp.mx=(e.clientX-scope.x)/scope.r;inp.my=(e.clientY-scope.y)/scope.r};
let drag=null,btn=0;
const TURN={eup:['e',1],edown:['e',-1],wleft:['w',-1],wright:['w',1]},keysDown=new Map(); // what's down -> what it went down as
function keyGo(src,a,again){ // src is the key or mouse button, again is the keyboard repeating
 if(TURN[a])return turn(...TURN[a]);
 if(again)return;
 if(a==='sound')return setSound(!sound);
 if(a==='rest')return setRest(!run.down);
 if(a==='focus')return focus();
 keysDown.set(src,a);
 if(a==='fire'){audio();inp.fire=true}else if(a==='breath')setHold(true);else inp.keys[a]=true}
function keyStop(src){const a=keysDown.get(src);if(!a)return;keysDown.delete(src);
 if([...keysDown.values()].includes(a))return; // something else is still holding it
 if(a==='fire')inp.fire=false;else if(a==='breath')setHold(false);else inp.keys[a]=false}
// with one mouse button already down, a second press arrives as a pointermove, so read the button bits
const MOUSEBITS=[[1,'Mouse0'],[2,'Mouse2'],[4,'Mouse1']]; // the bits of e.buttons
const buttons=e=>{if(e.pointerType==='touch')return;const b=e.buttons,on=b&~btn,off=btn&~b;btn=b;
 for(const [bit,k] of MOUSEBITS){const a=on&bit&&e.target===cv&&scr==='play'&&!paused&&actionOf(k);if(a)keyGo(k,a);if(off&bit)keyStop(k)}};
const touchy=()=>{if(!isTouch()){document.body.classList.add('touch');if(scr==='play')layout()}};
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touchy()},true);
cv.addEventListener('pointerdown',e=>{if(scr!=='play'||paused)return;audio();
 if(e.pointerType==='touch'){drag={id:e.pointerId,x:e.clientX,y:e.clientY};return}
 e.preventDefault();document.activeElement?.blur?.();aimAt(e);buttons(e)});
addEventListener('pointermove',e=>{buttons(e);if(scr!=='play'||paused)return;
 if(e.pointerType==='touch'){if(!drag||drag.id!==e.pointerId)return;const s=spanOf(),k=fieldOf()/(run.zoom*run.tz)*.75/scope.r;inp.mx=clamp(inp.mx+(e.clientX-drag.x)*k/s[0],-1.3,1.3);inp.my=clamp(inp.my+(e.clientY-drag.y)*k/s[1],-1.3,1.3);drag.x=e.clientX;drag.y=e.clientY}
 else if(e.target===cv)aimAt(e)});
const up=e=>{if(drag&&drag.id===e.pointerId)drag=null;buttons(e)};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('contextmenu',e=>{if(scr==='play')e.preventDefault()});
cv.addEventListener('wheel',e=>{if(scr!=='play'||paused||stage.venue)return;e.preventDefault();setZoom(run.zoom*Math.exp(-e.deltaY*.0012))},{passive:false});
const setZoom=z=>{run.zoom=clamp(z,.7,2);$('zoom').textContent=Math.round(run.zoom*10)+'×'};
$('zoom').onclick=()=>setZoom(run.zoom<.95?1:run.zoom<1.45?1.5:run.zoom<1.95?2:.7);
$('pause').onclick=pause;$('focusb').onclick=()=>focus();$('tfocus').addEventListener('pointerdown',e=>{e.preventDefault();focus()});$('rest').onclick=()=>setRest(!run.down);
const setSound=v=>{sound=v;$('sound').textContent=v?'Sound on':'Sound off';keep()};$('sound').onclick=()=>{audio();setSound(!sound)};
$('clear').onclick=()=>{run.shots=[];status()};
$('thold').addEventListener('pointerdown',e=>{e.preventDefault();if(!paused)setHold(!inp.hold)});
$('trest').addEventListener('pointerdown',e=>{e.preventDefault();if(!paused)setRest(!run.down)});
$('tfire').addEventListener('pointerdown',e=>{e.preventDefault();audio();inp.fire=true;e.target.setPointerCapture?.(e.pointerId)});
for(const n of ['pointerup','pointercancel'])$('tfire').addEventListener(n,()=>inp.fire=false);
let rep=0;const stopRep=()=>clearTimeout(rep);
document.querySelectorAll('[data-dial]').forEach(b=>{const k=b.dataset.dial[0],n=+b.dataset.dial.slice(1);
 b.addEventListener('pointerdown',e=>{e.preventDefault();audio();turn(k,n);stopRep();let w=95;const more=()=>{turn(k,n);w=Math.max(35,w-5);rep=setTimeout(more,w)};rep=setTimeout(more,380)});
 for(const x of ['pointerup','pointerleave','pointercancel'])b.addEventListener(x,stopRep);
 b.addEventListener('click',e=>{if(e.detail===0)turn(k,n)})});
const typing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'');
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;
 if(k==='Escape'){if(scr==='play'&&!paused)pause();else if($('dt')?.textContent==='Paused')shut();else $('dlg').querySelector('[data-esc]')?.click();return}
 if(scr!=='play'||paused||typing())return;
 const q=keyId(e),a=actionOf(q);if(!a)return;
 if((q===' '||q==='Enter')&&document.activeElement?.matches?.('button:focus-visible'))return; // that presses the button
 e.preventDefault();keyGo(e.code||q,a,e.repeat)});
addEventListener('keyup',e=>keyStop(e.code||keyId(e)));
addEventListener('blur',()=>{keysDown.clear();inp.keys={};inp.fire=false;pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

/* ---------- Screens, layout and loop ---------- */
function go(s){scr=s;document.body.dataset.screen=s;for(const [k,id] of [['title','title'],['make','make'],['hub','hub'],['menu','menu'],['play','hud']])$(id).hidden=k!==s}
function layout(){
 W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;
 if(scr==='play'){const b=$('box').getBoundingClientRect(),cut=$('lesson').hidden?0:$('lesson').offsetHeight+6,hh=b.height-cut; // a lesson's card sits over the top of the box
  scope={x:b.left+b.width/2,y:b.top+cut+hh/2,r:Math.max(cut?70:90,Math.min(b.width,hh)/2/1.035)};
  const t=$('trace');tw=t.clientWidth;th=t.clientHeight;t.width=tw*D;t.height=th*D;makeClose();if(run)drawMini()}
 makePan();
}
let last=0;
function loop(ms){requestAnimationFrame(loop); // asked for first: one bad frame mustn't stop the game
 const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;now=ms/1000;
 if(scr==='play'&&run){if(!paused)step(dt);if(run&&scr==='play'){draw();drawTrace()}}else draw()}
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(layout,60)});
// the scope has to follow its box: the shot strip and the standings arrive after the first layout and push it up
new ResizeObserver(()=>{if(scr==='play')layout()}).observe($('box'));

