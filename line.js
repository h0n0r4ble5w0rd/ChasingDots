// The firing line: who is beside you. Each one is a shooter in the match, seen from behind in their own lane,
// aiming down range at their own target, and firing when their own shot goes in

const surname=n=>{const i=n.indexOf(' ');return i<0?n:n.slice(i+1)};
const LINECOLS=['#b8333f','#2f6f9f','#2f7550','#6b4a9c','#c4671c','#0d727d','#8a5a2b','#4b5876','#a3387a','#566b2f'];
const SPOTS=[-1,1,-2,2]; // near left, near right, far left, far right

// how someone looks stays with their name
function lookFor(name){const r=seeded('line-look',name);
 return {col:LINECOLS[Math.floor(r()*LINECOLS.length)],skin:['#f6d3b3','#e8b88c','#c68a5b','#8f5a37'][Math.floor(r()*4)],hair:['#1d1a22','#3a2418','#5a3420','#b9652f','#d8b36a'][Math.floor(r()*5)],
  cut:Math.floor(r()*5),muffs:r()<.45?['#a4343c','#2a303a','#d3d8dc','#cfa43a','#2f6f9f'][Math.floor(r()*5)]:'',lefty:r()<.12,stock:['#7d4f32','#2f6f9f','#a4343c','#5c646f','#2a303a'][Math.floor(r()*5)],legs:['#2a303a','#2c4670','#1d2233'][Math.floor(r()*3)]}}

// what a shooter is doing t seconds in: shots fired, how long since the last, and what it scored
const firing=(o,dp)=>t=>{const k=firedBy(o,t);return {k,since:k?t-o.at[k-1]:1e9,v:k&&dp!=null?o.q[k-1].toFixed(dp):'',done:k>=o.at.length}};

/* Teammates stand closest, then anyone else in the match. Seeded by the meet, so the same day gives the same line.
   Clubs have no shooters of their own to name, so they stand in under the town they shoot for */
function lineFor(ev,mates,field,clubs=[],dp=scoreDp()){
 const r=seeded(worldSeed(),'line',C.season,ev.day??C.day,ev.name),mix=L=>shuffled(L,r),ours=onTeam()&&clubOf(C.team).col[0];
 const who=[...mix(mates).map(o=>({name:o.n,mate:1,state:firing(o,dp)})),...mix(field.filter(o=>!o.mate)).map(o=>({name:o.n,state:firing(o,dp)})),
  ...mix(clubs).map(o=>({name:o.n,bib:o.n.split(/[ ,]/)[0],club:1,state:firing(o,null)}))].slice(0,4);
 const total=1+mates.length+field.filter(o=>!o.mate).length+clubs.length;
 return spotted(who,total,r,ours)}
function spotted(who,total,r,ours){
 const lane=total>4?3+Math.floor(r()*(total-4)):3;
 return {lane,total,who:who.map((q,i)=>({...lookFor(q.name),bib:surname(q.name),...q,...(q.mate&&ours?{col:ours}:{}),at:SPOTS[i],lane:lane+SPOTS[i]}))}}
// practice has nobody to beat: clubmates, or whoever else is in tonight, shooting when they like
function idleLine(){
 const squad=(typeof C!=='undefined'&&C?.squad)||[];
 return {idle:1,who:SPOTS.map((at,i)=>{const m=squad[i],name=m?m.n:`club${i}`,every=8+i*1.9,ph=2.5+i*3.7;
  return {...lookFor(name),bib:m?surname(m.n):'',at,lane:3+at,state:(_,now_)=>{const u=now_+ph;return {k:Math.floor(u/every),since:u%every,v:'',done:false}}}})}}

/* ---------- Drawing one shooter ---------- */
// in units a hundredth of their height, feet at 0,0. side: -1 left of you, 1 right. The barrel always leans
// towards the middle of the far wall, which is where down range is from where you stand
const aimAlong=side=>{const x=-side*.4,n=Math.hypot(x,1);return [x/n,-1/n]};
function lineRifle(g,q,bx,by,dx,dy){
 const at=(t,off=0)=>[bx+dx*t-dy*off,by+dy*t+dx*off],bar=(a,b,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()};
 bar(at(-1,-3),at(-1,3),2.8,'#14213d');
 bar(at(0),at(11),6.6,'#14213d');bar(at(0),at(11),4.8,q.stock);
 bar(at(10),at(20),5,'#14213d');bar(at(10),at(20),3.4,'#4a525e');
 bar(at(18,2.8),at(31,2.8),3.8,'#14213d');bar(at(18,2.8),at(31,2.8),2.2,'#d3d8dc');
 bar(at(19),at(42),2.8,'#14213d');bar(at(20),at(41),1,'#8896ad');
 bar(at(13,-2),at(13,-5),2.2,'#14213d');
 const [sx,sy]=at(42,-2);g.strokeStyle='#14213d';g.lineWidth=1.5;g.beginPath();g.arc(sx,sy,2.3,0,TAU);g.stroke()}
// how the discipline is shot: lying down, down low, or on your feet
const stanceOf=()=>cls().stance===0?'prone':cls().stance===1||cls().kind==='field'?'low':'stand';
const HELD={stand:{bx:11,by:-76,muzzle:44,far:57},low:{bx:9,by:-56,muzzle:44,far:57},prone:{bx:5,by:-54,muzzle:36,far:50}};
function lineBody(g,q,pose,side,how){
 const m=q.lefty?-1:1,X=v=>v*m,[dx,dy]=aimAlong(side),H_=HELD[how];
 const shape=(pts,fill,edge)=>{g.beginPath();pts.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](X(x),y));g.closePath();g.fillStyle=fill;g.fill();if(edge){g.strokeStyle='#14213d';g.lineWidth=1.1;g.lineJoin='round';g.stroke()}};
 const limb=(pts,w,fill)=>{g.lineCap=g.lineJoin='round';for(const [col,k] of [['#14213d',w+2.2],[fill,w]]){g.beginPath();pts.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](X(x),y));g.strokeStyle=col;g.lineWidth=k;g.stroke()}};
 const dot=(x,y,r,fill)=>{g.fillStyle=fill;g.beginPath();g.arc(X(x),y,r,0,TAU);g.fill()};
 const rifle=()=>lineRifle(g,q,X(H_.bx),H_.by,dx,dy);
 // the name and lane number on the back, as at a real meet
 const bib=top=>{g.fillStyle='#fbfaf4';g.fillRect(-11.5,top,23,18);g.fillStyle='#14213d';g.textAlign='center';g.textBaseline='middle';
  if(q.bib){g.font='800 6px Archivo,Arial';const w=g.measureText(q.bib).width;g.font=`800 ${Math.min(6,6*21/w)}px Archivo,Arial`;g.fillText(q.bib,0,top+4)}
  g.font=`800 ${q.bib?8.5:11}px Archivo,Arial`;g.fillText(q.lane,0,top+(q.bib?12.5:9))};
 const head=(hx,hy)=>{
  shape([[hx-3.6,hy+4],[hx+3.6,hy+4],[hx+3,hy+10],[hx-3,hy+10]],q.skin);
  dot(hx-7.2,hy+1,2.1,q.skin);dot(hx+7.2,hy+1,2.1,q.skin);
  g.fillStyle=q.hair;g.strokeStyle='#14213d';g.lineWidth=1.1;g.beginPath();g.ellipse(X(hx),hy,7.4,8.4,0,0,TAU);g.fill();g.stroke();
  if(q.cut===1)dot(hx,hy+3.5,4,q.hair);
  if(q.cut===2)shape([[hx-3,hy+4],[hx+3,hy+4],[hx+1,hy+19],[hx-3,hy+17]],q.hair,1);
  if(q.cut===3)shape([[hx-7,hy],[hx+7,hy],[hx+8,hy+13],[hx-8,hy+13]],q.hair);
  if(q.cut===4){g.fillStyle=q.col;g.beginPath();g.arc(X(hx),hy-1,8,Math.PI,TAU);g.fill();g.fillStyle='#14213d';g.fillRect(X(hx)-4,hy-2.2,8,2)}
  if(q.muffs){g.strokeStyle=q.muffs;g.lineWidth=2.4;g.beginPath();g.arc(X(hx),hy,9,Math.PI*1.08,Math.PI*1.92);g.stroke();for(const s of [-1,1]){g.fillStyle=q.muffs;g.beginPath();g.roundRect(X(hx)+s*8.6-2.4,hy-3,4.8,8,2);g.fill()}}};
 const torso=(hip,sh)=>{shape([[-12,hip],[12,hip],[14,hip-12],[17,sh+7],[10,sh],[-10,sh],[-17,sh+7],[-14,hip-12]],q.col,1);
  shape([[6,hip-1],[11.5,hip-1],[13.2,hip-12],[16,sh+7],[10,sh+1],[8,sh+17]],'#00000026');shape([[-16,sh+7],[-13,hip-12],[-11.5,hip-1],[-8,hip-1],[-10,sh+17],[-11,sh+3]],'#ffffff24')};
 if(how==='prone'){ // seen from the feet: soles, legs, the back, then the head down behind the sight
  limb([[-5,-28],[-11,-15],[-14,-6]],8,q.legs);limb([[5,-28],[9,-15],[11,-6]],8,q.legs);
  for(const [x,y] of [[-14.5,-4],[11.5,-4]]){dot(x,y,5.2,'#14213d');dot(x,y,3.4,'#4a525e')}
  rifle();limb([[-12,-48],[-21,-42],[-3,-58]],7,q.col);limb([[12,-48],[20,-41],[7,-57]],7,q.col);
  torso(-26,-54);shape([[-12,-28],[12,-28],[12,-25],[-12,-25]],'#14213d');bib(-48);head(3,-60);return}
 if(how==='low'){ // one knee up, sat back on the other heel
  limb([[-5,-28],[-20,-24],[-17,-5]],9.5,q.legs);limb([[5,-28],[17,-9],[2,-4]],9.5,q.legs);
  for(const [x,w] of [[-22,11],[-4,12]])shape([[x,-6],[x+w,-6],[x+w+1,0],[x-1,0]],'#2a303a',1);
  rifle();limb([[-13,-52],[-21,-30],[-2,-48]],8,q.col);torso(-24,-58);bib(-52);head(4,-65);limb([[13,-52],[23,-42],[13,-55]],7.5,q.col);dot(12.5,-56,3,q.skin);return}
 limb([[-7,-47],[-11,-26],[-13,-6]],9,q.legs);limb([[7,-47],[11,-26],[13,-6]],9,q.legs);
 for(const s of [-1,1])shape([[s*8,-7],[s*19,-7],[s*20,0],[s*7,0]],'#2a303a',1);
 // the rifle is down range of them, so the body covers the near end of it
 if(pose==='aim')rifle();
 if(pose==='rest'){const n=Math.hypot(side*.9,.5),ax=-side*.9/n,ay=-.5/n;limb([[21,-44],[17,0]],2,'#8896ad');limb([[21,-44],[28,0]],2,'#8896ad');lineRifle(g,q,X(16),-49,ax,ay)}
 // left arm, the elbow down against the hip
 limb(pose==='aim'?[[-14,-72],[-19,-55],[-6,-62]]:[[-14,-72],[-18,-59],[-17,-46]],8,q.col);
 torso(-46,-79);shape([[-12.3,-50],[12.3,-50],[12,-46],[-12,-46]],'#14213d');
 bib(-73);
 // the head, laid on the stock when aiming
 head(pose==='aim'?4.5:0,pose==='aim'?-86.5:-88.5);
 // trigger arm, out to the side
 if(pose==='out'){limb([[14,-72],[21,-58],[22,-46]],7.5,q.col);lineRifle(g,q,X(23),-34,0,-1);dot(22,-45,3,q.skin)}
 else{limb(pose==='aim'?[[14,-72],[25,-63],[15,-76]]:[[14,-72],[20,-59],[16,-50]],7.5,q.col);dot(pose==='aim'?14.5:16,pose==='aim'?-77:-49,3,q.skin)}}
function lineSprite(q,pose,side,k,D,how){
 const key=`${how}:${pose}:${side}:${k.toFixed(2)}:${D}`;q.spr=q.spr||{};if(q.spr[key])return q.spr[key];
 const cv=document.createElement('canvas');cv.width=Math.ceil(100*k*D);cv.height=Math.ceil(132*k*D);
 const g=cv.getContext('2d');g.setTransform(D*k,0,0,D*k,50*k*D,126*k*D);lineBody(g,q,pose,side,how);return q.spr[key]=cv}

/* A shooter, their mat and their own target, with feet at x,y. p: what they're doing */
function drawShooter(c,q,x,y,k,p,t,side,dense=D,how='stand'){
 // down after the shot to reload, then up again; a finalist who has fired waits for the rest
 const still=calm.matches,pose=p.out?'out':p.since>.9&&(p.since<3.4||p.done||p.rest)?'rest':'aim',kick=!still&&pose==='aim'&&p.since<.25?1-p.since/.25:0;
 const br=still||pose!=='aim'?0:Math.sin(t*1.5+q.lane*2.3)*.7*k,[dx,dy]=aimAlong(side),m=q.lefty?-1:1;
 const held=HELD[how],bx=held.bx*m,by=held.by,at=u=>[x+(bx+dx*u)*k,y+(by+dy*u)*k];
 c.save();
 if(how==='prone'){poly(c,[[x-18*k,y-62*k],[x+18*k,y-62*k],[x+24*k,y+2*k],[x-24*k,y+2*k]],'#1c74b0');poly(c,[[x-18*k,y-62*k],[x+18*k,y-62*k],[x+18.6*k,y-56*k],[x-18.6*k,y-56*k]],'#ffd45e')}
 else{poly(c,[[x-24*k,y-3*k],[x+24*k,y-3*k],[x+29*k,y+6*k],[x-29*k,y+6*k]],'#0000002e');oval(c,x,y,23*k,3.6*k,'#00000040')}
 // their own target, straight along the barrel
 const [tx,ty]=at(held.far),s=7.4*k;
 c.strokeStyle='#14213d';c.lineWidth=Math.max(1,k*.9);c.beginPath();c.moveTo(tx,ty+s);c.lineTo(tx,ty+s+8*k);c.stroke();
 if(p.since<.7){c.globalAlpha=1-p.since/.7;disk(c,tx,ty,s*2.1,'#ffd45e');c.globalAlpha=1}
 c.fillStyle='#14213d';c.fillRect(tx-s,ty-s,s*2,s*2);c.fillStyle='#fbfaf4';c.fillRect(tx-s*.78,ty-s*.78,s*1.56,s*1.56);disk(c,tx,ty,s*.46,'#14213d');disk(c,tx,ty,s*.08,'#fbfaf4');
 const label=p.out?'Out':p.v;
 if(label){const fs=Math.max(10,6.4*k);c.font=`800 ${fs}px Archivo,Arial`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(label).width+fs*1.1,h=fs*1.5;
  const px=Math.max(w/2+2,tx+Math.sign(side)*(s+w/2+3)); // beside the target, on the side away from your sight
  c.fillStyle='#14213df2';c.beginPath();c.roundRect(px-w/2,ty-h/2,w,h,4);c.fill();c.fillStyle=p.out?'#c9d3ee':p.since<1.4?'#ffd45e':'#fbfaf4';c.fillText(label,px,ty+1)}
 if(p.out)c.globalAlpha=.7;
 c.drawImage(lineSprite(q,pose,side,k,dense,how),x-50*k-dx*kick*2.2*k,y-126*k-dy*kick*2.2*k+br,100*k,132*k);
 c.globalAlpha=1;
 if(!still&&p.since<.6){const f=p.since/.6,[mx,my]=at(held.muzzle);c.fillStyle=`rgba(251,250,244,${.65*(1-f)})`;for(let i=0;i<3;i++){c.beginPath();c.arc(mx+dx*(f*14+i*4)*k,my+dy*(f*14+i*4)*k-f*4*k,Math.max(.5,(2+f*4-i*.6)*k),0,TAU);c.fill()}}
 c.restore()}

/* ---------- On the range ---------- */
// how much room there is beside the sight. None on a narrow screen: the line-up card and the standings carry it there
function lineRoom(){
 const free=Math.min(scope.x-scope.r,W-scope.x-scope.r),most=H*.00265;
 if(free>=160){const k=Math.min(most,free/122);if(k>=1.3)return {k,a:2}}
 const k=Math.min(most,free/74);return k>=1.15?{k,a:1}:null}
let frontRow=null,idle=null;
const lineNow=()=>scr==='play'&&stage?.venue&&VENUE[stage.venue]?stage.line||(idle=idle||idleLine()):null;
function drawLine(c,t){
 drawWeather(c,t);
 const L=lineNow(),room=L&&run&&lineRoom();
 if(room){const {k,a}=room,y=Math.max(H*.715,150*k+40);
  for(const q of L.who){const n=Math.abs(q.at);if(n>a)continue;
   const side=Math.sign(q.at),p=q.state(run.t,t),x=scope.x+side*(scope.r+42*k+(n-1)*54*k); // far enough out that their target clears your sight
   drawShooter(c,q,x,y-(n-1)*7*k,k*(n>1?.93:1),p,t,side);
   // you hear the ones beside you, quietly
   if(!paused&&p.k>(q.heard|0)&&p.since<.3&&n===1&&!L.idle)playSound('far');q.heard=p.k}}
 if(frontRow)c.drawImage(frontRow,0,frontRow.top,W,frontRow.height/D)}

/* ---------- Who's on the line, before it starts ---------- */
// a card for the dialog before a match: your lane in the middle, or the whole final in a row
const lineCardHTML=()=>'<canvas class="linecard" id="linecard" role="img"></canvas>';
const OUTSIDE={back:'#a9cfe8',floor:['#7da45b','#5b8142']};
function drawLineCard(L,meet,all){
 const cv=$('linecard');if(!cv)return;
 const w=cv.clientWidth||320,you={...lookFor(C.name),col:'#14213d',lefty:!!C.look.hand,lane:L.lane,bib:surname(C.name),me:1,at:0};
 const list=all||[...L.who,you].sort((a,b)=>a.at-b.at),rows=all&&w<460&&list.length>4?2:1,per=Math.ceil(list.length/rows),cell=w/(all?per:5),k=Math.min(1.35,cell/58),how=stanceOf(),rh=Math.round({stand:148,low:126,prone:116}[how]*k+8),h=rh*rows,d=Math.min(2,devicePixelRatio||1);
 cv.style.height=h+'px';cv.width=Math.ceil(w*d);cv.height=Math.ceil(h*d);const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);
 const v=isOut()?OUTSIDE:setOf({venue:venueFor(),hall:meet});
 for(let r=0;r<rows;r++){const row=list.slice(r*per,(r+1)*per),top=r*rh,feet=top+rh-10*k,mid=top+rh*.64,x0=(w-cell*row.length)/2;
  c.fillStyle=v.back;c.fillRect(0,top,w,mid-top);c.fillStyle=grad(c,mid,top+rh,v.floor[0],v.floor[1]);c.fillRect(0,mid,w,top+rh-mid);
  c.fillStyle=grad(c,top,top+rh*.3,'#12060066','#12060000');c.fillRect(0,top,w,rh*.3);
  c.strokeStyle='#ffffff30';c.lineWidth=1.5;for(let i=0;i<=row.length;i++){const x=x0+cell*i;c.beginPath();c.moveTo(x,mid);c.lineTo(w/2+(x-w/2)*1.12,top+rh);c.stroke()}
  row.forEach((q,i)=>{const x=x0+cell*(i+.5);
   if(q.me){c.fillStyle='#ffd45e55';c.beginPath();c.ellipse(x,feet,27*k,7*k,0,0,TAU);c.fill();c.strokeStyle='#ffd45e';c.lineWidth=2;c.stroke()}
   drawShooter(c,q,x,feet,k,{since:1e9,v:q.score||''},0,-.5,d,how)})}
 cv.setAttribute('aria-label',`The firing line. ${list.map(q=>q.me?`You in lane ${q.lane}`:`${q.name} in lane ${q.lane}`).join(', ')}.`)}
const lineWords=L=>{const [a,b]=L.who.filter(q=>Math.abs(q.at)===1).map(q=>esc(q.name));
 return `You’re in lane ${L.lane}${a&&b?`, between ${a} and ${b}`:a?`, beside ${a}`:''}.`};
