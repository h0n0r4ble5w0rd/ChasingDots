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
 if(scr==='play'&&stage.venue&&VENUE[stage.venue])return makeHall(VENUE[stage.venue]);
 const garden=scr==='make'||scr==='play'&&stage.venue==='garden';
 const p=PAL[stage?.pal||mood],cv=pan||document.createElement('canvas'),c=cv.getContext('2d'),r=rng(7);
 cv.width=W*D;cv.height=H*D;c.setTransform(D,0,0,D,0,0);
 const hy=H*(scr==='play'?.56:.6),s=Math.max(W*.62,H*.8),cx=W/2;
 const match=scr==='play'&&stage.career,id=scr==='play'?(match&&stage.land||'alps'):'alps',winter=stage?.pal==='winter';
 scenery(c,id,p,W,H,hy,s,r,winter);
 if(garden){backyard(c,p,hy,s,r);pan=cv;return}
 if(scr!=='play'){pan=cv;return}
 for(let i=-2;i<3;i++){c.fillStyle=p.snow[0];c.fillRect(cx+i*20-5,hy+5,10,10);c.fillStyle='#14213d';c.beginPath();c.arc(cx+i*20,hy+10,3,0,TAU);c.fill()}
 // range hut, in the host's colors
 const [ha,hb]=match?(LANDS[id]||LANDS.alps).accent:['#a9592a','#6e331b'];
 const hx=cx-W*.36,hh=s*.05,b=hy+34+hh;poly(c,[[hx,b],[hx,b-hh],[hx+hh*1.1,b-hh],[hx+hh*1.1,b]],'#a9592a');poly(c,[[hx+hh*1.1,b],[hx+hh*1.1,b-hh],[hx+hh*2.2,b-hh*1.05],[hx+hh*2.2,b]],'#6e331b');
 poly(c,[[hx-hh*.25,b-hh*.86],[hx+hh*.5,b-hh*1.75],[hx+hh*1.8,b-hh*1.75],[hx+hh*2.45,b-hh*.86]],'#3b2432');poly(c,[[hx-hh*.25,b-hh*.86],[hx+hh*.5,b-hh*1.75],[hx+hh*.62,b-hh*1.75],[hx-hh*.05,b-hh*.86]],p.snow[0]);
 c.fillStyle='#ffe9ad';c.fillRect(hx+hh*.32,b-hh*.62,hh*.4,hh*.32);
 if(match){const px=hx+hh*3.1;pole(c,px,b,b-hh*3.2,3);poly(c,[[px,b-hh*3.2],[px+hh*1.4,b-hh*2.9],[px,b-hh*2.5]],ha);poly(c,[[px,b-hh*2.85],[px+hh*.9,b-hh*2.7],[px,b-hh*2.5]],hb)}
 frameTrees(c,id,p,W,H,hy,s,r,winter);
 if(match&&warmth[stage.pal]){c.fillStyle=warmth[stage.pal];c.fillRect(0,0,W,H)}
 pan=cv;
}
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
 hall:{back:'#d9a066',side:['#b97a45','#96603a'],floor:['#8a5733','#6d4127'],roof:'#5a3423',beam:'#40241a',box:'#fff1c9',trim:'#cf1f2b',win:1,bunting:1,name:'village hall'},
 club:{back:'#f1ead8',side:['#3b8cc4','#2a6f9f'],floor:['#c9d3d0','#a3b2b3'],roof:'#dbe6e8',beam:'#9fb4bd',box:'#ffffff',trim:'#14213d',banner:1,name:'club range'},
 arena:{back:'#24427f',side:['#1b3265','#142650'],floor:['#3a64a8','#284a84'],roof:'#0e1a38',beam:'#2d4a86',box:'#ffffff',trim:'#ffd45e',banner:1,crowd:1,screen:1,name:'arena'},
 world:{back:'#b51d30',side:['#8b1325','#6d0e1d'],floor:['#d24a47','#a92b35'],roof:'#30091a',beam:'#8b1325',box:'#ffffff',trim:'#ffd45e',banner:1,crowd:1,screen:1,name:'world stage'}};
function makeHall(v){
 const cv=pan||document.createElement('canvas'),c=cv.getContext('2d'),r=rng(11);cv.width=W*D;cv.height=H*D;c.setTransform(D,0,0,D,0,0);
 const cx=W/2,cy=H*.5,bw=Math.max(150,W*.2),bh=H*.17,T=cy-bh*1.15,B=cy+bh; // back wall
 const land=stage.land||homeLand(),hour=stage.pal&&stage.pal!=='winter'?stage.pal:v.crowd?'glow':'noon';
 const L=cx-bw,R=cx+bw,at=(f,x,y)=>[lerp(x<cx?L:R,x,f),lerp(y<cy?T:B,y,f)];
 poly(c,[[0,0],[W,0],[R,T],[L,T]],v.roof);poly(c,[[0,0],[L,T],[L,B],[0,H]],v.side[0]);poly(c,[[W,0],[R,T],[R,B],[W,H]],v.side[1]);
 c.fillStyle=grad(c,B,H,v.floor[0],v.floor[1]);c.beginPath();c.moveTo(0,H);c.lineTo(L,B);c.lineTo(R,B);c.lineTo(W,H);c.fill();
 for(const f of [.12,.32,.62,1]){const a=at(f,0,0),b=at(f,W,0),k=4+f*26;poly(c,[a,b,[b[0],b[1]+k],[a[0],a[1]+k]],v.beam);if(!v.win){const m=(b[0]-a[0])*.16,l=(b[0]-a[0])*.2;for(const q of [-1,1])poly(c,[[cx+q*m,a[1]+k],[cx+q*(m+l),a[1]+k],[cx+q*(m+l),a[1]+k*1.4],[cx+q*m,a[1]+k*1.4]],'#fffbe6')}}
 for(const s of [0,1])for(const [f0,f1] of [[.1,.24],[.32,.52],[.62,.94]]){const X=s?W:0,a=at(f0,X,H*.2),b=at(f1,X,H*.2),d=at(f1,X,H*.62),e=at(f0,X,H*.62);
  if(v.win||v===VENUE.club&&f0>.2)viewWindow(c,[a,b,d,e],land,v.win?v.beam:'#fbfaf4',hour);
  else if(v.banner){const g=[(d[0]+e[0])/2,(d[1]+e[1])/2-(d[1]-b[1])*.12];poly(c,[a,b,d,g,e],f0>.5?v.trim:v.crowd?'#fbfaf4':'#cf1f2b');poly(c,[a,b,[b[0],b[1]+(d[1]-b[1])*.16],[a[0],a[1]+(e[1]-a[1])*.16]],'#0003')}}
 c.fillStyle=v.back;c.fillRect(L,T,bw*2,B-T);c.fillStyle='#0002';c.fillRect(L,B-bh*.34,bw*2,bh*.34);
 const n=7,g=bw*2/n,y=cy-bh*.12;for(let i=0;i<n;i++){const x=L+g*(i+.5),q=Math.min(g*.36,bh*.42);c.fillStyle='#14213d';c.fillRect(x-q,y-q,q*2,q*2);c.fillStyle=v.box;c.fillRect(x-q*.8,y-q*.8,q*1.6,q*1.6);c.fillStyle='#14213d';c.beginPath();c.arc(x,y,q*.42,0,TAU);c.fill();c.fillStyle=i===3?v.trim:'#fbfaf4';c.fillRect(x-q*.5,y-q*1.62,q,q*.42)}
 for(let i=0;i<=n;i++){const x=L+g*i;c.strokeStyle='#ffffff2e';c.lineWidth=2;c.beginPath();c.moveTo(x,B);c.lineTo(cx+(x-cx)*W/bw*.62,H);c.stroke()}
 venueDress(c,v,{cx,cy,bw,bh,T,L,R,W,H,y,r});
 hallTouches(c,land,{cx,T,B,L,R,W,H,bh});
 sideShooters(c,{cx,cy,bw,bh,W,H},rng(23));
 if(v.screen){const q=bw*.62;c.fillStyle='#0a1020';c.fillRect(cx-q,T+6,q*2,bh*.44);for(let i=0;i<4;i++){c.fillStyle=i?'#8fa3c8':v.trim;c.fillRect(cx-q+10,T+13+i*bh*.095,q*(1.6-i*.22),bh*.05)}}
 if(v.bunting)for(const f of [.2,.55]){const a=at(f,0,H*.1),b=at(f,W,H*.1),m=16;for(let i=0;i<m;i++){const u=(i+.5)/m,x=lerp(a[0],b[0],u),yy=a[1]+Math.sin(u*Math.PI)*H*.05*(1+f),w=(b[0]-a[0])/m*.36;poly(c,[[x-w,yy],[x+w,yy],[x,yy+w*2]],['#cf1f2b','#fbfaf4','#ffd45e','#1c74b0'][i%4])}}
 if(v.crowd){for(let k=0;k<3;k++)for(let x=-10+k*9;x<W+20;x+=30+k*5){if(Math.abs(x-cx)<W*.12*(3-k)*.7)continue;const q=11+k*3+r()*4,Y=H-54+k*24+r()*6;c.fillStyle=[v.side[1],v.roof,'#0a1020'][k];c.beginPath();c.arc(x,Y,q,0,TAU);c.fill();c.beginPath();c.ellipse(x,Y+q*2.1,q*1.7,q*1.5,0,0,TAU);c.fill()}}
 pan=cv;
}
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
const HAIR=['#1d1a22','#5a3420','#b9652f','#e2b04a','#b8bcc4','#8a2f1c','#efe0b0','#1c74b0','#c9467f','#6b4a9c'],TOP=[['#cf1f2b','#a3172a'],['#1c74b0','#14598a'],['#2f7550','#225a3d'],['#e8a21c','#c17f10'],['#6b4a9c','#523779'],['#2b3852','#1b2438'],['#17808c','#0f5f68'],['#c9467f','#9c3060'],['#e8731c','#b4540d'],['#7a8089','#5d6470'],['#8a5530','#683f22'],['#63b4e0','#4292bd']],CUT=['Short','Ponytail','Curly','Buzz','Long','Bun','Braids','Swept','Shaved'],EXTRA=['None','Glasses','Freckles','Headband','Earring','Head wrap'];
/* Depth comes from three things: each part is filtered for a lit edge and a shaded edge, round parts carry a
   light-to-dark wash, and folds and highlights are drawn on top. The filters live in index.html. */
const part=(body,f='part')=>body?`<g filter="url(#${f})">${body}</g>`:'';
const wash=(d,k='vol')=>`<path d="${d}" fill="url(#${k})"/>`;
const shape=(d,f,w)=>`<path d="${d}" fill="${f}"/>`+(w===false?'':wash(d,w||'vol'));
const line=(d,c,w,o=1,more='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" opacity="${o}" fill="none" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
function figure(k,g={},kid=false){
 const sk=SKIN[k.skin]||SKIN[1],hr=HAIR[k.hair]||HAIR[0],tp=TOP[k.top]||TOP[0],J=kid?0:Math.min(2,g.jacket|0),P=kid?0:Math.min(2,g.trousers|0),Ri=g.rifle|0;
 const worn=id=>kitColor(k,id==='cap'||id==='visor'||id==='ears'?'hat':id)||paint(id,g[id]|0),own=id=>!kid&&kitColor(k,id);
 const jk=own('jacket')||(J===2?worn('jacket'):[tp,['#d2ae72','#b28c52']][J]),tr=own('trousers')||(P===2?worn('trousers'):[['#3b5b8c','#2c4670'],['#c4a06a','#a5814e']][P]),arm=J===2?tp:jk;
 const INKS='#14213d',limb=(d,w,c,dk)=>line(d,dk,w+3)+line(d,c,w)+line(d,'#ffffff',w*.16,.2,` transform="translate(${-w*.2} ${-w*.22})"`);
 const bt=!kid&&g.boots,shoe=own('boots')||(bt?worn('boots'):['#eef1f3','#b8c2cc']),bh=bt?40:24,sole=bt?'#14213d':'#8896ad';
 const foot=(x,w)=>shape(`M${x} ${578-bh}h${w}v${bh*.45}l${bt?15:18} ${bh*.25}q9 4 8 ${bh*.3}h-${w+22}q-4-4-3-10z`,shoe[0])
  +`<path d="M${x-2} 578h${w+27}v7q0 4-5 4h-${w+18}q-5 0-4-5z" fill="${sole}"/>`+(bt?line(`M${x+w-8} ${583-bh}l14 4M${x+w-8} ${593-bh}l18 4M${x+w-8} ${603-bh}l20 3`,INKS,2.4,.8)+line(`M${x+4} ${582-bh}v${bh*.6}`,shoe[1],4):line(`M${x+w-6} 558l13 5M${x+w-4} 564l13 4`,'#8896ad',2.2));
 // legs: a back one in shadow, a front one with a knee
 const back='M146 336h54l-7 110-4 34-12 96h-40l5-94 1-40z',front='M190 335h56l5 108 3 36 5 98h-40l-8-98-6-36z';
 const legs=kid?shape('M146 330h97l5 112h-42l-8-60-10 60h-48z',tr[0])+shape('M152 440h38l-4 130h-26zM210 440h36l4 130h-26z',sk[0])
   :part(shape(back,tr[1])+line('M150 452q14 8 36 2M158 468q8 4 20 0',INKS,2,.28)+line('M172 345l-10 110',INKS,2,.2))
   +part(shape(front,tr[0])+line('M204 446q20 10 44 0M212 464q14 6 28-1M208 350q10 18 30 14',INKS,2,.3)+line('M222 368l8 70 6 36 6 92',INKS,2,.22)+line('M196 345q-2 40 6 90','#ffffff',5,.14))
   +(P===2?line('M148 345l-6 105-10 122M240 340l8 115 8 118',tp[0],7)+line('M151 345l-6 105-10 122M237 340l8 115 8 118','#fbfaf4',2,.8):P===1?`<path d="M143 448h48l-3 30h-46zM208 448h44l1 30h-42z" fill="#8a6a3a"/>`+line('M147 453h40M212 453h36','#c4a06a',2,.9,' stroke-dasharray="4 3"'):'')
   +`<path d="M146 332h100l1 15H145z" fill="${INKS}"/><rect x="214" y="333" width="16" height="13" rx="2" fill="#c3cbd2"/><rect x="218" y="337" width="8" height="5" fill="${INKS}"/>`;
 const feet=part(foot(132,38))+part(foot(211,38));
 // the trigger arm goes behind the body
 const farArm=part(limb('M140 196L90 258',33,arm[1],INKS+'55')+limb('M90 258L204 192',27,arm[1],INKS+'55')+line('M84 250q10 14 22 18',INKS,2,.35));
 const torsoD='M148 346Q136 262 112 208 110 172 140 166l30-4q20 6 42 0 26 8 26 38 4 70 6 146z';
 const torso=part(shape(torsoD,jk[0])+(J===2?'':shape('M206 164q30 8 32 36 4 70 6 146h-28q2-112-12-180z',jk[1],false))
  +line('M128 216q18 20 16 58M150 296q22 12 54 6M152 322q26 8 62 0M196 236q14 20 36 24',INKS,2.2,.22)+line('M132 184q18-14 44-12','#ffffff',6,.22)
  +(J===0?`<path d="M158 168q22 30 56-2l8 10q-30 34-68 4z" fill="${tp[1]}"/>`+line('M186 190l-3 34M200 190l5 30','#fbfaf4',2.6)+`<path d="M166 288h58l8 42h-74z" fill="${tp[1]}" opacity=".55"/>`+line('M150 342h94','#14213d',6,.2)
   :J===1?line('M176 172L190 344','#8a6a3a',3)+line('M182 172l14 172','#fbfaf4',1.6,.5,' stroke-dasharray="5 4"')+[212,250,288,326].map(y=>line(`M164 ${y}q18 3 38 0`,'#6b3b22',7)+`<rect x="188" y="${y-6}" width="11" height="12" rx="2" fill="#d5dbe0" stroke="#14213d" stroke-width="1.2"/>`).join('')+`<path d="M148 262q22-6 34 8l-4 34q-16 6-28-4z" fill="#c29a5e" opacity=".8"/>`
   :shape('M112 208Q110 172 140 166l24-2q8 90 20 182h-36q-10-90-36-138z',tp[0],false)+`<path d="M212 164q24 8 26 36 4 70 6 146h-22q0-100-10-182z" fill="${INKS}"/>`+line('M170 168l12 176M214 168q18 60 12 174','#fbfaf4',2,.6,' stroke-dasharray="5 4"')+[214,252,290,328].map(y=>line(`M174 ${y}q18 3 38 0`,INKS,8)+`<circle cx="208" cy="${y}" r="3" fill="#d5dbe0"/>`).join(''))
  +(!kid&&J>0?`<circle cx="212" cy="232" r="11" fill="${tp[0]}" stroke="#fbfaf4" stroke-width="2.5"/><circle cx="212" cy="232" r="4" fill="#fbfaf4"/>`:''));
 const badge=kid||!k.emblem?'':`<g transform="translate(196 244)"><circle r="13" fill="#fbfaf4" stroke="#14213d" stroke-width="2"/>${['',
  '<circle r="8" fill="#14213d"/><circle r="3.5" fill="#cf1f2b"/>','<path d="M0-9l2.6 6 6.4.6-5 4.2 1.6 6.2L0 4.6-5.6 8l1.6-6.2-5-4.2 6.4-.6z" fill="#f2b824" stroke="#a87a06"/>',
  '<path d="M-10 7L-2-7l4 7 3-4 6 11z" fill="#1c74b0"/>','<path d="M2-10l-8 12h5l-2 8 9-12h-5z" fill="#e8731c"/>','<path d="M0 8c-6-4-9-7-9-11a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 4-3 7-9 11z" fill="#cf1f2b"/>'][k.emblem]}</g>`;
 // head and face, looking down the sights
 const hair=[`<path d="M167 118Q152 64 208 62q36 2 34 34-20-10-36-2-6 14-14 12-6 16-14 22-8-4-11-10z" fill="${hr}"/>`,
  `<path d="M172 90Q128 96 134 172q14 14 24-4-2-36 24-48z" fill="${hr}"/><path d="M167 116Q154 64 208 62q36 2 34 34-20-10-36-2-8 12-16 10-4 16-14 24z" fill="${hr}"/><circle cx="166" cy="98" r="7" fill="${tp[0]}"/>`,
  `<g fill="${hr}">${[[172,112,14],[166,94,16],[174,76,17],[194,66,17],[214,66,16],[231,76,14],[238,90,9],[184,96,14],[182,118,10]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}"/>`).join('')}</g>`,
  `<path d="M169 116Q158 68 206 68q34 2 34 26-18-6-34 0-8 12-14 12-6 10-12 16z" fill="${hr}" opacity=".66"/>`,
  `<path d="M167 120Q150 62 208 62q36 2 34 34-20-12-36-2-12 12-14 34l-2 66q-22 14-44 2 14-34 15-80z" fill="${hr}"/>`+line('M172 120q-8 40-14 66M184 130q-2 34-6 58','#000',2,.22),
  `<circle cx="164" cy="84" r="18" fill="${hr}"/><path d="M167 118Q152 64 208 62q36 2 34 34-20-10-36-2-6 14-14 12-6 16-14 22-8-4-11-10z" fill="${hr}"/><circle cx="174" cy="92" r="5" fill="${tp[0]}"/>`,
  `<path d="M167 116Q154 64 208 62q36 2 34 34-20-10-36-2-8 12-16 10-4 16-14 24z" fill="${hr}"/>`+[[174,132],[169,146],[165,160],[162,174],[160,188]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="${10-i*.8}" ry="9" fill="${hr}" stroke="#00000040" stroke-width="1.5"/>`).join('')+`<circle cx="159" cy="200" r="5" fill="${tp[0]}"/>`,
  `<path d="M168 116Q146 60 204 50q48-4 56 40-24-20-50-10-6 14-22 14-6 18-20 22z" fill="${hr}"/>`,
  `<path d="M172 108Q168 72 205 72q30 0 33 22-20-12-36-4-14 4-30 18z" fill="${hr}" opacity=".28"/>`][k.cut]||'';
 const scarf=(k.extra|0)===5?`<path d="M166 122Q150 58 210 60q38 4 32 36-22-14-40-4-10 14-10 40l8 34q-22 12-40-2 8-20 6-42z" fill="${tp[0]}"/>`+line('M176 92q22-22 56-10',tp[1],3)+line('M174 130q4 20-4 40',tp[1],2.5):'';
 const chin=kid?'':['',`<path d="M194 138q12 8 30 6l14 2q2 12-4 16-10 6-22 4-14-4-18-28z" fill="${hr}" opacity=".3"/>`,
  `<path d="M192 130q8 12 28 10l18 3q3 4 0 7l1 6q-2 12-18 15-18 3-28-5-9-12-9-32z" fill="${hr}"/>`+line('M239 144q-6 2-12 0','#8a3a34',2.4,.8),
  `<path d="M224 138q10-8 22-1-4 7-12 2-4 3-10-1z" fill="${hr}"/>`][k.beard|0]||'';
 const neck=shape('M175 176l2-40h30l1 34q-14 10-33 6z',sk[1],false)+`<path d="M177 140q16 12 30 10v-14z" fill="#00000026"/>`;
 const head=part(shape('M170 118Q164 72 205 72q34 2 34 30l2 8 8 14-9 3q1 7-3 9l1 6q-1 12-18 14-18 3-30-4-18-10-20-34z',sk[0],'round')
  +`<path d="M192 147q22 6 38-4-4 12-20 13-10 1-18-9z" fill="${sk[1]}" opacity=".7"/>`
  +line('M238 143q-5 2-10 0','#8a3a34',2.4,.75)+line('M245 123q-4 3-8 1',sk[1],2.4)
  +`<ellipse cx="224" cy="108" rx="6.5" ry="4.2" fill="#fbfaf4"/><circle cx="226.5" cy="108" r="3.4" fill="${(EYES[k.eyes]||EYES[0])[0]}"/><circle cx="227.3" cy="108" r="1.7" fill="${INKS}"/><circle cx="225.6" cy="106.6" r="1" fill="#fff"/>`
  +line('M217 106q7-6 14-1','#14213d',2.6,.85)+line('M215 96q10-6 22-1',hr,4.2)+`<ellipse cx="214" cy="126" rx="10" ry="6" fill="#e0685a" opacity=".22"/>`
  +chin+(scarf||hair+line('M180 84q14-14 36-12','#ffffff',3,.28))
  +`<ellipse cx="192" cy="116" rx="7.5" ry="11" fill="${sk[0]}" stroke="${sk[1]}" stroke-width="2"/>`+line('M191 110q6 4 1 11',sk[1],2))
  +(kid?`<path d="M196 98h44q8 0 7 10t-10 10h-14q-8 0-9-9z" fill="#bfe3f4" opacity=".72" stroke="#14213d" stroke-width="3"/>`+line('M169 104l40 1','#ff7a1a',5)+line('M204 102q8-3 16 0','#fff',2,.8):'')
  +(['',`<circle cx="228" cy="108" r="11" fill="#bfe3f4" fill-opacity=".35" stroke="#14213d" stroke-width="2.6"/>`+line('M217 106L193 109',INKS,2.6)+line('M222 102q4-3 9-2','#fff',2,.9),'<g fill="#8a4a2a" opacity=".55"><circle cx="212" cy="124" r="1.6"/><circle cx="219" cy="128" r="1.6"/><circle cx="225" cy="123" r="1.6"/><circle cx="231" cy="127" r="1.6"/><circle cx="206" cy="129" r="1.6"/></g>',line('M169 102Q200 80 240 92',tp[1],9)+line('M172 98q28-18 62-8','#fff',2,.35),'<circle cx="193" cy="129" r="4" fill="none" stroke="#f2b824" stroke-width="2.4"/>'][k.extra|0]||'')
  +(!kid&&g.glasses&&(k.extra|0)!==1?`<circle cx="228" cy="108" r="11" fill="${worn('glasses')[0]}" fill-opacity=".4" stroke="#14213d" stroke-width="2.6"/>`+line('M217 106L193 109',INKS,2.6)+line('M222 102q4-3 9-2','#fff',2,.9):'')
  +(!kid&&g.cap&&!g.visor?part(shape('M167 96q4-32 39-32 31 2 35 26z',worn('cap')[0],'round')+`<path d="M236 82q20 0 30 10l-30 0z" fill="#14213d"/>`+line('M204 66q-6 14-6 30',INKS,1.6,.4)+`<circle cx="205" cy="65" r="3.5" fill="#14213d"/>`):'')
  +(!kid&&g.visor?part(shape('M166 98q2-34 41-34 32 2 36 28z',worn('visor')[0],'round')+`<path d="M236 84q22 2 30 12l-30-2z" fill="${worn('visor')[1]}"/><path d="M198 96h13v27h-13z" fill="#14213d"/>`+line('M174 88q22-18 54-10','#fff',3,.4)):'');
 // the rifle
 const glint=(d,w=2,o=.55)=>line(d,'#ffffff',w,o),metal=(x,y,w,h,f,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#tube)"/>`;
 const finish=own('rifle'),rc=finish||worn('rifle'),wood=finish||(Ri?['#b56a35','#7d4520']:['#8a5530','#5a3420']);
 const gun=kid?shape('M130 152l74-10 22 6 72-2v16l-46 4-6 26-18-2-2-22-28 2-62 26q-8 0-8-10z','#2b3852','tube')+metal(226,134,92,12,'#14213d')+metal(318,136,34,8,'#2b3852')+metal(350,134,16,12,'#ff7a1a')+`<path d="M250 116h8v18h-8zM334 122h6v14h-6zM262 166h18l4 30h-18z" fill="#14213d"/>`+glint('M230 137h84')
  :Ri<2?shape('M128 146l72-9q14 0 22 8l114-5 4 15-90 13q-10 18-22 20l-12-4q-4-12-16-12l-68 27q-6 0-6-8z',wood[0],'tube')+line('M140 156q40-12 84-6 50-2 106-8M142 170q30-12 62-10M236 160q40-2 88-10',wood[1],1.8,.75)+glint('M136 150l64-8q12 0 20 7l112-5',2,.35)
    +`<rect x="121" y="143" width="9" height="56" rx="4" fill="#14213d"/>`+metal(212,124,74,16,'#2b3852',4)+metal(280,126,168,9,Ri?'#4b5876':'#3a3f4d')+metal(284,138,Ri?126:96,9,Ri?'#c3cbd2':'#6b7488',4)+(Ri?`<path d="M160 128h46v10l-46 5z" fill="#14213d"/>`:line('M150 158l30-6M300 146l22-2',wood[1],3))
    +line('M236 142v12q0 8 10 8h10q8 0 8-8v-12M250 144q-6 8 2 12',INKS,3)+line('M236 118l10-5h14',INKS,4)+`<circle cx="262" cy="113" r="4" fill="#c3cbd2"/>`
  :`<path d="M118 138q-8 30 4 70h12v-70z" fill="#14213d"/>`+line('M121 146q-3 24 3 54','#8896ad',3)+metal(134,151,206,14,'#c3cbd2',3)+`<path d="M160 132h52q6 0 6 6v10h-58z" fill="${rc[0]}"/>`+wash('M160 132h52q6 0 6 6v10h-58z','round')
    +shape('M230 162h20l-5 36q-10 6-20 0z','#a9592a','round')+line('M231 174h15M229 182h15M228 190h14','#5a2f18',2)+shape('M262 163h78v14l-12 6h-58z',rc[0],'tube')+metal(212,124,76,19,'#2b3852',4)+metal(286,125,166,10,'#14213d')+[300,306,312].map(x=>`<rect x="${x}" y="127" width="2.5" height="6" fill="#4b5876"/>`).join('')
    +metal(286,138,140,13,'#e3e8ec',6)+`<circle cx="426" cy="145" r="6.5" fill="${tp[1]}"/><circle cx="426" cy="145" r="3.5" fill="#fbfaf4"/>`+line('M426 145l2-2.5',INKS,1.2)
    +line('M236 144v12q0 8 10 8h8q10 0 10-10v-10M250 145q-6 8 2 12',INKS,3)+line('M236 118l10-6h16',INKS,4)+`<circle cx="264" cy="112" r="4.5" fill="#c3cbd2"/>`+glint('M216 128h66M290 127.5h156M164 135h44');
 const sg=Math.min(2,g.sights|0),ep=g.ears|0;
 const ears=kid||!ep?'':ep<2?`<circle cx="192" cy="116" r="6" fill="#ff7a1a"/><circle cx="190" cy="114" r="2" fill="#fff" opacity=".6"/>`:line('M186 106Q182 68 210 66',INKS,6)+part(`<rect x="180" y="101" width="24" height="32" rx="11" fill="${worn('ears')[0]}" stroke="#14213d" stroke-width="2.6"/>`+wash('M191 101a11 11 0 0 1 13 11v10a11 11 0 0 1-24 0v-10a11 11 0 0 1 11-11z','round')+line('M186 110q2-6 8-6','#fff',3,.6));
 const sights=kid?'':metal(246,102-sg*2,10+sg*5,24,'#14213d',3)+`<circle cx="247" cy="109" r="${5+sg*2.5}" fill="#14213d"/><circle cx="245.5" cy="107.5" r="${2+sg}" fill="#4a78b8" opacity=".8"/>`+metal(432,108-sg,12+sg*3,18,'#14213d')+`<path d="M246 126h12v3h-12zM432 126h14v3h-14z" fill="#14213d"/>`;
 const glove=!kid&&g.glove,hand=glove?worn('glove'):sk;
 const extras=kid?'':(g.barrel?metal(Ri<2?434:440,Ri<2?124:132,8+Math.min(3,g.barrel)*6,Ri<2?13:16,worn('barrel')[0],3)+line(`M${Ri<2?439:445} ${Ri<2?125:133}v${Ri<2?11:14}M${Ri<2?445:451} ${Ri<2?125:133}v${Ri<2?11:14}`,INKS,1.6):'')+(g.sights?`<path d="M250 ${102-sg*2}h${6+sg*5}v5h-${6+sg*5}zM434 ${108-sg}h${8+sg*3}v5h-${8+sg*3}z" fill="${worn('sights')[0]}"/>`:'');
 const sling=!kid&&g.sling?line('M330 172Q300 252 248 300',g.sling===2?'#5a3420':worn('sling')[1],9)+line('M330 172Q300 252 248 300',g.sling===2?'#8a5a30':worn('sling')[0],6)+line('M326 176q-28 72-72 116','#fbfaf4',1.4,.45,' stroke-dasharray="4 4"'):'';
 // the support arm: elbow to hip, hand under the fore-end
 const nearArm=part(limb('M212 192L248 298',35,arm[0],INKS+'40')+limb('M248 298L282 196',28,arm[0],INKS+'40')+line('M232 236q14 8 26 2M236 284q12 12 28 4',INKS,2.2,.3)+(J?line('M214 194l30 92','#fbfaf4',1.6,.45,' stroke-dasharray="5 4"'):`<path d="M268 224l14 6-5 12-14-5z" fill="${tp[1]}"/>`)
   +(J===1?`<circle cx="248" cy="297" r="15" fill="#8a6a3a"/>`:J===2?`<circle cx="248" cy="297" r="15" fill="${tp[1]}"/>`:''));
 const grip=part(`<ellipse cx="226" cy="181" rx="13" ry="15" fill="${glove&&kid?hand[0]:sk[0]}"/>`+line('M230 172q10 2 12 10M230 182q9 2 10 9',sk[1],2.2));
 const support=part(shape(`M${kid?262:266} 164q2-14 14-14h${glove?18:12}q12 6 4 20l-8 18q-14 8-22-4z`,hand[0],'round')+line(`M${glove?290:284} 156q8 4 3 12M${glove?286:280} 166q8 3 3 10M282 175q6 3 2 8`,glove?hand[1]:sk[1],2.2)+(glove?line('M264 188q12 6 22-2',INKS,5,.7):''));
 return `<svg viewBox="${kid?'56 150 316 446':'56 42 404 556'}" role="img" aria-label="${kid?'A child in safety glasses aiming an airsoft rifle':'Your shooter standing at the line'}"><ellipse cx="200" cy="589" rx="124" ry="10" fill="url(#ground)"/><ellipse cx="152" cy="589" rx="36" ry="4" fill="#14213d" opacity=".3"/><ellipse cx="236" cy="589" rx="40" ry="4" fill="#14213d" opacity=".3"/><g transform="${k.hand?`translate(${kid?428:516} 0) scale(-1 1) `:''}translate(0 589) scale(1 ${[1,1.03,.95][k.height|0]||1}) translate(0 -589)"><g${kid?' transform="translate(68 206) scale(.655)"':''}>
 ${legs}${feet}${farArm}${torso}${badge}${kid?`<g transform="translate(204 152) scale(1.3) translate(-204 -152)">${neck}${head}</g>`:neck+head+ears}${part(sights+gun+extras,'thin')}${grip}${sling}${nearArm}${support}</g></g></svg>`;
}

/* ---------- Line icons, club crests and coach portraits ---------- */
const ICON={
 world:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3q5 4 5 9t-5 9q-5-4-5-9t5-9',
 bench:'M4 7h16M4 17h16M8 4v6M15 14v6',vs:'M4 4l7 8-7 8M20 4l-7 8 7 8',intel:'M12 3a6 6 0 0 0-3 11v3h6v-3a6 6 0 0 0-3-11M9 20h6',charm:'M12 20C5 15 3 12 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 6-9 11z',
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
 work:'M3 8h18v12H3zM9 8V4h6v4M3 13h18',rest:'M19 15A8 8 0 0 1 9 5a8 8 0 1 0 10 10z',peak:'M2 20L9 7l4 7 3-4 6 10z',lesson:'M4 4h16v12H4zM8 20l4-4 4 4M8 9h8M8 12h5'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]||''}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const crest=([a,b],mark)=>`<svg class="crest" viewBox="0 0 48 56" aria-hidden="true"><path d="M3 3h42v26q0 17-21 24Q3 46 3 29z" fill="${a}"/><path d="M3 34L17 18l7 9 6-7 15 16q-6 12-21 17Q9 48 3 34z" fill="${b}"/><circle cx="24" cy="12" r="5" fill="#fbfaf4"/><path d="M3 3h42v26q0 17-21 24Q3 46 3 29z" fill="none" stroke="#14213d" stroke-width="3"/></svg>`;
const portrait=([skin,hair,top,style])=>{const sk=SKIN[skin],hr=HAIR[hair],tp=TOP[top];return `<svg class="face" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="3" fill="#bfe0f0"/><rect width="64" height="64" rx="3" fill="url(#sheen)"/><path d="M0 44L18 26l12 12 12-16 22 22v20H0z" fill="#8dbcda"/><path d="M10 64q2-20 22-20t22 20z" fill="${tp[0]}"/><path d="M27 36h10v12H27z" fill="${sk[1]}"/>${style===1?`<path d="M17 28q0-20 15-20t15 20v16H17z" fill="${hr}"/>`:''}<ellipse cx="32" cy="29" rx="12" ry="14" fill="${sk[0]}"/><path d="${style===2?'M20 24q1-13 12-13t12 13q-12-7-24 0z':style===1?'M20 26q2-14 12-14t12 14q-8-2-12-8-4 7-12 8z':'M19 27q-1-17 14-17 12 1 12 15-6-6-14-6-7 0-12 8z'}" fill="${hr}"/><circle cx="27" cy="29" r="1.7" fill="#14213d"/><circle cx="37" cy="29" r="1.7" fill="#14213d"/><path d="M27 36q5 3 10 0" stroke="#14213d" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`};
