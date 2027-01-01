// Artwork: everything painted on the canvas, plus the shooter figure
/* ---------- Poster panorama ---------- */
const poly=(c,p,f)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fillStyle=f;c.fill()};
const grad=(c,y0,y1,a,b)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
function peak(c,x,top,hw,base,rock,snow,cap,r){ // sun on the left: lit face, shaded face, snow to `cap`
 const n=8,L=[],M=[],R=[];
 for(let i=0;i<=n;i++){const f=i/n,y=top+(base-top)*f,j=i&&i<n?1:0;
  L.push([x-hw*Math.pow(f,1.15)*(1+j*(r()-.5)*.22),y]);R.push([x+hw*1.05*Math.pow(f,1.05)*(1+j*(r()-.5)*.24),y]);
  M.push([x+hw*(.2*f+j*((i%2?.09:-.05)+(r()-.5)*.05)),y])}
 poly(c,[...L,...M.slice().reverse()],rock[0]);poly(c,[...M,...R.slice().reverse()],rock[1]);
 const k=Math.max(2,Math.round(n*cap)),teeth=(a,b)=>{const p=[];for(let i=1;i<6;i++)p.push([lerp(a[0],b[0],i/6),lerp(a[1],b[1],i/6)+(i%2?1:-1)*(base-top)*(.05+r()*.07)]);return p};
 poly(c,[...L.slice(0,k+1),...teeth(L[k],M[k]),...M.slice(0,k+1).reverse()],snow[0]);
 poly(c,[...M.slice(0,k+1),...teeth(M[k],R[k]),...R.slice(0,k+1).reverse()],snow[1]);
}
function fir(c,x,y,h,col){for(let i=0;i<3;i++){const b=y-h*.26*i,t=b-h*(.5-.02*i),w=h*(.25-.055*i);poly(c,[[x,t],[x-w,b],[x,b]],col[0]);poly(c,[[x,t],[x+w,b],[x,b]],col[1])}}
function makePan(){
 frontRow=null;idle=null;
 if(scr==='play'&&stage.venue&&VENUE[stage.venue])return makeHall(setOf(stage));
 const garden=scr==='make'||scr==='play'&&stage.venue==='garden';
 const p=PAL[stage?.pal||mood],cv=pan||document.createElement('canvas'),c=cv.getContext('2d'),r=rng(7);
 cv.width=W*D;cv.height=H*D;c.setTransform(D,0,0,D,0,0);
 const hy=H*(scr==='play'?.56:.6),s=Math.max(W*.62,H*.8),cx=W/2;
 const match=scr==='play'&&stage.career,id=scr==='play'?(match&&stage.land||'alps'):homeLand(),winter=stage?.pal==='winter';
 scenery(c,id,p,W,H,hy,s,r,winter);
 weatherNow='clear';
 if(garden){backyard(c,p,hy,s,r);if(scr!=='play')dusk(c,W,H);else vignette(c,W,H);pan=cv;return}
 if(scr!=='play'){dressOutdoor(c,{id,W,H,hy,s,winter});dusk(c,W,H);pan=cv;makeNear(W,H);return}
 for(let i=-2;i<3;i++){c.fillStyle=p.snow[0];c.fillRect(cx+i*20-5,hy+5,10,10);c.fillStyle='#14213d';c.beginPath();c.arc(cx+i*20,hy+10,3,0,TAU);c.fill()}
 // range hut, in the host's colors
 const [ha,hb]=match?(LANDS[id]||LANDS.alps).accent:['#a9592a','#6e331b'];
 const hx=cx-W*.36,hh=s*.05,b=hy+34+hh;poly(c,[[hx,b],[hx,b-hh],[hx+hh*1.1,b-hh],[hx+hh*1.1,b]],'#a9592a');poly(c,[[hx+hh*1.1,b],[hx+hh*1.1,b-hh],[hx+hh*2.2,b-hh*1.05],[hx+hh*2.2,b]],'#6e331b');
 poly(c,[[hx-hh*.25,b-hh*.86],[hx+hh*.5,b-hh*1.75],[hx+hh*1.8,b-hh*1.75],[hx+hh*2.45,b-hh*.86]],'#3b2432');poly(c,[[hx-hh*.25,b-hh*.86],[hx+hh*.5,b-hh*1.75],[hx+hh*.62,b-hh*1.75],[hx-hh*.05,b-hh*.86]],p.snow[0]);
 c.fillStyle='#ffe9ad';c.fillRect(hx+hh*.32,b-hh*.62,hh*.4,hh*.32);
 if(match){const px=hx+hh*3.1;pole(c,px,b,b-hh*3.2,3);poly(c,[[px,b-hh*3.2],[px+hh*1.4,b-hh*2.9],[px,b-hh*2.5]],ha);poly(c,[[px,b-hh*2.85],[px+hh*.9,b-hh*2.7],[px,b-hh*2.5]],hb)}
 frameTrees(c,id,p,W,H,hy,s,r,winter);
 if(match)dressOutdoor(c,{id,W,H,hy,s,winter,match,final:/final|championship|Cup/i.test(stage.name||'')});
 if(match&&warmth[stage.pal]){c.fillStyle=warmth[stage.pal];c.fillRect(0,0,W,H)}
 vignette(c,W,H);
 if(match)meetBanner(c,{trim:(LANDS[id]||LANDS.alps).accent[0],name:stage.venue==='snow'||stage.venue==='meadow'?'race range':'outdoor range'},stage.land||homeLand());
 pan=cv;
}
/* behind the menus the view is in two layers: the far one sits back, and a near stand of trees moves further than it does */
let near=null;
function makeNear(W,H){
 const cv=near||document.createElement('canvas'),c=cv.getContext('2d'),r=rng(11);
 cv.width=W*D;cv.height=H*D;c.setTransform(D,0,0,D,0,0);
 for(const side of [0,1])for(let i=0;i<7;i++){const x=side?W-r()*W*.11:r()*W*.11,h=H*(.16+r()*.3);
  c.globalAlpha=.9;fir(c,x,H*(.99+r()*.08),h,i<3?['#5a2405','#4a1c04']:['#2c1002','#210b01'])}
 c.globalAlpha=1;near=cv}
const sway={x:0,y:0,px:0,py:0};
function depthAt(){
 if(calm.matches){sway.x=sway.y=0;return sway}
 const h=$('hub'),down=scr==='hub'&&h?Math.min(h.scrollTop,500):0;
 sway.x+=(sway.px*-9-sway.x)*.08;sway.y+=(sway.py*-5-down*.018-sway.y)*.08;return sway}
addEventListener('pointermove',e=>{
 sway.px=e.clientX/innerWidth-.5;sway.py=e.clientY/innerHeight-.5;
 if(scr==='title'&&!calm.matches){const t=$('title');t.style.setProperty('--px',sway.px.toFixed(3));t.style.setProperty('--py',sway.py.toFixed(3))}});
// the eye goes to the middle: corners fall away a little
function vignette(c,W,H){const g=c.createRadialGradient(W/2,H*.48,Math.min(W,H)*.34,W/2,H*.48,Math.hypot(W,H)*.6);g.addColorStop(0,'#1a080000');g.addColorStop(1,'#1a080070');c.fillStyle=g;c.fillRect(0,0,W,H)}
// behind the menus the day is always ending, so the view goes over to the same orange as the panels
function dusk(c,W,H){c.save();c.globalCompositeOperation='multiply';c.fillStyle=grad(c,0,H,'#d9793b','#712a0a');c.fillRect(0,0,W,H);
 c.globalCompositeOperation='screen';const g=c.createRadialGradient(W*.8,H*.16,0,W*.8,H*.16,Math.max(W,H)*.66);g.addColorStop(0,'#ffa94670');g.addColorStop(1,'#ffa94600');c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();vignette(c,W,H)}
function pennant(c,x,y,len,wid,w,t){ // tapered range flag; its angle off the pole reads the wind
 const n=10,dir=w<0?-1:1,lift=clamp(Math.abs(w)/FULL_FLAG,0,1),base=(1-lift)*Math.PI/2*.97,P=[[x,y]];
 for(let i=1;i<=n;i++){const a=base+Math.sin(t*(2.2+lift*7)-i*.85)*(.05+.2*lift)*(i/n),q=P[i-1];P.push([q[0]+Math.cos(a)*dir*len/n,q[1]+Math.sin(a)*len/n])}
 const side=k=>P.map((q,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,h=wid*(1-.6*i/n)/2*k;return[q[0]-(b[1]-a[1])/l*h*dir,q[1]+(b[0]-a[0])/l*h*dir]});
 poly(c,[...P,...side(-1).reverse()],'#cf1f2b');poly(c,[...P,...side(1).reverse()],'#ffd45e');
}
function pole(c,x,y0,y1,w){c.fillStyle='#fbfaf4';c.fillRect(x-w/2,y1,w,y0-y1);c.fillStyle='#14213d55';c.fillRect(x,y1,w/2,y0-y1)}

/* ---------- Close view through the scope, cached per stage ---------- */
const CB={x:26,y:17,s:34};
function makeClose(){
 if(stage.air||stage.track==='dot'){closeCv=null;return}
 if(stage.venue==='garden'){closeGarden();return}
 if(stage.venue){closeCv=null;return}
 const p=stage.career&&stage.land?landPal(PAL[stage.pal],stage.land,stage.pal==='winter'):PAL[stage.pal],cv=closeCv||document.createElement('canvas'),c=cv.getContext('2d'),r=rng(stage.d||42),S=CB.s;
 cv.width=CB.x*2*S;cv.height=CB.y*2*S;c.setTransform(S,0,0,S,CB.x*S,CB.y*S); // units: mils, y down
 const X=CB.x,Y=CB.y,k=1000/(stage.d||420);
 const top=stage.steel?-5.2:-2.1*k*(stage.rs*10/.5)*.55-1.4;
 c.fillStyle=grad(c,-Y,top,p.fir[1],p.back);c.fillRect(-X,-Y,X*2,Y*2);
 for(let l=0;l<3;l++)for(let i=0;i<15;i++){const x=-X+r()*X*2,h=(5+r()*4)*(k/3.3+.7)*(1.25-l*.2);fir(c,x,top+.9,h*1.5,l<1?[p.fir[1],p.fir[1]]:l<2?[p.back,p.fir[1]]:p.fir)}
 const tuft=(x,y,h,col)=>{c.strokeStyle=col;c.lineWidth=h*.13;c.beginPath();for(let j=-1;j<2;j++){c.moveTo(x+j*h*.14,y);c.quadraticCurveTo(x+j*h*.2,y-h*.6,x+j*h*.5,y-h*(1-.2*Math.abs(j)))}c.stroke()};
 const wave=(y,a,o,col)=>{c.beginPath();c.moveTo(-X,Y);for(let x=-X;x<=X;x+=.5)c.lineTo(x,y+a*Math.sin(x*.21+o)+a*.35*Math.sin(x*.9+o*2));c.lineTo(X,Y);c.closePath();c.fillStyle=col;c.fill()};
 if(stage.steel){const Q=[[-5.2,p.hill[0]],[-3.4,p.bank],[-1.5,p.mead[1]],[.3,p.mead[0]],[2.2,p.mead[1]],[4.4,p.bank]];
  Q.forEach(([y,col],i)=>{wave(y,.35,i*2.1,col);c.globalAlpha=.4;for(let j=0;j<130;j++)tuft(-X+r()*X*2,y+.5+r()*1.7,.22+.1*i,r()<.5?p.mead[0]:p.fir[0]);c.globalAlpha=1})}
 else{wave(top,.16,1,p.mead[0]);wave(top+.35,.16,1,p.bank);
  c.fillStyle='#00000014';for(let i=0;i<60;i++){const x=-X+r()*X*2,y=top+.8+r()*6,w=.5+r()*2.4;c.beginPath();c.ellipse(x,y,w,.1+r()*.14,0,0,TAU);c.fill()}
  c.globalAlpha=.5;for(let i=0;i<260;i++)tuft(-X+r()*X*2,top+.5+r()*7,.16+.05*k*r(),r()<.5?p.mead[0]:p.fir[0]);c.globalAlpha=1;
  const g=foot();wave(g,.12,3,p.mead[1]);wave(g+1.1,.2,5,p.mead[0]);for(let i=0;i<330;i++){const y=g+.1+r()*7;tuft(-X+r()*X*2,y,.22+(y-g)*.07,r()<.5?p.mead[1]:p.fir[0])}
  for(let i=0;i<70;i++){c.fillStyle=r()<.5?p.snow[0]:'#ffd45e';c.beginPath();c.arc(-X+r()*X*2,g+.5+r()*6,.06+.05*r(),0,TAU);c.fill()}}
 closeCv=cv;
}
const half=()=>stage.rs*10*1000/stage.d;      // target half-width, mils
const lane=()=>half()*3.1;
const foot=()=>half()*1.75;                    // ground line under the target
const markColor=()=>MARKS[typeof C!=='undefined'&&C?C.look.mark:0][0];
function target(c,x,y,h,holes,small){ // h: half-width in px of ring 1
 c.fillStyle='#fbfaf4';c.fillRect(x-h*1.12,y-h*1.12,h*2.24,h*2.24);
 c.fillStyle='#14213d';c.beginPath();c.arc(x,y,h*.6,0,TAU);c.fill();
 c.lineWidth=Math.max(.6,h*.007);
 for(let i=1;i<=10;i++){c.strokeStyle=i<=6?'#fbfaf4':'#14213d';if(small&&i%2)continue;c.beginPath();c.arc(x,y,h*i/10,0,TAU);c.stroke()}
 c.beginPath();c.arc(x,y,h*.05,0,TAU);c.stroke();
 if(!small&&h>70){c.font=`600 ${h*.055}px Archivo,Arial`;c.textAlign='center';c.textBaseline='middle';for(let i=1;i<9;i++){c.fillStyle=i>4?'#fbfaf4':'#14213d';const q=h*(10.5-i)/10;c.fillText(i,x+q,y);c.fillText(i,x-q,y)}}
 (holes||[]).forEach((s,i,a)=>{const last=i===a.length-1,q=Math.max(small?2.6:3,h*.034);if(Math.abs(s.x)>1.12||Math.abs(s.y)>1.12)return;c.beginPath();c.arc(x+s.x*h,y-s.y*h,last?q*1.25:q,0,TAU);c.fillStyle=last?markColor():s.sighter?'#8fa3b8':'#ffd45e';c.fill();c.lineWidth=1.2;c.strokeStyle=last?'#fff':'#14213d';c.stroke()});
}


/* ---------- Venues for 10 m ---------- */
const VENUE={
 hall:{kind:'hall',back:'#d9a066',side:['#b97a45','#96603a'],floor:['#8a5733','#6d4127'],roof:'#5a3423',beam:'#40241a',box:'#fff1c9',trim:'#cf1f2b',win:1,bunting:1,name:'village hall'},
 club:{kind:'club',back:'#f1ead8',side:['#3b8cc4','#2a6f9f'],floor:['#c9d3d0','#a3b2b3'],roof:'#dbe6e8',beam:'#9fb4bd',box:'#ffffff',trim:'#14213d',banner:1,name:'club range'},
 arena:{kind:'arena',back:'#24427f',side:['#1b3265','#142650'],floor:['#3a64a8','#284a84'],roof:'#0e1a38',beam:'#2d4a86',box:'#ffffff',trim:'#ffd45e',banner:1,crowd:1,screen:1,name:'arena'},
 world:{kind:'world',back:'#b51d30',side:['#8b1325','#6d0e1d'],floor:['#d24a47','#a92b35'],roof:'#30091a',beam:'#8b1325',box:'#ffffff',trim:'#ffd45e',banner:1,crowd:1,screen:1,name:'world stage'}};
// each kind of venue comes as several different rooms
const SETS={
 hall:[VENUE.hall,
  {...VENUE.hall,name:'school gym',back:'#cfd9c4',side:['#86a591','#6b8976'],floor:['#c98f52','#a56f3b'],roof:'#4b5a52',beam:'#33443c',trim:'#1c74b0',bunting:0,work:'bars'},
  {...VENUE.hall,name:'drill hall',back:'#b5634a',side:['#9a4c38','#7f3d2d'],floor:['#77726d','#59544f'],roof:'#39231d',beam:'#241510',bunting:0,work:'brick'},
  {...VENUE.hall,name:'barn',back:'#a57449',side:['#86583a','#6d452c'],floor:['#b89058','#8f6c3e'],roof:'#4a2c1a',beam:'#2e1a0f',win:0,work:'timber'}],
 club:[VENUE.club,
  {...VENUE.club,name:'clubhouse',back:'#e8d8b8',side:['#8a4638','#713a2e'],floor:['#5f7a68','#47604f'],roof:'#d9cbb0',beam:'#8a6a4a',trim:'#7c2320',work:'boards'},
  {...VENUE.club,name:'sports center',back:'#f4f4f0',side:['#d0752c','#b0601c'],floor:['#8fa9c0','#6f8aa3'],roof:'#e4e9ec',beam:'#b6c0c8',trim:'#c4671c',work:'bars'}],
 arena:[VENUE.arena,
  {...VENUE.arena,name:'dome',back:'#12606f',side:['#0d4754','#0a3842'],floor:['#1c7f8c','#135f6a'],roof:'#05202a',beam:'#176675'},
  {...VENUE.arena,name:'exhibition hall',back:'#453080',side:['#342262','#281a4d'],floor:['#6a52a8','#4f3b86'],roof:'#160c33',beam:'#4b3590',work:'timber'}],
 world:[VENUE.world,
  {...VENUE.world,name:'night session',back:'#1b2a58',side:['#132044','#0e1834'],floor:['#35589e','#26427c'],roof:'#070d20',beam:'#213466'},
  {...VENUE.world,name:'garden stage',back:'#0f6247',side:['#0b4a36','#083a2a'],floor:['#239069','#196c4f'],roof:'#052318',beam:'#10523c'}]};
const setOf=st=>{const L=SETS[st.venue];return L[typeof C!=='undefined'&&C?Math.floor(seeded(worldSeed(),'set',C.season,st.venue,st.hall||st.name)()*L.length):0]};
// what's on the side walls, drawn in their own perspective: f runs from the far corner (0) to beside you (1)
function wallWork(c,v,at,H){
 const line=(a,b,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
 for(const X of [0,W]){
  if(v.work==='brick'){for(let i=1;i<22;i++){const y=H*i/22;line(at(0,X,y),at(1,X,y),'#2a0f0a44',1.5);for(let f=(i%2)*.045+.02;f<1;f+=.09)line(at(f,X,y),at(f,X,y+H/22),'#2a0f0a44',1.5)}}
  if(v.work==='bars'){for(const f of [.26,.4,.56,.76,1]){line(at(f,X,H*.06),at(f,X,H*.82),'#8a5a32',3+f*7)}for(let i=1;i<10;i++){const y=H*(.06+i*.076);line(at(.26,X,y),at(1,X,y),'#a9713f',2.5)}}
  if(v.work==='timber'){for(const f of [.08,.34,.66,1]){line(at(f,X,0),at(f,X,H),'#2e1a0f',4+f*16)}for(const [a,b] of [[.08,.34],[.34,.66],[.66,1]]){line(at(a,X,H*.08),at(b,X,H*.34),'#2e1a0fcc',3+b*7);line(at(b,X,H*.08),at(a,X,H*.34),'#2e1a0fcc',3+b*7)}}
  if(v.work==='boards'){for(const [f0,f1] of [[.3,.52],[.62,.94]]){poly(c,[at(f0,X,H*.08),at(f1,X,H*.08),at(f1,X,H*.2),at(f0,X,H*.2)],'#5a3420');for(let i=1;i<5;i++){const y=H*(.08+i*.024);line(at(f0+.03,X,y),at(f1-.04,X,y),'#ffd45ecc',2)}}}}}
// whose town this is and what kind of room, hung where the eye falls between shots. The board over the targets has the meet's name
function meetBanner(c,v,land){
 const room=scope.x-scope.r;if(room<170||typeof C==='undefined'||!C)return;
 const range=rangeName(land,VENUE[stage.venue]?stage.venue:stage.venue==='snow'||stage.venue==='meadow'?'race':'open'),
  title=stage.final?'The final':range,sub=stage.final?range:`${venueTown(land,range)}, ${v.name}`;
 const w=Math.min(230,room-26),x=12,y=112,words=title.split(' ');let fs=Math.min(19,w/9);c.font=`800 ${fs}px Archivo,Arial`;
 const lines=[''];for(const q of words){const t=lines.at(-1)?`${lines.at(-1)} ${q}`:q;if(c.measureText(t).width<=w-22||!lines.at(-1))lines[lines.length-1]=t;else lines.push(q)}
 const h=16+lines.length*fs*1.15+fs*1.05;
 c.strokeStyle='#14213d';c.lineWidth=2;for(const q of [x+14,x+w-14]){c.beginPath();c.moveTo(q,y-26);c.lineTo(q,y);c.stroke()}
 c.fillStyle='#fbfaf4';c.fillRect(x,y,w,h);c.fillStyle=v.trim;c.fillRect(x,y,w,6);c.fillRect(x,y+h-4,w,4);c.strokeStyle='#14213d';c.lineWidth=2;c.strokeRect(x,y,w,h);
 c.fillStyle='#14213d';c.textAlign='center';c.textBaseline='middle';lines.forEach((s,i)=>c.fillText(s,x+w/2,y+11+fs*.55+i*fs*1.15,w-16));
 c.font=`600 ${fs*.66}px Archivo,Arial`;c.fillText(sub,x+w/2,y+11+lines.length*fs*1.15+fs*.4,w-16)}
function makeHall(v){
 const cv=pan||document.createElement('canvas'),c=cv.getContext('2d'),r=rng(11);cv.width=W*D;cv.height=H*D;c.setTransform(D,0,0,D,0,0);
 const cx=W/2,cy=H*.5,bw=Math.max(150,W*.2),bh=H*.17,T=cy-bh*1.15,B=cy+bh; // back wall
 const land=stage.land||homeLand(),hour=stage.pal&&stage.pal!=='winter'?stage.pal:v.crowd?'glow':'noon';
 const L=cx-bw,R=cx+bw,at=(f,x,y)=>[lerp(x<cx?L:R,x,f),lerp(y<cy?T:B,y,f)];
 poly(c,[[0,0],[W,0],[R,T],[L,T]],v.roof);poly(c,[[0,0],[L,T],[L,B],[0,H]],v.side[0]);poly(c,[[W,0],[R,T],[R,B],[W,H]],v.side[1]);
 c.fillStyle=grad(c,B,H,v.floor[0],v.floor[1]);c.beginPath();c.moveTo(0,H);c.lineTo(L,B);c.lineTo(R,B);c.lineTo(W,H);c.fill();
 for(const f of [.12,.32,.62,1]){const a=at(f,0,0),b=at(f,W,0),k=4+f*26;poly(c,[a,b,[b[0],b[1]+k],[a[0],a[1]+k]],v.beam);if(!v.win){const m=(b[0]-a[0])*.16,l=(b[0]-a[0])*.2;for(const q of [-1,1])poly(c,[[cx+q*m,a[1]+k],[cx+q*(m+l),a[1]+k],[cx+q*(m+l),a[1]+k*1.4],[cx+q*m,a[1]+k*1.4]],'#fffbe6')}}
 for(const s of [0,1])for(const [f0,f1] of [[.1,.24],[.32,.52],[.62,.94]]){const X=s?W:0,a=at(f0,X,H*.2),b=at(f1,X,H*.2),d=at(f1,X,H*.62),e=at(f0,X,H*.62);
  if(v.work&&v.work!=='boards'&&v.kind!=='arena')continue; // the wall has its own features
  if(v.win||v.kind==='club'&&f0>.2)viewWindow(c,[a,b,d,e],land,v.win?v.beam:'#fbfaf4',hour);
  else if(v.banner){const g=[(d[0]+e[0])/2,(d[1]+e[1])/2-(d[1]-b[1])*.12];poly(c,[a,b,d,g,e],f0>.5?v.trim:v.crowd?'#fbfaf4':'#cf1f2b');poly(c,[a,b,[b[0],b[1]+(d[1]-b[1])*.16],[a[0],a[1]+(e[1]-a[1])*.16]],'#0003')}}
 if(v.work)wallWork(c,v,at,H);
 c.fillStyle=v.back;c.fillRect(L,T,bw*2,B-T);c.fillStyle='#0002';c.fillRect(L,B-bh*.34,bw*2,bh*.34);
 const n=7,g=bw*2/n,y=cy-bh*.12;for(let i=0;i<n;i++){const x=L+g*(i+.5),q=Math.min(g*.36,bh*.42);c.fillStyle='#14213d';c.fillRect(x-q,y-q,q*2,q*2);c.fillStyle=v.box;c.fillRect(x-q*.8,y-q*.8,q*1.6,q*1.6);c.fillStyle='#14213d';c.beginPath();c.arc(x,y,q*.42,0,TAU);c.fill();c.fillStyle=i===3?v.trim:'#fbfaf4';c.fillRect(x-q*.5,y-q*1.62,q,q*.42)}
 for(let i=0;i<=n;i++){const x=L+g*i;c.strokeStyle='#ffffff2e';c.lineWidth=2;c.beginPath();c.moveTo(x,B);c.lineTo(cx+(x-cx)*W/bw*.62,H);c.stroke()}
 venueDress(c,v,{cx,cy,bw,bh,T,L,R,W,H,y,r});
 hallTouches(c,land,{cx,T,B,L,R,W,H,bh});
 hallLight(c,v,{cx,T,B,L,R,W,H,bh,bw});
 const seed=sceneSeed();weatherNow='clear';dressHall(c,v,{cx,T,B,L,R,W,H,bh},land,seed);
 if(v.screen){const q=bw*.62;c.fillStyle='#0a1020';c.fillRect(cx-q,T+6,q*2,bh*.44);for(let i=0;i<4;i++){c.fillStyle=i?'#8fa3c8':v.trim;c.fillRect(cx-q+10,T+13+i*bh*.095,q*(1.6-i*.22),bh*.05)}}
 if(v.bunting)for(const f of [.2,.55]){const a=at(f,0,H*.1),b=at(f,W,H*.1),m=16;for(let i=0;i<m;i++){const u=(i+.5)/m,x=lerp(a[0],b[0],u),yy=a[1]+Math.sin(u*Math.PI)*H*.05*(1+f),w=(b[0]-a[0])/m*.36;poly(c,[[x-w,yy],[x+w,yy],[x,yy+w*2]],['#cf1f2b','#fbfaf4','#ffd45e','#1c74b0'][i%4])}}
 if(v.crowd){const f=frontRow=document.createElement('canvas'),g=f.getContext('2d');f.top=Math.floor(H-74);f.width=cv.width;f.height=Math.ceil((H-f.top)*D);g.setTransform(D,0,0,D,0,-f.top*D); // in front of the line, only as tall as the heads
  for(let k=0;k<3;k++)for(let x=-10+k*9;x<W+20;x+=30+k*5){if(Math.abs(x-cx)<W*.12*(3-k)*.7)continue;const q=11+k*3+r()*4,Y=H-54+k*24+r()*6;g.fillStyle=[v.side[1],v.roof,'#0a1020'][k];g.beginPath();g.arc(x,Y,q,0,TAU);g.fill();g.beginPath();g.ellipse(x,Y+q*2.1,q*1.7,q*1.5,0,0,TAU);g.fill()}}
 // a final turns the lights down and puts one on each firer
 if(stage.final){c.fillStyle='#07040f66';c.fillRect(0,0,W,H);c.save();c.globalCompositeOperation='screen';
  for(const f of [-.42,-.3,-.18,.18,.3,.42]){const x=cx+f*W;poly(c,[[x-7,0],[x+7,0],[x+W*.055,H*.76],[x-W*.055,H*.76]],grad(c,0,H*.76,'#ffe9c24a','#ffe9c200'))}c.restore()}
 meetBanner(c,v,land);
 vignette(c,W,H);pan=cv;
}
// what makes a room read as deep: shade where walls meet, light from above and its shine on a polished floor
function hallLight(c,v,{cx,T,B,L,R,W,H,bh,bw}){
 const across=(x0,x1,a,b)=>{const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 for(const [X,edge] of [[0,L],[W,R]]){poly(c,[[X,0],[edge,T],[edge,B],[X,H]],across(edge,lerp(edge,X,.55),'#12060070','#12060000'))}
 poly(c,[[0,0],[W,0],[R,T],[L,T]],grad(c,0,T,'#12060000','#12060066'));
 c.fillStyle=grad(c,T,T+bh*.55,'#12060059','#12060000');c.fillRect(L,T,R-L,bh*.55);
 c.fillStyle=grad(c,B-3,B+bh*.3,'#12060066','#12060000');c.fillRect(L,B,R-L,bh*.3);
 c.save();c.globalCompositeOperation='screen';
 // the lit target boxes lie on the floor as long soft streaks
 const g=bw*2/7;for(let i=0;i<7;i++){const x=L+g*(i+.5),k=(x-cx)/bw;
  poly(c,[[x-g*.14,B+2],[x+g*.14,B+2],[x+g*.3+k*bw*.5,H],[x-g*.3+k*bw*.5,H]],grad(c,B,H,'#ffe9c233','#ffe9c200'))}
 for(const q of [-1,0,1]){const x=cx+q*bw*1.25,y=lerp(B,H,.45),rx=bw*.62;c.save();c.translate(x,y);c.scale(1,.3);const s=c.createRadialGradient(0,0,0,0,0,rx);s.addColorStop(0,v.crowd?'#bcd4ff2e':'#ffdca033');s.addColorStop(1,'#ffdca000');c.fillStyle=s;c.beginPath();c.arc(0,0,rx,0,TAU);c.fill();c.restore()}
 c.restore()}
/* ---------- The back yard where it starts ---------- */
function backyard(c,p,hy,s,r){
 const y=hy+s*.03,h=s*.13;c.fillStyle='#6b3b22';c.fillRect(0,y+h*.2,W,h*.09);c.fillRect(0,y+h*.68,W,h*.09);
 for(let x=-6,i=0;x<W;x+=26,i++){const q=r()*5;poly(c,[[x,y+h],[x,y+q+6],[x+11,y+q],[x+22,y+q+6],[x+22,y+h]],i%3?'#c98d55':'#bd8049');c.fillStyle='#0000001f';c.fillRect(x+16,y+q+6,6,h-q-6)}
 c.fillStyle=grad(c,y+h,H,p.mead[0],p.mead[1]);c.fillRect(0,y+h,W,H);
 c.fillStyle='#ffffff1c';for(let i=0;i<5;i++){c.beginPath();c.ellipse(W*(.1+i*.22),y+h+30+i%2*50,W*.09,9,0,0,TAU);c.fill()}
 const tx=W*.07,ty=y+h*1.35,k=s*.1;poly(c,[[tx-k*.16,ty],[tx-k*.1,ty-k*1.6],[tx+k*.12,ty-k*1.6],[tx+k*.2,ty]],'#6b3b22');
 for(const [a,b,q,col] of [[0,-2.4,1,p.fir[0]],[-.8,-1.9,.7,p.fir[0]],[.85,-1.95,.75,p.fir[1]],[.25,-2.7,.7,'#3c8a5c'],[-.4,-2.6,.6,'#3c8a5c']]){c.fillStyle=col;c.beginPath();c.arc(tx+a*k,ty+b*k,q*k,0,TAU);c.fill()}
 for(let i=0;i<9;i++){c.fillStyle='#cf1f2b';c.beginPath();c.arc(tx+(r()*2.2-1.1)*k,ty-(1.5+r()*1.4)*k,k*.085,0,TAU);c.fill()}
 const lx=W*.72,ly=y-h*.35;pole(c,lx,y+h*1.3,ly,5);pole(c,W*.97,y+h*1.3,ly,5);c.strokeStyle='#fbfaf4';c.lineWidth=1.5;c.beginPath();c.moveTo(lx,ly+5);c.quadraticCurveTo(W*.845,ly+18,W*.97,ly+5);c.stroke();
 const u=W*.05;[['#cf1f2b',.76],['#fbfaf4',.83],['#1c74b0',.9]].forEach(([col,x])=>{const X=W*x,Y=ly+13;poly(c,[[X,Y],[X+u,Y],[X+u*.95,Y+u*1.1],[X+u*.04,Y+u*1.05]],col);poly(c,[[X+u*.62,Y],[X+u,Y],[X+u*.95,Y+u*1.1],[X+u*.58,Y+u*1.08]],'#0000001c')});
}
function closeGarden(){ // fence, shelf and lawn seen past the sights
 const p=PAL.morning,cv=closeCv||document.createElement('canvas'),c=cv.getContext('2d'),r=rng(5),S=CB.s,X=CB.x,Y=CB.y;cv.width=X*2*S;cv.height=Y*2*S;c.setTransform(S,0,0,S,X*S,Y*S);
 c.fillStyle=grad(c,-Y,-3,p.sky[0],p.sky[1]);c.fillRect(-X,-Y,X*2,Y*2);
 for(let i=0;i<44;i++){c.fillStyle=i%3?p.fir[0]:'#3c8a5c';c.beginPath();c.arc(-X+i*1.25,-5+r()*.8,1.3+r()*.6,0,TAU);c.fill()}
 for(let x=-X,i=0;x<X;x+=1.9,i++){const q=r()*.18;c.fillStyle=['#c98d55','#c08449','#d19860'][i%3];c.fillRect(x,-4.4+q,1.8,9);c.fillStyle='#0000001e';c.fillRect(x+1.5,-4.4+q,.3,9);c.strokeStyle='#8a553066';c.lineWidth=.04;for(let j=0;j<3;j++){const u=x+.3+j*.45;c.beginPath();c.moveTo(u,-4);c.quadraticCurveTo(u+.25*(r()-.5),0,u,4.4);c.stroke()}c.fillStyle='#5a3420';for(const y of [-3.4,3])c.beginPath(),c.arc(x+.9,y,.09,0,TAU),c.fill()}
 if(stage.tins){c.fillStyle='#0003';c.fillRect(-X,1.32,X*2,.35);c.fillStyle='#8a5530';c.fillRect(-X,.9,X*2,.42);c.fillStyle='#e0ab70';c.fillRect(-X,.82,X*2,.12)}
 c.fillStyle=grad(c,4.2,Y,p.mead[0],p.mead[1]);c.fillRect(-X,4.2,X*2,Y);
 for(let i=0;i<420;i++){const x=-X+r()*X*2,y=4.2+Math.pow(r(),1.4)*9,h=.35+(y-4)*.09;c.strokeStyle=r()<.5?p.mead[1]:p.fir[0];c.lineWidth=.07;c.globalAlpha=.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x,y-h*.6,x+(r()-.5)*.4,y-h);c.stroke()}c.globalAlpha=1;
 closeCv=cv;
}
/* ---------- Targets drawn live ---------- */
function card10(c,x,y,mm,holes,view){ // the 10 m card; mm = pixels per millimeter
 const ring=n=>((10-n)*2.5+.25)*mm;
 c.fillStyle='#14213d';c.beginPath();c.arc(x,y,15.25*mm,0,TAU);c.fill();
 c.lineWidth=Math.max(.6,mm*.1);for(let i=1;i<10;i++){c.strokeStyle=i<4?'#14213d':'#fbfaf4';c.beginPath();c.arc(x,y,ring(i),0,TAU);c.stroke()}
 c.fillStyle='#fbfaf4';c.beginPath();c.arc(x,y,Math.max(1,.25*mm),0,TAU);c.fill();
 if(mm>3.4){c.font=`600 ${1.7*mm}px Archivo,Arial`;c.textAlign='center';c.textBaseline='middle';for(let i=1;i<9;i++){c.fillStyle=i<4?'#14213d':'#fbfaf4';const q=(ring(i)+ring(i+1))/2;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])c.fillText(i,x+a*q,y+b*q)}}
 (holes||[]).forEach((s,i,a)=>{if(s.miss)return;const last=i===a.length-1;if(view&&!last)return;c.beginPath();c.arc(x+s.x*25*mm,y-s.y*25*mm,2.25*mm,0,TAU);c.fillStyle=view?'#05080f':last?markColor():s.sighter?'#8fa3b8cc':'#ffd45ecc';c.fill();c.lineWidth=1;c.strokeStyle=view?'#8896ad':'#14213d';c.stroke()});
}
function plateTarget(c,x,y,h,holes){ // a paper plate with felt-tip rings
 c.fillStyle='#0003';c.beginPath();c.arc(x+h*.05,y+h*.07,h*1.05,0,TAU);c.fill();c.fillStyle='#fbfaf4';c.beginPath();c.arc(x,y,h*1.05,0,TAU);c.fill();
 c.strokeStyle='#d8d3c2';c.lineWidth=h*.02;for(let i=0;i<40;i++){const a=i/40*TAU;c.beginPath();c.moveTo(x+Math.cos(a)*h*.86,y+Math.sin(a)*h*.86);c.lineTo(x+Math.cos(a)*h*1.02,y+Math.sin(a)*h*1.02);c.stroke()}
 c.strokeStyle='#cf1f2b';c.lineWidth=h*.045;for(const q of [.7,.4]){c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,k=q*h*(1+.018*Math.sin(a*3+q*9));c.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}c.stroke()}c.fillStyle='#cf1f2b';c.beginPath();c.arc(x,y,h*.13,0,TAU);c.fill();
 (holes||[]).forEach((s,i,a)=>{const last=i===a.length-1;c.beginPath();c.arc(x+s.x*h,y-s.y*h,Math.max(2.5,h*.05),0,TAU);c.fillStyle=last?'#14213d':'#4b5876';c.fill();c.strokeStyle='#fff';c.lineWidth=1.2;c.stroke()});
}
const TIN=['#cf1f2b','#1c74b0','#e8a21c','#2f7550','#fbfaf4','#8a5bb0'];
function tin(c,x,y,u,i,lit,t){ // u = pixels per mil; t = seconds since it was hit
 const w=.62*u,h=.85*u;c.save();
 if(t>0){c.translate(x+(i%2?1:-1)*t*3.2*u,y-(t*5-t*t*9)*u);c.rotate((i%2?1:-1)*t*9)}else c.translate(x,y);
 if(lit){c.strokeStyle='#ffd45e';c.lineWidth=.14*u;c.strokeRect(-w-.14*u,-h-.14*u,2*w+.28*u,2*h+.28*u)}
 c.fillStyle='#c3cbd2';c.fillRect(-w,-h,w*2,h*2);c.fillStyle=TIN[i%6];c.fillRect(-w,-h*.72,w*2,h*1.44);c.fillStyle=i%6===4?'#cf1f2b':'#fbfaf4';c.beginPath();c.arc(0,0,w*.52,0,TAU);c.fill();
 c.fillStyle='#ffffff55';c.fillRect(-w*.8,-h,w*.28,h*2);c.fillStyle='#00000030';c.fillRect(w*.42,-h,w*.58,h*2);c.fillStyle='#8896ad';c.fillRect(-w*1.05,-h*1.04,w*2.1,h*.12);c.fillRect(-w*1.05,h*.92,w*2.1,h*.12);c.restore();
}
function disc(c,x,y,u,lit,t){const q=.72*u;c.fillStyle='#0a1020';c.beginPath();c.arc(x,y,q*1.18,0,TAU);c.fill();c.fillStyle=t>0?'#fbfaf4':lit?'#ffd45e':'#2b3852';c.beginPath();c.arc(x,y,q,0,TAU);c.fill();if(!(t>0)){c.fillStyle='#14213d';c.beginPath();c.arc(x,y,q*.72,0,TAU);c.fill()}}
function balloon(c,x,y,u){const q=1.05*u;c.strokeStyle='#fbfaf4';c.lineWidth=Math.max(1,.05*u);c.beginPath();c.moveTo(x,y+q*1.2);c.bezierCurveTo(x+q*.8,y+q*2.4,x-q*.8,y+q*3.4,x+q*.2,y+q*5);c.stroke();
 c.fillStyle='#cf1f2b';c.beginPath();c.ellipse(x,y,q,q*1.18,0,0,TAU);c.fill();poly(c,[[x,y+q*1.1],[x-q*.18,y+q*1.36],[x+q*.18,y+q*1.36]],'#a3172a');c.fillStyle='#0000001f';c.beginPath();c.ellipse(x+q*.3,y+q*.12,q*.66,q*1,0,0,TAU);c.fill();c.fillStyle='#ffffffb0';c.beginPath();c.ellipse(x-q*.4,y-q*.5,q*.16,q*.32,.5,0,TAU);c.fill()}
/* ---------- Sights ---------- */
function openSight(c,S,dy){const R=S.r,x=S.x,y=S.y+dy;
 poly(c,[[x-R*.2,y+R*.3],[x+R*.2,y+R*.3],[x+R*.42,y+R*1.4],[x-R*.42,y+R*1.4]],'#1c2742');
 c.fillStyle='#0a1020';c.fillRect(x-R*.026,y,R*.052,R*.34);c.fillStyle='#ff7a1a';c.fillRect(x-R*.026,y,R*.052,R*.05);
 c.fillStyle='#0a1020d0';c.beginPath();c.moveTo(x-R*.44,y+R*.42);c.lineTo(x-R*.41,y+R*.16);c.quadraticCurveTo(x-R*.39,y+R*.09,x-R*.32,y+R*.09);c.lineTo(x-R*.15,y+R*.09);c.lineTo(x-R*.15,y+R*.2);c.arc(x,y+R*.2,R*.15,Math.PI,0,true);c.lineTo(x+R*.15,y+R*.09);c.lineTo(x+R*.32,y+R*.09);c.quadraticCurveTo(x+R*.39,y+R*.09,x+R*.41,y+R*.16);c.lineTo(x+R*.44,y+R*.42);c.fill();
 c.fillStyle='#fbfaf4';for(const q of [-1,1]){c.beginPath();c.arc(x+q*R*.23,y+R*.17,R*.02,0,TAU);c.fill()}}
function peepSight(c,S,dy,u,lvl){const x=S.x,y=S.y+dy,R=S.r,T=R*.7,e=2.02*u,w=[.4,.24,.13][lvl]*u;
 c.strokeStyle='#0a1020';c.lineWidth=R*.075;c.beginPath();c.arc(x,y,T,0,TAU);c.stroke();c.strokeStyle='#4b5876';c.lineWidth=R*.012;c.beginPath();c.arc(x,y,T+R*.03,Math.PI*1.05,Math.PI*1.7);c.stroke();
 c.fillStyle='#0a1020';for(const q of [-1,1])c.fillRect(q<0?x-T:x+e,y-R*.013,T-e,R*.026);c.fillRect(x-R*.05,y+T,R*.1,R*.5);
 if(lvl>1){c.fillStyle=TINT[typeof C!=='undefined'&&C?C.look.tint:0][1];c.beginPath();c.arc(x,y,T-R*.04,0,TAU);c.arc(x,y,e,0,TAU,true);c.fill();const b=y+T*.8;c.fillStyle='#b7d84a';c.beginPath();c.roundRect(x-R*.13,b-R*.028,R*.26,R*.056,R*.028);c.fill();c.fillStyle='#fbfaf4';c.beginPath();c.arc(x+R*.05*Math.sin(run.t*.8)*(run.wob*2),b,R*.022,0,TAU);c.fill()}
 c.strokeStyle='#0a1020';c.lineWidth=w;c.beginPath();c.arc(x,y,e+w/2,0,TAU);c.stroke();if(!lvl){c.globalAlpha=.16;c.lineWidth=w*1.6;c.stroke();c.globalAlpha=1}}

/* ---------- The shooter: grows up, and wears what you buy ---------- */
const SKIN=[['#f6d3b3','#dfae8a'],['#e8b88c','#c9926a'],['#c68a5b','#a56d43'],['#8f5a37','#734527'],['#5f3a25','#472a1a'],['#fbe3d0','#e8c1a5'],['#d9a066','#ba814c'],['#3f261a','#2c1a11']];
const HAIR=['#1d1a22','#5a3420','#b9652f','#e2b04a','#b8bcc4','#8a2f1c','#efe0b0','#1c74b0','#c9467f','#6b4a9c'],TOP=[['#cf1f2b','#a3172a'],['#1c74b0','#14598a'],['#2f7550','#225a3d'],['#e8a21c','#c17f10'],['#6b4a9c','#523779'],['#2b3852','#1b2438'],['#17808c','#0f5f68'],['#c9467f','#9c3060'],['#e8731c','#b4540d'],['#7a8089','#5d6470'],['#8a5530','#683f22'],['#63b4e0','#4292bd'],['#8fc23a','#6a9422'],['#2a2d36','#16181e'],['#eef1f3','#c4ccd4'],['#7a1f33','#561423']],CUT=['Short','Ponytail','Curly','Buzz','Long','Bun','Braids','Swept','Shaved','Mohawk','Afro','Side part','Locs'],EXTRA=['None','Glasses','Freckles','Headband','Earring','Head wrap'];
/* ---------- Line icons and club crests; the people are drawn in shooter.js ---------- */
const ICON={
 mail:'M3 6h18v12H3zM3 7l9 7 9-7',
 world:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3q5 4 5 9t-5 9q-5-4-5-9t5-9',
 bench:'M4 7h16M4 17h16M8 4v6M15 14v6',vs:'M4 4l7 8-7 8M20 4l-7 8 7 8',intel:'M12 3a6 6 0 0 0-3 11v3h6v-3a6 6 0 0 0-3-11M9 20h6',charm:'M12 20C5 15 3 12 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 6-9 11z',
 p_prone:'M15 11a2 2 0 1 0 .1 0M13 16l-10 2M13 16h9M13 16l2 3h4M2 21h20',p_kneel:'M9 4a2 2 0 1 0 .1 0M9 8v7h6v6M9 15l-4 5H2M9 11h12',
 p_stand:'M9 3a2 2 0 1 0 .1 0M9 7v8l-3 7M9 15l3 7M9 10h12',p_move:'M15 3a2 2 0 1 0 .1 0M13 8l-3 6 4 3v5M10 14l-4 5M13 8l4 4 3-1M13 8l-5 2-1 3',
 rifle:'M2 14h5l2-3h6v2h7M9 14l-2 5M15 11V8h3',trigger:'M5 6h14M9 6v4q0 6 6 8M9 12q4 0 5-4',stock:'M3 7h8l10 4v3H10l-4 6H3z',
 sights:'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4M12 1v4M12 19v4M1 12h4M19 12h4',pellets:'M7 4h10l-2 6 3 10H6l3-10zM9 10h6',
 ears:'M4 15v-3a8 8 0 0 1 16 0v3M3 14h4v7H3zM17 14h4v7h-4z',jacket:'M8 3l4 3 4-3 5 4-2 5-2-1v10H7V11l-2 1-2-5z',trousers:'M7 3h10l2 18h-5l-2-11-2 11H5z',
 boots:'M7 3h7v10l6 3v5H6z M6 17h14',glove:'M7 21v-6l-3-5 2-1 3 3V4h3v6-8h3v8-6h3v13l-2 4z',visor:'M3 12q9-8 18 0M6 12h12v5H6z',
 finder:'M3 5h18v11H3zM8 20h8M12 16v4M12 8v5M9.5 10.5h5',home:'M3 11l9-7 9 7M6 10v10h12V10M12 13a2 2 0 1 0 0 4a2 2 0 1 0 0-4',stand:'M12 8v13M6 21h12M7 4v4h10V4',
 seat:'M7 3v10h11M7 13l-2 8M18 13l2 8M7 17h12',care:'M12 20S3 14 3 8a4.5 4.5 0 0 1 9-1a4.5 4.5 0 0 1 9 1c0 6-9 12-9 12z',
 shop:'M4 8h16l-1 13H5zM9 8V6a3 3 0 0 1 6 0v2',coach:'M5 8h11a5 5 0 1 1-4.9 6H5zM16 14h.1M9 5V2M13 5l2-2',team:'M12 3l8 3v5q0 7-8 10-8-3-8-10V6z',league:'M7 4h10v5a5 5 0 0 1-10 0zM7 6H3q0 5 5 5M17 6h4q0 5-5 5M12 14v4M8 21h8',look:'M12 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21q1-8 8-8t8 8',
 b:'M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8',c:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8',s:'M2 13h5l2-7 4 13 3-9 2 3h4',e:'M13 2L5 14h6l-1 8 9-13h-6z',
 barrel:'M2 10h17v4H2zM19 8h3v8h-3zM5 14v3',sling:'M4 6q4 14 16 12M2 6h5M18 18h4',cylinder:'M3 9h13v6H3zM16 10h3v4h-3zM19 12h3M7 9v6',brush:'M4 20l9-9M11 9l4 4 6-6-4-4z',
 shirt:'M8 3q4 3 8 0l5 5-3 3-1-1v11H7V10l-1 1-3-3z',glasses:'M2 11h8v3a4 4 0 0 1-8 0zM14 11h8v3a4 4 0 0 1-8 0zM10 12h4',mat:'M3 15h14l4-6H7zM3 15v3h14l4-6V9',apple:'M12 7q5-3 8 1t-1 9q-3 6-7 3-4 3-7-3-4-5-1-9t8-1zM12 7q0-4 3-5',
 gym:'M2 12h3M19 12h3M5 7v10M8 5v14M16 5v14M19 7v10M8 12h8',board:'M3 14h18M7 14a5 5 0 0 0 10 0M12 5a2 2 0 1 0 0 .1M12 8v6',book:'M5 3h13v18H5zM5 17h13M9 7h6',ski:'M4 20L18 4q2-2 3 0M9 21L21 9M6 9l5 5',
 van:'M2 7h12v10H2zM14 10h4l4 4v3h-8M6 17a2 2 0 1 0 0 .1M17 17a2 2 0 1 0 0 .1',star:'M12 3l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z',stats:'M4 20V11M10 20V4M16 20v-7M2 21h20',
 work:'M3 8h18v12H3zM9 8V4h6v4M3 13h18',rest:'M19 15A8 8 0 0 1 9 5a8 8 0 1 0 10 10z',peak:'M2 20L9 7l4 7 3-4 6 10z',lesson:'M4 4h16v12H4zM8 20l4-4 4 4M8 9h8M8 12h5',
 run:'M15 6a6 6 0 1 0 0 12a6 6 0 1 0 0-12M15 11v2M2 8h5M2 12h4M2 16h5',field:'M3 21h18M12 21V9M7 9h10l-2-6H9zM12 6v.1'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]||''}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const crest=([a,b],mark)=>`<svg class="crest" viewBox="0 0 48 56" aria-hidden="true"><path d="M3 3h42v26q0 17-21 24Q3 46 3 29z" fill="${a}"/><path d="M3 34L17 18l7 9 6-7 15 16q-6 12-21 17Q9 48 3 34z" fill="${b}"/><circle cx="24" cy="12" r="5" fill="#fbfaf4"/><path d="M3 3h42v26q0 17-21 24Q3 46 3 29z" fill="none" stroke="#14213d" stroke-width="3"/></svg>`;
