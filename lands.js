// Where you shoot: a landscape for every home region, outdoors, through the windows of a hall and as a postcard

/* far: the distant shapes. tree: what grows there. mark: the thing you'd recognise it by. ground colors run near to far */
const LANDS={
 pacific:{far:'sea',tree:'redwood',mark:'lighthouse',hill:['#3d7a5c','#285a46'],mead:['#86b45a','#4f8a44'],fir:['#1d4f44','#10332f'],accent:['#1c74b0','#fbfaf4'],win:'wide'},
 rockies:{far:'peaks',tree:'fir',mark:'barn',hill:['#6d8a4e','#4b6b3e'],mead:['#d9bd5c','#b1953a'],fir:['#2c5243','#1a362d'],accent:['#cf1f2b','#e8a21c'],win:'square'},
 lakes:{far:'lake',tree:'maple',mark:'barn',hill:['#b5622a','#8a3f22'],mead:['#8fb04c','#5d8a39'],fir:['#c4471f','#e8931c'],accent:['#cf1f2b','#fbfaf4'],win:'square'},
 appalachia:{far:'ridges',tree:'oak',mark:'barn',hill:['#4f8a62','#346b4d'],mead:['#8cba50','#5b9140'],fir:['#2f6a3f','#1d4a2c'],accent:['#2b3852','#cf1f2b'],win:'square'},
 caribbean:{far:'sea',tree:'palm',mark:'houses',hill:['#2f9a66','#1f7450'],mead:['#f0d79a','#d9b56a'],fir:['#2f9a66','#1c6a48'],accent:['#1c74b0','#e8731c'],win:'arch'},
 andes:{far:'andes',tree:'poplar',mark:'ruins',hill:['#8a8f4a','#626b39'],mead:['#c6b45a','#9a8a3c'],fir:['#4d6a3a','#2f4a2a'],accent:['#cf1f2b','#e8a21c'],win:'arch'},
 brazil:{far:'domes',tree:'jungle',mark:'houses',hill:['#1f8a55','#0f6a42'],mead:['#8cc63f','#4f9a35'],fir:['#1d7a44','#0f5231'],accent:['#2f9a66','#ffd45e'],win:'wide'},
 pampas:{far:'flat',tree:'poplar',mark:'windmill',hill:['#a3a85a','#7d8444'],mead:['#cdbf6a','#a89845'],fir:['#5f7a3c','#41592c'],accent:['#63b4e0','#fbfaf4'],win:'wide'},
 fjord:{far:'fjord',tree:'fir',mark:'cabin',hill:['#3f7d68','#285c4e'],mead:['#79ad66','#48854e'],fir:['#1d5450','#103835'],accent:['#cf1f2b','#2b3852'],win:'square'},
 alps:{far:'peaks',tree:'fir',mark:'chalet',hill:['#4c9068','#2f6a55'],mead:['#8bbd4b','#5c963c'],fir:['#22594d','#143b3b'],accent:['#cf1f2b','#fbfaf4'],win:'square'},
 danube:{far:'river',tree:'poplar',mark:'castle',hill:['#6f9a52','#4b753f'],mead:['#a8bf55','#78953c'],fir:['#35663f','#22482c'],accent:['#7a4fb0','#ffd45e'],win:'arch'},
 med:{far:'sea',tree:'cypress',mark:'village',hill:['#8c9a58','#697a40'],mead:['#d2b56a','#ad8d46'],fir:['#2f5a40','#1c3d2b'],accent:['#1c74b0','#e8731c'],win:'arch'},
 desert:{far:'dunes',tree:'date',mark:'pyramids',hill:['#d9a55a','#bd853f'],mead:['#edcc85','#d5a85c'],fir:['#4f7a44','#355a30'],accent:['#2f9a66','#e8a21c'],win:'point'},
 gulf:{far:'city',tree:'date',mark:'dome',hill:['#c99a63','#a97c49'],mead:['#e4c692','#c8a16a'],fir:['#4a7a58','#30573e'],accent:['#17a6b5','#ffd45e'],win:'point'},
 savanna:{far:'cone',tree:'acacia',mark:'huts',hill:['#b08a3c','#8d692c'],mead:['#d9b653','#b58a34'],fir:['#5c7232','#425323'],accent:['#2f9a66','#cf1f2b'],win:'wide'},
 cape:{far:'table',tree:'acacia',mark:'houses',hill:['#7f8a55','#5d6a40'],mead:['#b9a95a','#94843e'],fir:['#46683e','#2e482b'],accent:['#2f9a66','#e8a21c'],win:'wide'},
 eastasia:{far:'volcano',tree:'blossom',mark:'pagoda',hill:['#5c8f62','#3d6f4c'],mead:['#94bd62','#609447'],fir:['#f3a7bd','#d9738f'],accent:['#cf1f2b','#ffd45e'],win:'round'},
 india:{far:'ridges',tree:'oak',mark:'palace',hill:['#a98a5a','#7f7346'],mead:['#c4b257','#98893a'],fir:['#4a7a3c','#305828'],accent:['#e8731c','#2f9a66'],win:'point'},
 karst:{far:'karst',tree:'palm',mark:'temple',hill:['#2f8a6a','#1d6a52'],mead:['#7fba4e','#4c923c'],fir:['#1f7a52','#115639'],accent:['#cf1f2b','#17a6b5'],win:'round'},
 oceania:{far:'rock',tree:'gum',mark:'cabin',hill:['#b9693a','#954a28'],mead:['#dca45a','#b77a3c'],fir:['#6f9a78','#4c7658'],accent:['#1c74b0','#e8731c'],win:'wide'}};
const LANDOF={'Western Front':'pacific','Mountains and Plains':'rockies','Lakes and Northeast':'lakes','Southern Range':'appalachia','Caribbean Basin':'caribbean','Andes':'andes','Brazil':'brazil','Southern Cone':'pampas',
 'Nordic':'fjord','Alps and Rhine':'alps','Danube and East':'danube','Atlantic and Mediterranean':'med','North Africa':'desert','Iran and the Gulf':'gulf','East and West Africa':'savanna','Southern Africa':'cape','East Asia':'eastasia','South Asia':'india','Southeast Asia':'karst','Oceania':'oceania'};
const landOf=sub=>LANDOF[sub?.name]||'alps';
const homeLand=()=>typeof C!=='undefined'&&C&&C.reg!=null?landOf(REGIONS[C.reg].subs[C.sub]):'alps';
// the time of day keeps the sky, the place decides what's on the ground
const landPal=(p,id,winter)=>{const L=LANDS[id]||LANDS.alps;return winter?p:{...p,hill:L.hill,mead:L.mead,fir:L.fir,bank:L.hill[0],back:L.fir[1]}};

/* ---------- Trees ---------- */
const disk=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
const oval=(c,x,y,rx,ry,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill()};
const box=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
function tree(c,kind,x,y,h,col){
 const [a,b]=col,trunk='#6b4a30';
 if(kind==='fir'){fir(c,x,y,h,col);return}
 if(kind==='redwood'){box(c,x-h*.05,y-h*.45,h*.1,h*.45,'#8a4a2c');fir(c,x,y-h*.28,h*.95,col);return}
 if(kind==='palm'||kind==='date'){c.strokeStyle=trunk;c.lineWidth=Math.max(1,h*.08);c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+h*.14,y-h*.5,x+h*.06,y-h*.92);c.stroke();c.lineCap='butt';
  const tx=x+h*.06,ty=y-h*.92;for(let i=0;i<7;i++){const g=Math.PI*(.95+i*.19),l=h*.46;poly(c,[[tx,ty],[tx+Math.cos(g)*l*.55,ty+Math.sin(g)*l*.55-h*.1],[tx+Math.cos(g)*l,ty+Math.sin(g)*l*.45+h*.06],[tx+Math.cos(g)*l*.5,ty+Math.sin(g)*l*.35]],i%2?a:b)}
  if(kind==='date')for(const q of [-1,1])disk(c,tx+q*h*.05,ty+h*.07,h*.045,'#c4621a');return}
 if(kind==='cypress'){oval(c,x,y-h*.5,h*.13,h*.52,a);oval(c,x+h*.04,y-h*.5,h*.08,h*.48,b);return}
 if(kind==='poplar'){box(c,x-h*.02,y-h*.2,h*.04,h*.2,trunk);oval(c,x,y-h*.58,h*.16,h*.44,a);oval(c,x+h*.05,y-h*.56,h*.09,h*.38,b);return}
 if(kind==='acacia'){c.strokeStyle=trunk;c.lineWidth=Math.max(1,h*.07);c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h*.4);c.lineTo(x-h*.3,y-h*.72);c.moveTo(x,y-h*.4);c.lineTo(x+h*.28,y-h*.7);c.stroke();
  for(const [dx,dy,w] of [[-.32,-.76,.38],[.3,-.74,.36],[0,-.86,.46]]){oval(c,x+dx*h,y+dy*h,w*h,h*.1,a);oval(c,x+dx*h+w*h*.2,y+dy*h+h*.035,w*h*.7,h*.06,b)}return}
 if(kind==='gum'){c.strokeStyle='#d9cdb4';c.lineWidth=Math.max(1,h*.07);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-h*.08,y-h*.45,x+h*.04,y-h*.8);c.moveTo(x-h*.02,y-h*.45);c.lineTo(x-h*.24,y-h*.68);c.stroke();
  for(const [dx,dy,r] of [[.06,-.86,.2],[-.26,-.72,.16],[.24,-.68,.14]]){disk(c,x+dx*h,y+dy*h,r*h,a);disk(c,x+dx*h+r*h*.3,y+dy*h+r*h*.25,r*h*.7,b)}return}
 // broad crowns: oak, maple, jungle, blossom
 box(c,x-h*.045,y-h*.42,h*.09,h*.42,trunk);
 const C3=kind==='jungle'?[[-.22,-.55,.24],[.2,-.6,.26],[0,-.78,.28],[-.05,-.5,.22]]:[[-.2,-.56,.22],[.2,-.58,.23],[0,-.76,.26]];
 for(const [dx,dy,r] of C3)disk(c,x+dx*h,y+dy*h,r*h,a);for(const [dx,dy,r] of C3)disk(c,x+dx*h+r*h*.28,y+dy*h+r*h*.24,r*h*.66,b);
}

/* ---------- The distant land ---------- */
function farLand(c,L,p,W,H,hy,s,r){
 const cx=W/2,P=(x,h,w,k)=>peak(c,cx+x*s,hy-h*s,w*s,hy+2,k?p.mid:p.far,k?p.snow:[p.snow[1],p.far[0]],k||.3,r);
 const ridge=(y,a,f,o,col)=>{c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+8;x+=8)c.lineTo(x,y-a*(.5+.34*Math.sin(x/s*f+o)+.16*Math.sin(x/s*f*2.7+o*3)));c.lineTo(W,H);c.fillStyle=col;c.fill()};
 const water=(top)=>{c.fillStyle=grad(c,top,hy+10,p.sky[1],p.mid[0]);c.fillRect(0,top,W,hy+14-top);c.fillStyle='#ffffff55';for(let i=0;i<60;i++){const y=top+3+r()*(hy+8-top);c.fillRect(r()*W,y,6+r()*s*.04,1.5)}};
 const far=L.far;
 if(far==='peaks'){for(const [x,h,w] of [[-.72,.2,.3],[-.4,.26,.32],[-.08,.2,.26],[.22,.24,.3],[.62,.25,.34]])P(x,h,w);for(const [x,h,w,k] of [[-.62,.3,.36,.4],[.72,.33,.4,.42],[.3,.47,.42,.5]])P(x,h,w,k)}
 if(far==='andes'){for(const [x,h,w] of [[-.7,.34,.26],[-.34,.44,.3],[.04,.36,.24],[.46,.5,.32],[.8,.36,.28]])P(x,h,w);for(const [x,h,w,k] of [[-.56,.56,.34,.55],[.68,.62,.36,.6],[.18,.46,.3,.45]])P(x,h,w,k)}
 if(far==='ridges')for(let i=0;i<4;i++)ridge(hy-s*(.15-i*.042),s*(.12-i*.012),2.4+i*.9,i*2.3,[p.far[0],p.far[1],p.mid[0],p.mid[1]][i]);
 if(far==='sea'){const top=hy-s*.09;ridge(top+4,s*.04,3,1,p.far[1]);water(top);
  for(const [x,h,w] of [[-.6,.14,.07],[-.5,.08,.045],[.66,.17,.09]]){const X=cx+x*s;poly(c,[[X-w*s,hy],[X-w*s*.55,hy-h*s],[X+w*s*.3,hy-h*s*.86],[X+w*s,hy]],p.mid[1]);poly(c,[[X-w*s,hy],[X-w*s*.55,hy-h*s],[X-w*s*.2,hy-h*s*.5],[X-w*s*.3,hy]],p.mid[0])}
  for(const x of [-.22,.18,.4]){const X=cx+x*s,Y=hy-s*.035;poly(c,[[X,Y-s*.05],[X,Y],[X+s*.028,Y]],'#fbfaf4');box(c,X-s*.016,Y+2,s*.048,3,'#14213d')}}
 if(far==='lake'){ridge(hy-s*.08,s*.12,2.2,1,p.far[0]);ridge(hy-s*.045,s*.07,3.6,4,L.hill[0]);water(hy-s*.045)}
 if(far==='fjord'){water(hy-s*.13);for(const [x,h,w,q] of [[-.86,.5,.34,1],[-.55,.34,.24,1],[-.3,.19,.18,1],[.9,.54,.36,-1],[.56,.37,.26,-1],[.3,.2,.2,-1]]){const X=cx+x*s,Y=hy-h*s;
   poly(c,[[X-w*s,hy],[X-w*s*.7,Y+h*s*.35],[X-w*s*.1*q,Y],[X+w*s*.42,Y+h*s*.14],[X+w*s*.7,hy]],Math.abs(x)>.5?p.mid[1]:p.mid[0]);poly(c,[[X-w*s*.1*q,Y],[X+w*s*.42,Y+h*s*.14],[X+w*s*.2,Y+h*s*.24],[X-w*s*.2,Y+h*s*.16]],p.snow[0]);
   c.fillStyle='#ffffff99';c.fillRect(X+w*s*.12*q,Y+h*s*.3,Math.max(1.5,s*.003),h*s*.6)}}
 if(far==='river'){ridge(hy-s*.07,s*.14,1.9,.6,p.far[0]);ridge(hy-s*.035,s*.09,2.8,3,L.hill[1]);c.strokeStyle=p.sky[1];c.lineWidth=s*.022;c.beginPath();c.moveTo(cx+W*.5,hy-s*.02);c.bezierCurveTo(cx+s*.2,hy,cx+s*.45,hy+s*.015,cx+s*.08,hy+s*.02);c.stroke()}
 if(far==='flat'){for(const [x,h,w] of [[-.7,.09,.3],[-.35,.12,.34],[.55,.1,.4]])P(x,h,w);ridge(hy,s*.025,2,2,L.hill[0])}
 if(far==='dunes'){ridge(hy-s*.06,s*.09,2.6,.4,'#e8c07c');ridge(hy-s*.02,s*.08,1.7,2.6,L.hill[0]);ridge(hy+s*.02,s*.06,3.1,5,L.hill[1])}
 if(far==='city'){for(const [x,h,w] of [[-.7,.2,.3],[-.3,.14,.3],[.6,.18,.34]])P(x,h,w);for(let i=0;i<13;i++){const x=cx+(-.34+i*.052+r()*.02)*s,h=s*(.07+r()*.17),w=s*(.02+r()*.014);box(c,x,hy-h,w,h,i%3?p.mid[0]:p.mid[1]);box(c,x+w*.62,hy-h,w*.38,h,'#14213d33');if(i%4===1)box(c,x+w*.45,hy-h-s*.05,w*.1,s*.05,p.mid[1]);c.fillStyle='#ffe9ad';for(let y=hy-h+5;y<hy-6;y+=9)if(r()<.5)c.fillRect(x+w*.18,y,w*.18,3)}}
 if(far==='cone'||far==='volcano'){const big=far==='volcano',X=cx+(big?.34:-.3)*s,h=s*(big?.4:.3),w=s*(big?.55:.5);ridge(hy-s*.02,s*.07,2.4,1.5,p.far[1]);
  poly(c,[[X-w,hy],[X-w*.16,hy-h],[X+w*.16,hy-h],[X+w,hy]],p.mid[0]);poly(c,[[X+w*.02,hy-h],[X+w*.16,hy-h],[X+w,hy],[X+w*.3,hy]],p.mid[1]);
  const q=big?.36:.2;poly(c,[[X-w*(.16+.84*q),hy-h*(1-q)],[X-w*.16,hy-h],[X+w*.16,hy-h],[X+w*(.16+.84*q),hy-h*(1-q)],[X+w*.22,hy-h*(1-q*.6)],[X+w*.1,hy-h*(1-q*1.25)],[X-w*.04,hy-h*(1-q*.7)],[X-w*.18,hy-h*(1-q*1.3)],[X-w*.28,hy-h*(1-q*.65)]],p.snow[0])}
 if(far==='table'){const top=hy-s*.24;poly(c,[[cx-s*.62,hy],[cx-s*.42,top+s*.03],[cx-s*.36,top],[cx+s*.1,top-s*.008],[cx+s*.16,top+s*.035],[cx+s*.4,hy]],p.mid[0]);for(let i=0;i<9;i++){const x=cx-s*.34+i*s*.055;poly(c,[[x,top+2],[x+s*.02,top+2],[x+s*.05,hy],[x+s*.012,hy]],'#14213d24')}
  poly(c,[[cx+s*.3,hy],[cx+s*.52,hy-s*.19],[cx+s*.74,hy]],p.mid[1]);water(hy-s*.03)}
 if(far==='karst'){for(let i=0;i<14;i++){const x=cx+((i%2?-1:1)*(.14+r()*.66))*s,h=s*(.1+r()*.3),w=s*(.035+r()*.035);c.fillStyle=h>s*.24?p.mid[1]:r()<.5?p.mid[0]:p.far[1];c.beginPath();c.moveTo(x-w,hy);c.bezierCurveTo(x-w*1.1,hy-h*1.05,x-w*.2,hy-h*1.12,x+w*.25,hy-h);c.bezierCurveTo(x+w*1.2,hy-h*.86,x+w*.7,hy-h*.4,x+w*1.2,hy);c.fill();oval(c,x,hy-h*.96,w*.7,w*.3,L.hill[1])}water(hy-s*.025)}
 if(far==='domes'){water(hy-s*.05);for(const [x,h,w] of [[-.62,.26,.13],[-.44,.14,.14],[.34,.34,.1],[.5,.17,.16],[.74,.22,.12]]){const X=cx+x*s;c.fillStyle=h>.2?p.mid[1]:p.mid[0];c.beginPath();c.moveTo(X-w*s,hy);c.bezierCurveTo(X-w*s*.8,hy-h*s*1.25,X+w*s*.45,hy-h*s*1.2,X+w*s,hy);c.fill()}}
 if(far==='rock'){ridge(hy-s*.015,s*.04,2,1,p.far[1]);const X=cx+s*.36,Y=hy-s*.15;poly(c,[[X-s*.34,hy],[X-s*.27,Y+s*.02],[X-s*.2,Y],[X-s*.04,Y+s*.012],[X+s*.12,Y-s*.004],[X+s*.22,Y+s*.035],[X+s*.29,hy]],'#b9522c');
  for(let i=0;i<11;i++){const x=X-s*.24+i*s*.045;poly(c,[[x,Y+s*.02],[x+s*.008,Y+s*.02],[x+s*.012,hy],[x,hy]],'#7a2f1c66')}poly(c,[[X+s*.05,Y+s*.01],[X+s*.22,Y+s*.035],[X+s*.29,hy],[X+s*.1,hy]],'#00000022')}
}

/* ---------- Something you'd know it by ---------- */
function landmark(c,id,x,y,u){ // u: a building is a few of these wide
 const R=(dx,dy,w,h,f)=>box(c,x+dx*u,y-(dy+h)*u,w*u,h*u,f),T=(L,f)=>poly(c,L.map(([a,b])=>[x+a*u,y-b*u]),f),D=(dx,dy,r,f)=>disk(c,x+dx*u,y-dy*u,r*u,f);
 if(id==='chalet'){R(-2,0,4,1.6,'#a9592a');R(.4,0,1.6,1.6,'#7c3f1f');T([[-2.6,1.5],[0,3.3],[2.6,1.5]],'#3b2432');T([[-2.6,1.5],[0,3.3],[.35,3.05],[-2,1.5]],'#fbfaf4');R(-1.4,.5,.8,.7,'#ffe9ad');R(.8,.4,.6,1,'#3b2432');R(-2,1.15,4,.18,'#5a2f18');R(3,0,.9,3.2,'#fbfaf4');T([[2.85,3.2],[3.45,5.2],[4.05,3.2]],'#3b2432')}
 if(id==='barn'){R(-2,0,4,1.9,'#b32e2a');R(.6,0,1.4,1.9,'#8c201f');T([[-2.3,1.9],[-1.5,2.9],[0,3.4],[1.5,2.9],[2.3,1.9]],'#4a3a3a');R(-.8,0,1.6,1.4,'#fbfaf4');T([[-.8,0],[.8,1.4],[.55,1.4],[-.8,.25]],'#b32e2a');T([[.8,0],[-.8,1.4],[-.55,1.4],[.8,.25]],'#b32e2a');R(2.8,0,1.1,3.3,'#c3cbd2');D(3.35,3.3,.55,'#8896ad')}
 if(id==='lighthouse'){T([[-1.6,0],[-.9,.9],[1,1],[1.7,0]],'#4b5876');T([[-.7,.8],[-.45,4.4],[.45,4.4],[.7,.8]],'#fbfaf4');T([[-.61,2],[-.55,3],[.55,3],[.61,2]],'#cf1f2b');R(-.6,4.4,1.2,.2,'#14213d');R(-.35,4.6,.7,.6,'#ffd45e');T([[-.5,5.2],[0,5.8],[.5,5.2]],'#cf1f2b')}
 if(id==='houses')[['#e8731c',-3],['#17a6b5',-1.1],['#f2b824',.8],['#d9536a',2.7]].forEach(([col,dx],i)=>{R(dx,0,1.7,1.5+i%2*.5,col);T([[dx-.2,1.5+i%2*.5],[dx+.85,2.5+i%2*.5],[dx+1.9,1.5+i%2*.5]],'#8a3a2a');R(dx+.3,.5,.4,.5,'#fbfaf4');R(dx+1,0,.4,.8,'#14213d')});
 if(id==='ruins'){for(let i=0;i<4;i++)R(-3+i*.5,i*.55,6-i,.55,i%2?'#b7ab92':'#cbbfa4');R(-1,2.2,.5,1,'#cbbfa4');R(.5,2.2,.5,1,'#b7ab92');R(-1.2,3.2,2.4,.35,'#cbbfa4');R(-.25,0,.5,2.2,'#8d826c')}
 if(id==='windmill'){T([[-.7,0],[-.15,4],[.15,4],[.7,0]],'#6b6f78');for(let i=0;i<8;i++){const a=i/8*TAU+.2;T([[0,4],[Math.cos(a)*1.5,4+Math.sin(a)*1.5],[Math.cos(a+.32)*1.5,4+Math.sin(a+.32)*1.5]],i%2?'#e3e8ec':'#aab4bf')}D(0,4,.22,'#14213d');R(2,0,1.8,1,'#a9592a');T([[1.8,1],[2.9,1.7],[4,1]],'#5a2f18')}
 if(id==='cabin'){R(-1.8,0,3.6,1.5,'#b32e2a');T([[-2.2,1.45],[0,2.9],[2.2,1.45]],'#2b3852');R(-1.2,.45,.7,.65,'#ffe9ad');R(.5,0,.65,1,'#fbfaf4');R(2.6,0,.15,1,'#5a3a26');R(3.5,0,.15,1,'#5a3a26');R(2.4,.8,1.5,.14,'#5a3a26')}
 if(id==='castle'){T([[-3.4,0],[-2.4,1.2],[2.4,1.3],[3.4,0]],'#6f7a58');R(-2,1,4,1.7,'#d9cdb4');for(const [dx,h] of [[-2.4,3.2],[-.4,4.1],[1.6,2.9]]){R(dx,1,.9,h-.4,'#e8dec6');T([[dx-.2,h+.6],[dx+.45,h+2],[dx+1.1,h+.6]],'#8c3b4a');R(dx+.3,h-.3,.25,.45,'#14213d')}}
 if(id==='village'){for(const [dx,dy,w,h] of [[-3,0,1.8,1.4],[-1.3,.3,1.6,1.9],[.2,0,2,1.3],[2.1,.2,1.3,1.6]]){R(dx,dy,w,h,'#fbeed2');R(dx+w*.62,dy,w*.38,h,'#e3cfa8');T([[dx-.15,dy+h],[dx+w/2,dy+h+.7],[dx+w+.15,dy+h]],'#c4542c');R(dx+w*.2,dy+h*.4,.3,.4,'#3a5a92')}R(-.2,2.2,.6,2,'#fbeed2');D(.1,4.2,.34,'#c4542c')}
 if(id==='pyramids')for(const [dx,h] of [[-3,2.6],[0,4],[3.2,2]]){T([[dx-h*.85,0],[dx,h],[dx+h*.85,0]],'#e2b566');T([[dx,h],[dx+h*.85,0],[dx+h*.18,0]],'#b9853f')}
 if(id==='dome'){R(-2.2,0,4.4,1.6,'#f1e2bd');D(0,1.6,1.3,'#17a6b5');R(-2.2,0,4.4,1.5,'#f1e2bd');T([[-.12,2.8],[0,3.8],[.12,2.8]],'#f2b824');for(const dx of [-3,2.6]){R(dx,0,.4,3.8,'#f7edd2');D(dx+.2,3.9,.34,'#17a6b5')}for(const dx of [-1.6,-.4,.8]){R(dx,0,.7,.9,'#8a6a45');D(dx+.35,.9,.35,'#8a6a45')}}
 if(id==='huts')for(const [dx,k] of [[-2.4,1],[0,1.3],[2.3,.85]]){R(dx-.7*k,0,1.4*k,1*k,'#b97a45');T([[dx-1.1*k,.9*k],[dx,2.3*k],[dx+1.1*k,.9*k]],'#7d5a2a');R(dx-.18,0,.36,.6*k,'#3b2432')}
 if(id==='pagoda'){for(let i=0;i<4;i++){const w=2.6-i*.45,dy=i*1.15;R(-w/2,dy,w,.85,'#c4472f');R(-w*.16,dy+.15,w*.32,.5,'#ffe9ad');T([[-w*.95,dy+.8],[-w*.55,dy+1.15],[w*.55,dy+1.15],[w*.95,dy+.8],[w*.75,dy+1.02],[-w*.75,dy+1.02]],'#2b3852')}R(-.06,4.6,.12,1,'#f2b824');R(2.6,0,.25,1.7,'#cf1f2b');R(3.9,0,.25,1.7,'#cf1f2b');R(2.3,1.65,2.15,.22,'#cf1f2b');R(2.55,1.25,1.65,.14,'#cf1f2b')}
 if(id==='palace'){R(-3,0,6,1.5,'#e59a7a');for(const [dx,r,dy] of [[0,1.15,1.7],[-2.2,.65,1.5],[2.2,.65,1.5]]){R(dx-r*.8,1.4,r*1.6,dy-1.4,'#f0b291');D(dx,dy,r,'#fbf0e2');T([[dx-.1,dy+r*.9],[dx,dy+r+.7],[dx+.1,dy+r*.9]],'#f2b824')}R(-3,0,6,1.5,'#e59a7a');for(let i=0;i<7;i++){R(-2.7+i*.82,.2,.42,.7,'#8a3a3a');D(-2.49+i*.82,.9,.21,'#8a3a3a')}}
 if(id==='temple'){R(-2.2,0,4.4,.5,'#d9cdb4');R(-1.5,.5,3,1.3,'#c4472f');T([[-2.4,1.8],[-1.7,2.3],[1.7,2.3],[2.4,1.8]],'#f2b824');R(-1,2.3,2,.6,'#c4472f');T([[-1.7,2.9],[0,4.6],[1.7,2.9]],'#f2b824');T([[-.1,4.4],[0,5.6],[.1,4.4]],'#f2b824');R(-.35,.5,.7,.9,'#3b2432')}
}

/* ---------- The whole view from a firing point ---------- */
function scenery(c,id,p0,W,H,hy,s,r,winter){
 const L=LANDS[id]||LANDS.alps,p=landPal(p0,id,winter),cx=W/2;
 c.fillStyle=grad(c,0,hy,p.sky[0],p.sky[1]);c.fillRect(0,0,W,H);
 const sx=cx-s*.46,sy=hy-s*.5,halo=c.createRadialGradient(sx,sy,0,sx,sy,s*.34);halo.addColorStop(0,'#fff3c48c');halo.addColorStop(.25,'#ffdf9a33');halo.addColorStop(1,'#ffdf9a00');c.fillStyle=halo;c.fillRect(0,0,W,hy);
 disk(c,sx,sy,s*.045,'#fff6d855');disk(c,sx,sy,s*.028,'#fff3c4');
 clouds(c,p,W,hy,s);
 farLand(c,L,p,W,H,hy,s,r);
 // air between you and the far ground
 c.fillStyle=grad(c,hy-s*.14,hy+6,'#fff0dc00','#fff0dc59');c.fillRect(0,hy-s*.14,W,s*.14+6);
 const hill=(o,a,col,y)=>{c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+8;x+=8)c.lineTo(x,y-a*(.5+.5*Math.sin(x/s*4.2+o))*(.3+.7*Math.min(1,Math.abs(x-cx)/s*2.2)));c.lineTo(W,H);c.fillStyle=col;c.fill()};
 const flat=L.far==='flat'||L.far==='dunes'||L.far==='sea'||L.far==='lake'||L.far==='fjord'||L.far==='karst'||L.far==='domes'||L.far==='table';
 hill(1.2,s*(flat?.05:.13),p.hill[0],hy+8);hill(4.4,s*(flat?.035:.08),p.hill[1],hy+14);
 c.fillStyle=grad(c,hy,H,p.mead[0],p.mead[1]);c.beginPath();c.moveTo(0,hy+14);c.quadraticCurveTo(cx,hy-4,W,hy+14);c.lineTo(W,H);c.lineTo(0,H);c.fill();
 const kind=winter?'fir':L.tree,col=winter?p.fir:L.tree==='maple'?[L.fir[0],L.fir[1]]:p.fir,open=['palm','date','acacia','gum'].includes(kind);
 // the sun is over your left shoulder: the meadow catches it on that side
 const lit=c.createRadialGradient(sx,hy+s*.2,0,sx,hy+s*.2,s*.9);lit.addColorStop(0,'#ffe2a040');lit.addColorStop(1,'#ffe2a000');c.fillStyle=lit;c.fillRect(0,hy,W,H-hy);
 landmark(c,L.mark,cx+s*.24,hy+s*.014,s*.019);
 for(let i=0;i<(open?30:72);i++){const u=r()*2-1,x=cx+u*W*.56;if(Math.abs(u)<.14||Math.abs(x-cx-s*.24)<s*.09)continue;tree(c,kind,x,hy+8+Math.abs(u)*14+r()*8,s*(.028+.05*Math.abs(u)*r()+.014)*(open?1.35:1),kind==='maple'&&r()<.4?['#4c8a4a','#346b38']:col)}
 // mown lanes run to the butts, and grass or grit breaks up the foreground
 for(let i=-3;i<3;i++){if(i&1)continue;c.fillStyle='#ffffff20';c.beginPath();c.moveTo(cx+i*13,hy+18);c.lineTo(cx+(i+1)*13,hy+18);c.lineTo(cx+(i+1)*W*.2,H);c.lineTo(cx+i*W*.2,H);c.fill()}
 for(let i=0;i<420;i++){const y=hy+22+Math.pow(r(),1.3)*(H-hy-22),x=r()*W,h=2+(y-hy)/(H-hy+1)*11;c.strokeStyle=r()<.5?'#00000022':'#ffffff2e';c.lineWidth=1.4;c.beginPath();c.moveTo(x-h*.4,y-h*.7);c.lineTo(x,y);c.lineTo(x+h*.35,y-h);c.stroke()}
 poly(c,[[cx-64,hy+20],[cx-56,hy+3],[cx+56,hy+3],[cx+64,hy+20]],p.bank);poly(c,[[cx+20,hy+20],[cx+26,hy+3],[cx+56,hy+3],[cx+64,hy+20]],'#0002');
}
function frameTrees(c,id,p0,W,H,hy,s,r,winter){ // two near trees each side give the range its depth
 const L=LANDS[id]||LANDS.alps,p=landPal(p0,id,winter),cx=W/2,kind=winter?'fir':L.tree;
 for(const [u,k] of [[-.5,1.15],[-.44,.8],[.47,.95],[.53,1.25]]){const x=cx+u*W,y=hy+70+r()*26;oval(c,x,y,s*.05*k,s*.008,'#0000002e');tree(c,kind,x,y,s*(.17+r()*.04)*k,p.fir)}
}
const warmth={evening:'#ff9a3c22',glow:'#6a3f9a24',morning:'#ffe9ad10'};

/* ---------- Through a hall window, or on a postcard ---------- */
function vista(c,id,x,y,w,h,pal='noon'){
 c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
 const s=Math.max(w*.9,h*1.5),hy=h*.74,p=PAL[pal]||PAL.noon;scenery(c,id,p,w,h,hy,s,rng(17));
 c.restore();
}
function postcard(cv,id){const w=cv.clientWidth||220,h=cv.clientHeight||96,d=Math.min(2,devicePixelRatio||1),c=cv.getContext('2d');cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0);vista(c,id,0,0,w,h)}

/* ---------- Indoor halls take on the host's look ---------- */
function windowPath(c,q,style){ // q: top left, top right, bottom right, bottom left
 const [a,b,d,e]=q,m=(P,Q,t)=>[lerp(P[0],Q[0],t),lerp(P[1],Q[1],t)],top=m(a,b,.5),mid=m(a,e,.32),midR=m(b,d,.32);
 c.beginPath();
 if(style==='arch'){c.moveTo(...e);c.lineTo(...mid);c.quadraticCurveTo(a[0],a[1],...top);c.quadraticCurveTo(b[0],b[1],...midR);c.lineTo(...d)}
 else if(style==='point'){c.moveTo(...e);c.lineTo(...mid);c.quadraticCurveTo(...m(a,top,.35),top[0],top[1]-(e[1]-a[1])*.08);c.quadraticCurveTo(...m(b,top,.35),...midR);c.lineTo(...d)}
 else if(style==='round'){const cx=(a[0]+b[0]+d[0]+e[0])/4,cy=(a[1]+b[1]+d[1]+e[1])/4;c.ellipse(cx,cy,Math.abs(b[0]-a[0])*.52,(e[1]-a[1])*.5,0,0,TAU);return}
 else{c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.lineTo(...e)}
 c.closePath();
}
function viewWindow(c,q,id,frame,pal){
 const style=(LANDS[id]||LANDS.alps).win,xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 if(w<6||h<6)return;
 c.save();windowPath(c,q,style);c.clip();vista(c,id,x,y,w,h,pal);c.fillStyle='#ffffff14';c.beginPath();c.moveTo(x,y+h);c.lineTo(x+w*.45,y);c.lineTo(x+w*.7,y);c.lineTo(x+w*.25,y+h);c.fill();c.restore();
 windowPath(c,q,style);c.strokeStyle=frame;c.lineWidth=Math.max(2,w*.045);c.stroke();
 const m=(P,Q,t)=>[lerp(P[0],Q[0],t),lerp(P[1],Q[1],t)];if(style!=='round'){c.lineWidth=Math.max(1,w*.016);c.beginPath();c.moveTo(...m(q[0],q[1],.5));c.lineTo(...m(q[3],q[2],.5));c.stroke()}
}
function hallTouches(c,id,{cx,T,B,L,R,W,H,bh}){
 const G=LANDS[id]||LANDS.alps,[a,b]=G.accent;
 // a band in the host's colors runs round the hall, over the targets
 const band=(x0,y0,x1,y1,k0,k1)=>{const n=26;for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,X=lerp(x0,x1,u),Y=lerp(y0,y1,u),X2=lerp(x0,x1,v),Y2=lerp(y0,y1,v),t=lerp(k0,k1,u),t2=lerp(k0,k1,v);
   poly(c,[[X,Y],[X2,Y2],[X2,Y2+t2],[X,Y+t]],i%2?a:b);if(G.win==='point'||G.win==='arch')poly(c,[[X,Y+t/2],[(X+X2)/2,(Y+Y2)/2],[X2,Y2+t2/2],[(X+X2)/2,(Y+Y2)/2+(t+t2)/2]],'#14213d55')}};
 const by=B-bh*.42;band(L,by,R,by,bh*.07,bh*.07);band(0,H*.705,L,by,bh*.16,bh*.07);band(R,by,W,H*.705,bh*.07,bh*.16);
 if(G.win==='round')for(let i=0;i<6;i++){const q=i<3?i:5-i,s=i<3?-1:1,x=cx+s*(R-cx)*(1.25+(2-q)*.55),y=T*.55+(2-q)*H*.02,u=H*.016*(1+(2-q)*.35);c.strokeStyle='#14213d88';c.lineWidth=1.5;c.beginPath();c.moveTo(x,0);c.lineTo(x,y-u);c.stroke();oval(c,x,y,u*1.25,u,'#cf1f2b');box(c,x-u*.6,y-u*1.1,u*1.2,u*.25,'#14213d');box(c,x-u*.6,y+u*.85,u*1.2,u*.25,'#14213d');box(c,x-u*.08,y+u,u*.16,u*.9,'#f2b824');disk(c,x,y,u*2.4,'#ffd45e1c')}
}
// their top halves are kept apart from the painting, so they can breathe and take their own shots
let lineUp=[],frontRow=null;
function sideShooters(c,{cx,cy,bw,bh,W,H},r){ // the line carries on either side of you
 for(const s of [-1,1])for(let i=1;i>=0;i--){const x=cx+s*(bw*1.25+i*Math.min(W*.13,170)),y=cy+bh*(2.05-i*.6),k=H*(.00105-i*.00027);if(Math.abs(x-cx)>W*.52)continue;
  // they face the middle of the hall, hips toward the target, support elbow on the hip
  let g=c;
  const P=(L,f,edge=true)=>{g.beginPath();L.forEach(([a,b],n)=>g[n?'lineTo':'moveTo'](x+a*k*s,y+b*k));g.closePath();g.fillStyle=f;g.fill();if(edge){g.strokeStyle='#1c2334';g.lineWidth=Math.max(1,k*1.8);g.lineJoin='round';g.stroke()}};
  const limb=(L,w,f)=>{g.lineCap=g.lineJoin='round';for(const [col,q] of [['#1c2334',w+3],[f,w]]){g.beginPath();L.forEach(([a,b],n)=>g[n?'lineTo':'moveTo'](x+a*k*s,y+b*k));g.strokeStyle=col;g.lineWidth=q*k;g.stroke()}};
  const top=['#a4343c','#336c9e','#48704f','#cfa43a','#5c4a7a'][Math.floor(r()*5)],skin=['#f6d3b3','#c68a5b','#8f5a37','#e8b88c'][Math.floor(r()*4)],hair=['#1d1a22','#5a3420','#b9652f'][Math.floor(r()*3)],legs=['#2c4670','#2a303a','#877250'][Math.floor(r()*3)];
  oval(c,x,y+129*k,44*k,6*k,'#00000030');
  P([[-12,34],[6,34],[0,86],[-10,124],[-23,124],[-19,80]],legs);P([[2,34],[22,34],[25,80],[31,124],[18,124],[9,82]],legs);
  P([[-26,121],[-9,121],[-7,130],[-32,130]],'#2a303a');P([[17,121],[32,121],[32,130],[10,130]],'#2a303a');
  // the sprite runs from the muzzle to the back of the near arm
  const ox=x+(s>0?-112:-58)*k,oy=y-100*k,w=170*k,h=146*k,sp=document.createElement('canvas');sp.width=Math.ceil(w*D);sp.height=Math.ceil(h*D);
  g=sp.getContext('2d');g.setTransform(D,0,0,D,-ox*D,-oy*D);
  limb([[14,-44],[46,-20],[10,-38]],11,top);
  P([[-16,-52],[14,-54],[24,-40],[21,0],[24,36],[-13,36],[-10,4],[-19,-26]],top);P([[11,-48],[24,-40],[21,0],[24,36],[12,36],[14,0]],'#00000030',false);
  P([[-8,-68],[-14,-78],[-11,-88],[0,-90],[8,-84],[9,-70],[1,-62],[-7,-62]],skin);
  P([[-12,-75],[-14,-86],[-4,-94],[8,-91],[12,-78],[7,-74],[5,-83],[-6,-82]],hair);
  // rifle: butt at the shoulder, barrel toward the middle of the hall
  P([[16,-62],[13,-44],[-14,-52],[-22,-56],[-44,-58],[-44,-66],[-12,-69],[0,-66]],'#7d4f32');P([[-22,-69],[-50,-69],[-50,-58],[-22,-57]],'#4a525e');P([[-50,-67],[-106,-67],[-106,-63],[-50,-63]],'#2a303a');P([[-48,-58],[-82,-58],[-82,-52],[-48,-52]],'#a9b1b9');
  limb([[-11,-44],[-22,-6],[-42,-52]],13,top);P([[-49,-55],[-38,-57],[-37,-47],[-47,-46]],skin);
  lineUp.push({sp,x:ox,y:oy,w,h,k,s,mx:x-108*k*s,my:y-65*k,ph:lineUp.length*2.3,every:6.5+lineUp.length*1.7})}
}
// each breathes at their own pace, and now and then lets one go
function drawLine(c,t){
 drawWeather(c,t);
 for(const q of lineUp){const still=calm.matches,since=still?9:(t+q.ph*3)%q.every,kick=since<.25?1-since/.25:0,br=still||since>q.every-1.6?0:Math.sin(t*1.5+q.ph)*1.6*q.k;
  c.drawImage(q.sp,q.x+kick*3*q.k*q.s,q.y+br,q.w,q.h);
  if(since<.6){const f=since/.6;c.fillStyle=`rgba(251,250,244,${.55*(1-f)})`;for(let i=0;i<3;i++){c.beginPath();c.arc(q.mx-q.s*(f*26+i*7)*q.k,q.my+(i-1)*3*q.k-f*6*q.k,(3+f*7-i)*q.k,0,TAU);c.fill()}}}
 if(frontRow)c.drawImage(frontRow,0,frontRow.top,W,frontRow.height/D)}
