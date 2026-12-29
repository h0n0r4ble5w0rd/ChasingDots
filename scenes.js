// What changes from one day to the next at the same place: weather, and who and what has turned up

const sceneHash=s=>{let a=2166136261;for(let i=0;i<s.length;i++)a=Math.imul(a^s.charCodeAt(i),16777619);return a>>>0};
// a match keeps its look all day; the menus change week by week
function sceneSeed(){
 const c=typeof C!=='undefined'?C:null;
 return sceneHash((scr==='play'?[stage?.name,stage?.land,c?.season,c?.day]:['menu',c?.season,c?.week]).join('|'))}
const DRY=['desert','gulf','savanna','oceania','cape','pampas'];
let weatherNow='clear';
function weatherFor(id,seed,winter){
 const L=winter?['clear','cloud','snow','snow','mist']:DRY.includes(id)?['clear','clear','clear','haze','cloud']:['clear','clear','cloud','cloud','overcast','rain','mist'];
 return L[seed%L.length]}

/* ---------- Outdoors ---------- */
function skyWeather(c,w,W,H,hy,s,r){
 const wash=(y0,y1,a,b)=>{c.fillStyle=grad(c,y0,y1,a,b);c.fillRect(0,y0,W,y1-y0)};
 const bank=(y,k,f)=>{c.fillStyle=f;for(let i=0;i<7;i++){const x=r()*W,u=s*(.07+r()*.07)*k;c.beginPath();for(const [dx,dy,q] of [[-1,.1,.6],[0,-.25,.85],[.9,.15,.55],[0,.25,.9]])c.ellipse(x+dx*u,y+dy*u*.5+r()*4,u*q,u*q*.42,0,0,TAU);c.fill()}};
 if(w==='cloud')bank(hy*.24,1,'#ffffffb0');
 if(w==='overcast'||w==='rain'){wash(0,hy,w==='rain'?'#47546bd0':'#7d8a9cb8','#9aa5b220');bank(hy*.14,1.6,w==='rain'?'#66728866':'#c3ccd466');bank(hy*.3,1.1,w==='rain'?'#5b677d55':'#b4bec855');wash(hy,H,'#3b4a5a14','#3b4a5a30')}
 if(w==='mist'){wash(hy-s*.2,hy+10,'#ffffff00','#eef2f4c8');wash(hy+10,hy+s*.12,'#eef2f4c8','#eef2f400')}
 if(w==='haze'){wash(0,hy+14,'#e3a95a30','#f0c98a80');wash(hy,H,'#f0c98a26','#f0c98a00')}
 if(w==='snow'){wash(0,hy,'#8a96a680','#dfe6ee40')}
}
// one small figure: someone watching, or passing through
function person(c,x,y,h,coat,r){
 oval(c,x,y,h*.22,h*.05,'#00000028');box(c,x-h*.11,y-h*.38,h*.09,h*.38,'#2a303a');box(c,x+h*.02,y-h*.38,h*.09,h*.38,'#2a303a');
 c.fillStyle=coat;c.beginPath();c.roundRect(x-h*.17,y-h*.76,h*.34,h*.42,h*.1);c.fill();
 disk(c,x,y-h*.86,h*.12,['#f6d3b3','#c68a5b','#8f5a37','#e8b88c'][Math.floor(r()*4)]);
 if(r()<.4){c.fillStyle=coat;c.beginPath();c.arc(x,y-h*.9,h*.13,Math.PI,TAU);c.fill()}}
const COATS=['#a4343c','#336c9e','#48704f','#cfa43a','#5c4a7a','#cf7330','#e9e7e0'];
const PROPS={
 birds(c,{W,hy,s,r}){c.strokeStyle='#1c2334aa';c.lineWidth=Math.max(1,s*.0022);const x=W*(.12+r()*.7),y=hy*(.18+r()*.3);
  for(let i=0;i<5+Math.floor(r()*5);i++){const a=x+i*s*.022+r()*8,b=y+Math.abs(i-3)*s*.008+r()*5,w=s*.008;c.beginPath();c.moveTo(a-w,b-w*.4);c.quadraticCurveTo(a-w*.4,b-w*.7,a,b);c.quadraticCurveTo(a+w*.4,b-w*.7,a+w,b-w*.4);c.stroke()}},
 balloon(c,{W,hy,s,r}){const x=W*(r()<.5?.12+r()*.14:.74+r()*.14),y=hy*(.2+r()*.22),u=s*.028,col=COATS[Math.floor(r()*6)];
  oval(c,x,y,u,u*1.16,col);oval(c,x,y,u*.42,u*1.16,'#fbfaf4');c.strokeStyle='#1c233488';c.lineWidth=1;c.beginPath();c.moveTo(x-u*.55,y+u*.95);c.lineTo(x-u*.18,y+u*1.7);c.moveTo(x+u*.55,y+u*.95);c.lineTo(x+u*.18,y+u*1.7);c.stroke();box(c,x-u*.22,y+u*1.7,u*.44,u*.34,'#80502f')},
 tents(c,{W,H,hy,s,r,side,a,b}){for(let i=0;i<2;i++){const x=W/2+side*(W*(.25+i*.095)),y=hy+H*.075+i*5,u=s*(.045+r()*.008);
   box(c,x-u,y-u*.9,u*.07,u*.9,'#d3d8dc');box(c,x+u*.93,y-u*.9,u*.07,u*.9,'#d3d8dc');box(c,x-u*.9,y-u*.34,u*1.8,u*.09,'#80502f');
   poly(c,[[x-u*1.18,y-u*.86],[x,y-u*1.6],[x+u*1.18,y-u*.86]],i?b:a);poly(c,[[x,y-u*1.6],[x+u*1.18,y-u*.86],[x+u*.3,y-u*.86]],'#0002')}},
 crowd(c,{W,H,hy,s,r,side,final}){const n=final?16:7,h=s*.055,x0=W/2+side*W*.2,x1=W/2+side*W*.46,y=hy+H*.085;
  for(let i=0;i<n;i++){const u=(i+r()*.6)/n;person(c,lerp(x0,x1,u),y+r()*h*.35-h*.2,h*(.85+r()*.25),COATS[Math.floor(r()*COATS.length)],r)}
  c.strokeStyle='#fbfaf4';c.lineWidth=2;c.beginPath();c.moveTo(x0,y+h*.12);c.lineTo(x1,y+h*.12);c.stroke();for(let i=0;i<=4;i++)pole(c,lerp(x0,x1,i/4),y+h*.24,y-h*.16,3)},
 bales(c,{W,H,hy,s,r,side}){const u=s*.034,x=W/2+side*W*(.2+r()*.06),y=hy+H*.1;for(const [dx,dy] of [[0,0],[1.08,0],[.54,-.62]]){const X=x+dx*u*side,Y=y+dy*u;c.fillStyle='#d9b056';c.beginPath();c.roundRect(X-u*.5,Y-u*.6,u,u*.6,u*.1);c.fill();box(c,X-u*.28,Y-u*.6,u*.06,u*.6,'#a8812f');box(c,X+u*.22,Y-u*.6,u*.06,u*.6,'#a8812f')}},
 van(c,{W,H,hy,s,r,side,a}){const u=s*.06,x=W/2+side*W*(.34+r()*.06),y=hy+H*.07;c.fillStyle='#fbfaf4';c.beginPath();c.roundRect(x-u,y-u*.95,u*1.55,u*.8,u*.12);c.fill();c.beginPath();c.roundRect(x+u*.5,y-u*.68,u*.55,u*.53,u*.14);c.fill();
  box(c,x-u,y-u*.52,u*2.05,u*.13,a);box(c,x+u*.64,y-u*.6,u*.28,u*.2,'#336c9e');for(const d of [-.55,.66]){disk(c,x+d*u,y-u*.12,u*.19,'#1c2334');disk(c,x+d*u,y-u*.12,u*.08,'#d3d8dc')}},
 bunting(c,{W,H,hy,s,side,a,b}){const x0=W/2+side*W*.18,x1=W/2+side*W*.48,y=hy+H*.02-s*.05;pole(c,x0,y+s*.075,y,3);pole(c,x1,y+s*.075,y-s*.012,3);
  for(let i=0;i<14;i++){const u=(i+.5)/14,x=lerp(x0,x1,u),Y=y+Math.sin(u*Math.PI)*s*.018,w=s*.008;poly(c,[[x-w,Y],[x+w,Y],[x,Y+w*2.1]],i%3===0?a:i%3===1?b:'#fbfaf4')}},
 deer(c,{W,H,hy,s,r,side}){const u=s*.03,x=W/2+side*W*(.24+r()*.16),y=hy+H*.045;c.strokeStyle='#80502f';c.lineWidth=u*.11;c.beginPath();for(const d of [-.4,-.22,.22,.4]){c.moveTo(x+d*u,y-u*.45);c.lineTo(x+d*u*1.15,y)}c.stroke();
  oval(c,x,y-u*.55,u*.55,u*.24,'#a9703f');c.lineWidth=u*.2;c.beginPath();c.moveTo(x-side*u*.42,y-u*.6);c.lineTo(x-side*u*.7,y-u*1.05);c.stroke();oval(c,x-side*u*.76,y-u*1.1,u*.2,u*.12,'#a9703f');oval(c,x+side*u*.5,y-u*.6,u*.09,u*.1,'#fbfaf4')}
};
function dressOutdoor(c,{id,W,H,hy,s,winter,match,final}){
 const seed=sceneSeed(),r=rng(seed%99991+1),w=weatherNow=weatherFor(id,seed>>>3,winter),[a,b]=(LANDS[id]||LANDS.alps).accent;
 skyWeather(c,w,W,H,hy,s,r);
 const fair=w==='clear'||w==='cloud'||w==='haze';
 // two or three things, never the same pair of sides
 const pool=[...(fair?['birds','balloon','bunting']:['birds']),'bales','van',...(match?['tents','tents','van']:['deer'])],picked=shuffled([...new Set(pool)],r).slice(0,2);
 if(match&&(final||r()<.65))picked.push('crowd');
 let side=r()<.5?-1:1;
 for(const k of picked){PROPS[k](c,{W,H,hy,s,r,side,a,b,final});side=-side}
}
// rain and snow fall over everything, unless the device asks for less movement
function drawWeather(c,t){
 if(calm.matches||frontRow||lineUp.length||weatherNow!=='rain'&&weatherNow!=='snow')return;
 const snow=weatherNow==='snow',n=snow?70:90;
 if(snow){c.fillStyle='#ffffffcc';for(let i=0;i<n;i++){const x=(i*137.5+Math.sin(t*.7+i)*14)%W,y=(i*89.3+t*(28+i%5*7))%H;c.beginPath();c.arc((x+W)%W,y,1+i%3*.6,0,TAU);c.fill()}return}
 c.strokeStyle='#dbe6f06e';c.lineWidth=1;c.beginPath();for(let i=0;i<n;i++){const x=(i*151.7-t*90)%W,y=(i*97.1+t*(520+i%6*40))%H,X=(x+W)%W;c.moveTo(X,y);c.lineTo(X-3,y+13)}c.stroke()}

/* ---------- Indoors ---------- */
const WASHES=[null,'#2a6f9f1f','#8a2f1c17','#2f75501f','#5c4a7a1c','#e8a21c17'];
function dressHall(c,v,{cx,T,B,L,R,W,H,bh},land,seed){
 const r=rng(seed%99991+7),wash=WASHES[seed%WASHES.length],[a,b]=(LANDS[land]||LANDS.alps).accent;
 if(wash){c.fillStyle=wash;c.fillRect(L,T,R-L,B-T)}
 // a clock and a notice board on the near walls
 const side=r()<.5?-1:1,at=k=>cx+side*((R-cx)+(W/2-(R-cx))*k),u=Math.max(9,bh*.13),ky=H*.17;
 if(Math.abs(at(.4)-cx)<W/2){disk(c,at(.4),ky,u,'#1c2334');disk(c,at(.4),ky,u*.82,'#fbfaf4');c.strokeStyle='#1c2334';c.lineWidth=Math.max(1,u*.1);c.beginPath();const h=r()*TAU;c.moveTo(at(.4),ky);c.lineTo(at(.4)+Math.cos(h)*u*.45,ky+Math.sin(h)*u*.45);c.moveTo(at(.4),ky);c.lineTo(at(.4),ky-u*.66);c.stroke()}
 const nx=cx-side*((R-cx)+(W/2-(R-cx))*.42),nw=u*2.8;
 box(c,nx-nw/2,ky-u,nw,u*2,'#80502f');box(c,nx-nw/2+3,ky-u+3,nw-6,u*2-6,'#c9a06a');for(let i=0;i<5;i++)box(c,nx-nw/2+6+i*(nw-12)/5,ky-u*.55+r()*u*.5,(nw-18)/6,u*(.5+r()*.4),['#fbfaf4',a,'#fbfaf4',b,'#ffd45e'][i]);
 // plants, a kit table or a row of cases against the back wall
 const corner=r()<.5?L:R,other=corner===L?R:L,dir=corner===L?1:-1,k=bh*.3;
 const plant=x=>{box(c,x-k*.16,B-k*.28,k*.32,k*.28,'#80502f');for(const [dx,dy,q] of [[-.14,-.46,.17],[.14,-.5,.16],[0,-.66,.19]])disk(c,x+dx*k,B+dy*k,q*k,'#48704f')};
 if(r()<.6)plant(corner+dir*k*.35);
 const pick=Math.floor(r()*3),x=other-dir*k*1.3;
 if(pick===0){box(c,x-k*.8,B-k*.42,k*1.6,k*.08,'#80502f');box(c,x-k*.7,B-k*.34,k*.08,k*.34,'#2a303a');box(c,x+k*.62,B-k*.34,k*.08,k*.34,'#2a303a');for(let i=0;i<3;i++){box(c,x-k*.6+i*k*.45,B-k*.64,k*.2,k*.22,COATS[(seed+i)%6]);box(c,x-k*.55+i*k*.45,B-k*.7,k*.1,k*.07,'#d3d8dc')}}
 if(pick===1)for(let i=0;i<3;i++){c.fillStyle=COATS[(seed>>>4)+i&3];c.beginPath();c.roundRect(x-k*.8+i*k*.56,B-k*.3,k*.5,k*.3,k*.05);c.fill();box(c,x-k*.64+i*k*.56,B-k*.36,k*.18,k*.07,'#1c2334')}
 if(pick===2){plant(x);plant(x+dir*k*.7)}
 // people who came to watch, along the side walls
 if(!v.crowd&&r()<.55){const s=r()<.5?-1:1;for(let i=0;i<6;i++){const q=i/6,px=cx+s*((R-cx)*1.08+i*(R-cx)*.13),py=B+q*(H-B)*.28,h=bh*(.42+q*.2);if(Math.abs(px-cx)<W/2)person(c,px,py,h,COATS[Math.floor(r()*COATS.length)],r)}}
}
