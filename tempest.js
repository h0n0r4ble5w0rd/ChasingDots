// The Tempest League: the monthly tournament, its crests, a scene and colours for every month, and cards to save and
// post. It all comes from the artwork made for the real-life series, redrawn here in the game's own flat, inked style,
// so there are no picture files to load. Nothing in this file touches the career or the database.
const TLINK='#14213d',TLFONT='Archivo,"Helvetica Neue",Arial,sans-serif';

/* ---------- Drawing ---------- */
// a small repeatable dice, so a month's flowers and stars land in the same places every time
const tlDice=seed=>{let s=seed*7919+104729;return(a=0,b=1)=>{s=(s*48271)%2147483647;return a+s/2147483647*(b-a)}};
const tlN=v=>Math.round(v*10)/10;
const tlPoly=(pts,fill,line=2,more='')=>`<path d="M${pts.map(p=>p.map(tlN).join(' ')).join('L')}Z" fill="${fill}"${line?` stroke="${TLINK}" stroke-width="${line}" stroke-linejoin="round"`:''}${more}/>`;
const tlDot=(x,y,r,fill,more='')=>`<circle cx="${tlN(x)}" cy="${tlN(y)}" r="${tlN(r)}" fill="${fill}"${more}/>`;
const tlSky=(stops,h=600)=>`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="${h}" gradientUnits="userSpaceOnUse">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient><rect width="400" height="600" fill="url(#sky)"/>`;
const tlGlow=(x,y,r,col,id)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity=".9"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>${tlDot(x,y,r,`url(#${id})`)}`;
// a mountain range: jagged peaks from left to right, with snow on the tops if asked
function tlRange(y,h,seed,fill,snow){
 const R=tlDice(seed),pts=[[-10,y+h*.5]],peaks=[];
 for(let x=20;x<420;x+=R(52,82)){const top=y-R(h*.35,h),dip=y+R(0,h*.3);peaks.push([x,top,pts[pts.length-1],[x+R(28,40),dip]]);pts.push([x,top],peaks[peaks.length-1][3])}
 pts.push([420,y+h*.4],[420,620],[-10,620]);
 const caps=snow?peaks.map(([x,top,a,b])=>{const at=(p,t)=>[x+(p[0]-x)*t,top+(p[1]-top)*t];const l=at(a,.34),r=at(b,.34);return tlPoly([[x,top],r,[(x+r[0])/2+1,r[1]-5],[x+1,r[1]+2],[(x+l[0])/2,l[1]-6],l],snow,0)}).join(''):'';
 return tlPoly(pts,fill)+caps}
// rolling ground, one smooth bump after another
function tlHill(y,h,seed,fill,line=2){
 const R=tlDice(seed);let d=`M-10 ${tlN(y)}`,x=-10;
 while(x<410){const w=R(90,160);d+=`Q${tlN(x+w/2)} ${tlN(y-R(-h*.4,h))} ${tlN(x+w)} ${tlN(y+R(-h*.3,h*.3))}`;x+=w}
 return `<path d="${d}V620H-10Z" fill="${fill}"${line?` stroke="${TLINK}" stroke-width="${line}"`:''}/>`}
const tlPine=(x,y,h,fill)=>{const w=h*.42;return tlPoly([[x,y-h],[x+w*.3,y-h*.68],[x+w*.16,y-h*.68],[x+w*.42,y-h*.4],[x+w*.26,y-h*.4],[x+w*.5,y-h*.08],[x-w*.5,y-h*.08],[x-w*.26,y-h*.4],[x-w*.42,y-h*.4],[x-w*.16,y-h*.68],[x-w*.3,y-h*.68]],fill,1.2)};
function tlPines(y,h,seed,fill,from=-6,to=410,gap=19){const R=tlDice(seed);let out='';for(let x=from;x<to;x+=R(gap*.7,gap*1.3))out+=tlPine(x,y+R(-4,5),h*R(.65,1.15),fill);return out}
const tlCloud=(x,y,s,fill,more='')=>`<path d="M${x-40*s} ${y}q${2*s} ${-14*s} ${18*s} ${-12*s}q${6*s} ${-18*s} ${27*s} ${-13*s}q${16*s} ${-8*s} ${24*s} ${9*s}q${18*s} 0 ${16*s} ${16*s}z" fill="${fill}"${more}/>`;
function tlSpecks(n,seed,x0,y0,x1,y1,r0,r1,fill,more=''){const R=tlDice(seed);let out='';for(let i=0;i<n;i++)out+=tlDot(R(x0,x1),R(y0,y1),R(r0,r1),fill,more);return out}
function tlBolt(x,y,h,seed,w=4){
 const R=tlDice(seed);let d=`M${x} ${y}`,cx=x,cy=y,fork='';
 for(let i=1;i<=6;i++){cx+=R(-15,15)+(i%2?-5:7);cy+=h/6;d+=`L${tlN(cx)} ${tlN(cy)}`;if(i===3)fork=`M${tlN(cx)} ${tlN(cy)}l${tlN(R(14,24))} ${tlN(h*.14)}l-5 ${tlN(h*.1)}l12 ${tlN(h*.14)}`}
 return `<path d="${d}${fork}" fill="none" stroke="#7fc8ff" stroke-width="${w*2.4}" stroke-opacity=".35" stroke-linejoin="bevel"/><path d="${d}${fork}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linejoin="bevel"/>`}
// water lying flat: bright strokes that widen towards the foot of the picture
function tlRipples(y0,y1,seed,col,n=38,cx=200,spread=190){const R=tlDice(seed);let out='';for(let i=0;i<n;i++){const t=i/n,y=y0+(y1-y0)*t*t+R(0,6),w=R(8,26)+t*46,x=cx+R(-spread,spread)*(.3+t*.7);out+=`<path d="M${tlN(x-w/2)} ${tlN(y)}h${tlN(w)}" stroke="${col}" stroke-width="${tlN(1.4+t*3)}" stroke-linecap="round" opacity="${tlN(R(.35,.85))}"/>`}return out}
const tlStream=(fill,edge,top=262)=>`<path d="M196 ${top}C232 ${top+34} 150 ${top+70} 196 ${top+118}S300 ${top+190} 196 ${top+240}Q132 ${top+282} 112 620H330Q276 ${top+300} 316 ${top+252}C372 ${top+184} 246 ${top+150} 236 ${top+112}S262 ${top+38} 204 ${top}Z" fill="${fill}" stroke="${edge}" stroke-width="3"/>`;

// a blossom tree leaning in from the side: d is which way it leans
function tlBlossom(x,y,s,d,seed){
 const R=tlDice(seed),at=(dx,dy)=>`${tlN(x+d*dx*s)} ${tlN(y+dy*s)}`;
 let out=`<path d="M${at(0,0)}C${at(16,-50)} ${at(-4,-90)} ${at(26,-142)}M${at(8,-66)}Q${at(40,-86)} ${at(66,-96)}M${at(10,-100)}Q${at(-14,-128)} ${at(-26,-150)}" fill="none" stroke="#3a1a22" stroke-width="${tlN(11*s)}" stroke-linecap="round"/>`;
 for(const [cx,cy,r] of [[26,-156,44],[-24,-160,34],[68,-112,32],[62,-168,30],[2,-192,32]]){
  out+=tlDot(x+d*cx*s,y+cy*s,r*s,'#f48fb8',` stroke="${TLINK}" stroke-width="1.6"`);
  for(let i=0;i<14;i++){const a=R(0,6.283),q=R(0,r*.82);out+=tlDot(x+d*(cx+Math.cos(a)*q)*s,y+(cy+Math.sin(a)*q)*s,R(4,8.5)*s,['#ffc3da','#ffe3ee','#e86a9c'][i%3])}}
 return out}

/* ---------- The twelve months ---------- */
const tlValley=(l,r)=>tlPoly([[-10,236],[54,262],[104,300],[196,330],[150,420],[60,520],[-10,620]],l)+tlPoly([[410,230],[350,268],[292,298],[212,330],[268,420],[352,510],[410,620]],r);
const TLART={
 jam:()=>tlSky([[0,'#03101c'],[.2,'#0a4664'],[.34,'#16889c'],[.42,'#a7f0ea'],[1,'#0b2c36']])+tlSpecks(34,3,0,0,400,110,.5,1.3,'#cdf6ff')
  +tlRange(252,66,11,'#0f3c4e')+tlRange(286,44,12,'#0a2b3a')+tlHill(300,26,13,'#0d3440')+tlStream('#2fb7cf','#c6fbff')+tlRipples(300,590,14,'#dffdff',30,200,52)
  +tlValley('#0a2630','#071d27')+tlPines(344,30,15,'#06141c',-6,130,17)+tlPines(352,32,16,'#06141c',276,410,17)
  +tlPoly([[-10,520],[46,486],[92,514],[122,562],[104,620],[-10,620]],'#10313c')+tlPoly([[292,564],[322,516],[362,532],[410,496],[410,620],[300,620]],'#0d2a35')
  +tlPoly([[-6,522],[46,486],[80,508],[40,512],[14,534]],'#6ccbd8',0)+tlPoly([[324,516],[362,532],[404,499],[372,540]],'#6ccbd8',0),
 frenzy:()=>tlSky([[0,'#4b348f'],[.2,'#9a66c8'],[.33,'#f4a8d8'],[.41,'#ffe2ee'],[1,'#3a3478']])
  +tlCloud(80,90,1.3,'#d28fd4')+tlCloud(300,60,1,'#c583d2')+tlCloud(232,142,1.5,'#f7b5dc')+tlCloud(40,176,.9,'#f7b5dc')
  +tlPines(258,54,21,'#5b47a0',-6,410,17)+tlHill(266,10,22,'#7b6fc4',0)+tlPines(282,42,23,'#35286f',-6,150,15)+tlPines(282,42,24,'#35286f',256,410,15)
  +`<path d="M140 268H262Q330 420 424 620H-24Q70 420 140 268Z" fill="#6468c4" stroke="${TLINK}" stroke-width="2"/>`+tlRipples(280,590,25,'#e6e2ff',54,202,150)
  +tlPoly([[-10,300],[60,306],[104,330],[76,372],[94,404],[42,450],[-10,520]],'#d9d3fb')+tlPoly([[410,292],[336,306],[298,336],[326,370],[312,408],[366,456],[410,530]],'#cfc8f8')
  +[[44,520,30],[92,566,22],[334,534,28],[370,580,32],[262,590,18],[132,598,24]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.62}" fill="#463c72" stroke="${TLINK}" stroke-width="2"/><ellipse cx="${x}" cy="${y-r*.3}" rx="${r*.7}" ry="${r*.24}" fill="#e9e6ff"/>`).join(''),
 showdown:()=>tlSky([[0,'#5b3da8'],[.18,'#c56fb4'],[.33,'#ff9d6a'],[.41,'#ffe27a'],[1,'#3f7a1c']])
  +tlCloud(78,96,1.4,'#e58bb4')+tlCloud(314,72,1.2,'#d57cb8')+tlCloud(206,140,1,'#ffb184')+tlGlow(200,238,130,'#fff0a0','sun')+tlDot(200,240,30,'#fff3a6')
  +tlRange(262,88,31,'#6b4a9c','#efe3ff')+tlHill(280,18,32,'#2f5b35')+tlPines(296,40,33,'#1f4a2a')+tlHill(320,22,34,'#8cc52e')+tlHill(400,26,35,'#6fae23')+tlHill(500,30,36,'#4f8f1b')
  +(()=>{const R=tlDice(37);let out='';for(let i=0;i<46;i++){const x=R(0,400),y=R(440,596),s=.6+(y-440)/190;
    out+=i%2?`<path d="M${tlN(x)} ${tlN(y)}v${tlN(14*s)}" stroke="#2c5a14" stroke-width="2"/>`+[0,1,2,3].map(k=>tlDot(x,y-k*4*s,(3.4-k*.55)*s,'#8d5fd6')).join('')
     :[0,1,2,3,4].map(k=>tlDot(x+Math.cos(k*1.256)*4*s,y+Math.sin(k*1.256)*4*s,3*s,i%4?'#fff':'#ffd83a')).join('')+tlDot(x,y,2.4*s,'#f08a1c')}return out})(),
 awakening:()=>tlSky([[0,'#34437f'],[.2,'#7486c0'],[.36,'#f0b8d2'],[.46,'#fff0e2'],[1,'#1f4a3a']])
  +tlCloud(66,78,1.9,'#4f5c97')+tlCloud(306,54,2.1,'#46528a')+tlCloud(188,104,1.5,'#6675ac')+tlCloud(372,150,1.2,'#8b8fc0')+tlCloud(28,168,1.1,'#a79cc4')
  +['#ff7a8a','#ffb25e','#ffe97a','#8fe08a','#7cc4ff','#a996ee'].map((c,i)=>`<path d="M${38+i*8} 292a${162-i*8} ${162-i*8} 0 0 1 ${324-i*16} 0" fill="none" stroke="${c}" stroke-width="8.4" opacity=".85"/>`).join('')
  +(()=>{const R=tlDice(121);let out='';for(let i=0;i<60;i++){const x=R(0,410),y=R(100,262);out+=`<path d="M${tlN(x)} ${tlN(y)}l-6 17" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity="${tlN(R(.2,.6))}"/>`}return out})()
  +tlRange(286,30,122,'#5d6f9e')+tlHill(296,20,123,'#3f7a5a')+tlPines(308,24,124,'#2c5c46',-6,410,15)+tlHill(338,24,125,'#63a35c')+tlHill(430,30,126,'#47884a')+tlHill(540,22,127,'#306a3c')
  +`<ellipse cx="200" cy="486" rx="128" ry="58" fill="#6f9fd8" stroke="${TLINK}" stroke-width="2.4"/><ellipse cx="200" cy="478" rx="96" ry="34" fill="#a9d0f2" opacity=".8"/>`
  +[[160,470,22],[236,500,28],[204,458,14],[262,470,12],[140,504,13]].map(([x,y,r])=>[1,.56].map(k=>`<ellipse cx="${x}" cy="${y}" rx="${tlN(r*k)}" ry="${tlN(r*k*.4)}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".85"/>`).join('')).join('')
  +tlBlossom(14,516,1.1,1,128)+tlBlossom(390,500,.98,-1,129)
  +(()=>{const R=tlDice(130);let out='';for(let i=0;i<90;i++){const x=R(0,400),y=R(320,598),a=Math.round(R(0,180));out+=`<ellipse cx="${tlN(x)}" cy="${tlN(y)}" rx="4.2" ry="2.4" fill="${i%3?'#ffc3da':'#fff0f6'}" transform="rotate(${a} ${tlN(x)} ${tlN(y)})"/>`}return out})(),
 meltdown:()=>tlSky([[0,'#43206e'],[.18,'#8e3f98'],[.32,'#e8708a'],[.43,'#ffc04a'],[.5,'#ff9a3a'],[1,'#2c1038']])
  +tlCloud(90,104,1.6,'#a84c9c')+tlCloud(322,82,1.1,'#94428f')+tlCloud(250,170,1.2,'#f08a78')+tlGlow(200,262,150,'#fff09a','sun')+tlDot(200,262,36,'#ffee8c')
  +tlRange(286,92,41,'#4a2668','#d9a8e8')+tlPines(300,32,42,'#2b1446',-6,130,12)+tlPines(300,32,43,'#2b1446',272,410,12)
  +`<rect y="298" width="400" height="322" fill="#6c3270"/><rect y="298" width="400" height="3" fill="#ffd36b"/>`
  +`<path d="M184 300h32l34 320H150Z" fill="#e8773a" opacity=".3"/><path d="M192 300h16l14 320h-44Z" fill="#ffb04a" opacity=".3"/>`+tlRipples(306,596,44,'#ffd25a',46,200,34)+tlRipples(316,596,45,'#c06aa8',34,200,196),
 jubilee:()=>tlSky([[0,'#0b1040'],[.3,'#33378c'],[.46,'#b0568c'],[.54,'#ff9a6a'],[1,'#141a48']])+tlSpecks(56,51,0,0,400,190,.5,1.4,'#fff4d0')
  +tlHill(334,30,52,'#2a2a66')+`<rect y="344" width="400" height="276" fill="#27336f"/>`+tlRipples(352,596,53,'#ffb45e',40,200,120)+tlRipples(360,596,54,'#8a9be6',30,200,196)
  +[[64,120,1.25],[326,92,1],[244,176,.72],[136,214,.6],[356,236,.8],[46,268,.66],[292,286,.5],[180,76,.5]].map(([x,y,s],i)=>tlGlow(x,y,36*s,'#ffc060','lan'+i)+`<ellipse cx="${x}" cy="${y}" rx="${tlN(12*s)}" ry="${tlN(16*s)}" fill="${i%2?'#ff8a5c':'#ffc44a'}" stroke="${TLINK}" stroke-width="1.6"/><path d="M${tlN(x-5*s)} ${tlN(y-15*s)}c${tlN(-6*s)} ${tlN(9*s)} ${tlN(-6*s)} ${tlN(21*s)} 0 ${tlN(30*s)}M${tlN(x+5*s)} ${tlN(y-15*s)}c${tlN(6*s)} ${tlN(9*s)} ${tlN(6*s)} ${tlN(21*s)} 0 ${tlN(30*s)}" fill="none" stroke="#9c3a22" stroke-width="${tlN(1.2*s)}" opacity=".7"/><path d="M${tlN(x-6*s)} ${tlN(y-16*s)}h${tlN(12*s)}M${tlN(x-6*s)} ${tlN(y+16*s)}h${tlN(12*s)}" stroke="#5a2814" stroke-width="${tlN(4*s)}" stroke-linecap="round"/><path d="M${x} ${tlN(y+18*s)}v${tlN(9*s)}" stroke="#ffd98a" stroke-width="${tlN(2*s)}" stroke-linecap="round"/>`).join('')
  +tlHill(560,16,55,'#10143a')+tlPines(576,44,56,'#0a0d28',-6,110,17)+tlPines(576,44,57,'#0a0d28',300,410,17),
 jolt:()=>tlSky([[0,'#141b2b'],[.24,'#34425e'],[.4,'#62748f'],[.47,'#f0c463'],[1,'#6b4a12']])
  +tlCloud(70,78,2.2,'#232d44')+tlCloud(300,56,2.4,'#1d2639')+tlCloud(196,116,2,'#2b3752')+tlCloud(40,168,1.5,'#2f3d58')+tlCloud(352,160,1.7,'#2b3752')+tlCloud(190,54,1.8,'#202a40')
  +tlBolt(86,112,176,61)+tlBolt(318,104,160,62,3.4)+tlRange(292,26,63,'#3a4866')+tlHill(300,10,64,'#c99527')+tlHill(372,18,65,'#dba832')+tlHill(468,22,66,'#c58f22')+tlHill(548,20,67,'#a8761a')
  +(()=>{const R=tlDice(68);let out='';for(let i=0;i<110;i++){const x=R(-6,406),y=R(330,612),s=.4+(y-330)/190;out+=`<path d="M${tlN(x)} ${tlN(y)}q${tlN(2*s)} ${tlN(-10*s)} ${tlN(7*s)} ${tlN(-15*s)}" fill="none" stroke="${i%3?'#ffe07a':'#7c560f'}" stroke-width="${tlN(1.2*s)}" stroke-linecap="round"/>`}return out})(),
 ambush:()=>tlSky([[0,'#43164a'],[.2,'#9c2f4a'],[.34,'#e4602f'],[.46,'#ffc466'],[1,'#5a1c12']])+tlCloud(84,112,1.3,'#b84546')+tlCloud(330,78,1.6,'#8a2a4c')
  +tlGlow(200,296,150,'#ffe28a','sun')+tlDot(200,296,66,'#ffd460')+tlPoly([[-10,306],[30,304],[40,246],[92,246],[104,292],[128,306]],'#6e2740')+tlPoly([[268,308],[292,290],[300,262],[338,262],[346,232],[386,232],[396,300],[410,304],[410,320],[268,320]],'#7a2c3e')
  +tlHill(316,24,71,'#d9762c')+tlHill(388,44,72,'#bd5524')+tlHill(486,52,73,'#8f3618')+tlHill(560,30,74,'#66220f')
  +[[58,520,1.25],[344,470,.9],[306,566,.65]].map(([x,y,s])=>`<path d="M${x} ${y}v${-72*s}M${x} ${y-30*s}h${-18*s}v${-24*s}M${x} ${y-44*s}h${18*s}v${-22*s}" fill="none" stroke="#33101e" stroke-width="${tlN(11*s)}" stroke-linecap="round" stroke-linejoin="round"/>`).join(''),
 surge:()=>tlSky([[0,'#5161c4'],[.22,'#9d9ae4'],[.36,'#ffd2b6'],[.44,'#fff0cc'],[1,'#4a2030']])
  +tlCloud(70,100,1.8,'#fdf0f4')+tlCloud(318,72,2,'#f4e2f0')+tlCloud(214,158,1.2,'#fff4e6')+tlCloud(24,190,1.2,'#fbe4e8')+tlGlow(200,240,90,'#fff6c8','sun')
  +tlPoly([[-10,268],[58,262],[76,286],[140,282],[158,322],[196,330],[238,300],[286,296],[300,268],[356,262],[374,282],[410,278],[410,620],[-10,620]],'#c2838c')
  +tlPoly([[-10,316],[52,312],[70,356],[128,362],[150,420],[196,438],[252,410],[268,358],[336,350],[350,322],[410,318],[410,620],[-10,620]],'#a85e56')
  +tlStream('#c9c2f2','#f4efff',402)+tlPoly([[-10,388],[64,398],[82,470],[140,486],[118,560],[136,620],[-10,620]],'#8a4432')+tlPoly([[410,380],[340,392],[322,466],[268,488],[300,560],[288,620],[410,620]],'#7a3a2e')
  +[[-10,424,66],[-10,478,84],[332,420,78],[316,508,94],[-10,548,110],[296,566,114]].map(([x,y,w])=>`<path d="M${x} ${y}l${w*.5} ${5} ${w*.5} ${-3}" fill="none" stroke="#f0a878" stroke-width="3" opacity=".7"/>`).join('')
  +[[96,352,1.5,.5],[298,336,1.7,.45],[196,470,1.3,.35],[44,452,1.2,.3]].map(([x,y,s,o])=>tlCloud(x,y,s,'#fff',` opacity="${o}"`)).join('')+tlPines(596,34,81,'#3c4a2a',-6,86,20)+tlPines(600,34,82,'#3c4a2a',326,410,20),
 outbreak:()=>`<radialGradient id="end" cx="200" cy="304" r="330" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".13" stop-color="#ffb649"/><stop offset=".36" stop-color="#b9500f"/><stop offset=".66" stop-color="#561d06"/><stop offset="1" stop-color="#260d03"/></radialGradient><rect width="400" height="600" fill="url(#end)"/>`
  +`<path d="M186 318H214L330 620H70Z" fill="#7c3a14" stroke="#2a1006" stroke-width="2"/><path d="M194 320H206L250 620H150Z" fill="#e8a052" opacity=".55"/>`
  +[[30,262,330,4],[48,214,352,7],[78,150,398,12],[124,66,468,20],[188,-40,590,34]].map(([w,top,foot,wide])=>[-1,1].map(d=>`<path d="M${200+d*w} ${foot}C${200+d*w*.86} ${tlN(top+(foot-top)*.42)} ${200+d*w*.78} ${tlN(top+18)} ${200-d*3} ${top}" fill="none" stroke="#2a1006" stroke-width="${wide}" stroke-linecap="round"/><path d="M${tlN(200+d*w*.9)} ${tlN(top+(foot-top)*.5)}q${tlN(d*w*.34)} ${tlN(-w*.12)} ${tlN(d*w*.56)} ${tlN(-w*.5)}M${tlN(200+d*w*.7)} ${tlN(top+(foot-top)*.17)}q${tlN(d*w*.1)} ${tlN(-w*.34)} ${tlN(d*w*.42)} ${tlN(-w*.42)}" fill="none" stroke="#2a1006" stroke-width="${tlN(wide*.36)}" stroke-linecap="round"/>`).join('')).join('')
  +(()=>{const R=tlDice(91),cols=['#d9580f','#f08a1c','#a83c08','#ffab2e','#7e2a06'];let out='';
    for(let i=0;i<260;i++){const x=R(-20,420),y=R(-20,250),mid=Math.hypot((x-200)/1.1,y-250);if(mid<105)continue;out+=`<ellipse cx="${tlN(x)}" cy="${tlN(y)}" rx="${tlN(R(6,17))}" ry="${tlN(R(4,10))}" fill="${cols[i%5]}" transform="rotate(${Math.round(R(-60,60))} ${tlN(x)} ${tlN(y)})"/>`}
    for(let i=0;i<170;i++){const x=R(-10,410),y=R(390,605);if(Math.abs(x-200)<(y-318)*.28&&i%3)continue;const s=.5+(y-390)/200;out+=`<ellipse cx="${tlN(x)}" cy="${tlN(y)}" rx="${tlN(6*s)}" ry="${tlN(3*s)}" fill="${cols[i%5]}" transform="rotate(${Math.round(R(-80,80))} ${tlN(x)} ${tlN(y)})"/>`}
    for(let i=0;i<20;i++){const x=R(40,360),y=R(120,420),a=Math.round(R(0,360));out+=`<path d="M0 -7L2 -2L7 -3L4 1L6 5L0 3L-6 5L-4 1L-7 -3L-2 -2Z" fill="${cols[i%4]}" transform="translate(${tlN(x)} ${tlN(y)}) rotate(${a})"/>`}return out})(),
 nightfall:()=>tlSky([[0,'#050a24'],[.22,'#16265e'],[.4,'#3f64ae'],[1,'#071426']])+tlSpecks(90,101,0,0,400,240,.4,1.5,'#e8f1ff')
  +tlGlow(214,104,92,'#bcd6ff','moon')+`<path d="M222 64a44 44 0 1 1-44 66a36 36 0 0 0 44-66Z" fill="#f2f7ff" stroke="${TLINK}" stroke-width="1.6"/>`
  +tlCloud(78,150,1.5,'#263a78')+tlCloud(330,188,1.3,'#263a78')+tlRange(284,88,102,'#16285a')+tlHill(302,34,103,'#123048')+tlPines(318,28,104,'#0c2434',-6,410,13)
  +tlPoly([[-10,268],[60,330],[150,376],[176,420],[90,560],[-10,620]],'#0d2a36')+tlPoly([[410,258],[344,330],[250,376],[226,420],[320,560],[410,620]],'#0b2430')+tlHill(440,30,105,'#12402f')+tlHill(530,26,106,'#0d3024')
  +(()=>{const R=tlDice(107);let out='';for(let i=0;i<70;i++){const x=R(0,400),y=R(442,598),s=.55+(y-442)/200,c=i%5<3?'#6fa8ff':'#ffb547';if(Math.abs(x-200)<30&&i%4)continue;out+=[0,1,2,3,4].map(k=>tlDot(x+Math.cos(k*1.256)*3.4*s,y+Math.sin(k*1.256)*3.4*s,2.7*s,c)).join('')+tlDot(x,y,1.7*s,'#fff6d0')}
    for(let i=0;i<34;i++){const x=R(10,390),y=R(330,560);out+=tlDot(x,y,4.6,'#ffd86a',' opacity=".22"')+tlDot(x,y,1.6,'#fff2a8')}return out})(),
 deadlock:()=>tlSky([[0,'#201a40'],[.2,'#5e3f72'],[.34,'#d3808a'],[.43,'#ffd0a6'],[1,'#8a7aa8']])
  +tlCloud(96,86,2,'#4c3366')+tlCloud(310,118,1.8,'#7b4a78')+tlRange(278,110,111,'#655a88','#f6f1ff')+tlRange(300,48,112,'#4d4270','#e8e0f6')+tlPines(316,26,113,'#29304c',-6,410,11)
  +tlHill(322,20,114,'#d9cde8')+tlHill(420,30,115,'#e9def2')+tlHill(520,24,116,'#cbbbdd')+tlGlow(200,462,120,'#ffd27a','tree')
  +`<path d="M188 484h24v22h-24z" fill="#5c3318" stroke="${TLINK}" stroke-width="2"/>`+[[200,344,34,44],[200,372,48,52],[200,404,62,56],[200,438,76,50]].map(([x,y,w,h])=>tlPoly([[x,y],[x+w,y+h],[x+w*.45,y+h-7],[x,y+h+4],[x-w*.45,y+h-7],[x-w,y+h]],'#1f6b3e')).join('')
  +[[190,384,'#e8323c'],[216,398,'#ffd23f'],[174,424,'#ffd23f'],[206,430,'#3ea0e8'],[232,442,'#e8323c'],[152,468,'#e8323c'],[186,462,'#ffd23f'],[222,472,'#ffd23f'],[250,478,'#3ea0e8'],[200,408,'#fff']].map(([x,y,c])=>tlDot(x,y,5,c,` stroke="${TLINK}" stroke-width="1.2"`)).join('')
  +`<path d="M200 322l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z" fill="#ffe25a" stroke="${TLINK}" stroke-width="2"/>`
  +[[146,490,26,'#d8323c'],[228,494,22,'#2f9a66'],[252,502,16,'#d8323c'],[176,500,16,'#e8a21c']].map(([x,y,s,c])=>`<rect x="${x}" y="${y}" width="${s}" height="${s*.75}" fill="${c}" stroke="${TLINK}" stroke-width="2"/><path d="M${x+s/2} ${y}v${s*.75}" stroke="#ffe9a8" stroke-width="3.4"/>`).join('')
  +tlSpecks(150,117,0,0,400,600,.7,2.4,'#fff',' opacity=".85"')
};
// lac is the three steps of every panel, night the things that sit down into it, acc what you press. The two title
// colours are the month's name on posters and cards
const tlMonth=(name,art,[a,b,c],glow,deep,night,night2,acc,mute,title)=>({name,art,a,b,c,glow,deep,night,night2,acc,mute,title});
const TL_MONTHS=[
 tlMonth('January Jam','jam',['#10627b','#0c526c','#083c52'],'#2397ab','#04202c','#0b1c2f','#1a3a52','#8fe9f4','#d2f1f7',['#e9fbff','#4fd6ee']),
 tlMonth('February Frenzy','frenzy',['#604394','#523784','#3c2866'],'#b065bd','#1e1138','#1d1642','#352a6c','#ffb8e8','#efdcff',['#ffd3f4','#8fd0ff']),
 tlMonth('March Mayhem','showdown',['#3d6b1f','#33591a','#254411'],'#86a82c','#132607','#271d4a','#433579','#d6f45c','#e6f7cc',['#f2ff9c','#86d824']),
 tlMonth('April Awakening','awakening',['#9c3d6c','#87335d','#672547'],'#e884ae','#2b0c1e','#12303a','#1f4a55','#ffc3da','#ffdfec',['#ffe6f0','#ff7fb0']),
 tlMonth('May Meltdown','meltdown',['#7b3b87','#692f75','#4f2059'],'#d9743b','#25102b','#2a1340','#4a2463','#ffd343','#f8dcee',['#fff19a','#ffb51c']),
 tlMonth('June Jubilee','jubilee',['#2e418f','#26357a','#1b2760'],'#c9546f','#0c1132','#141a3e','#2b3669','#ffcb6e','#dadefd',['#ffe3a4','#ff8660']),
 tlMonth('July Jolt','jolt',['#43576f','#384a61','#29384c'],'#a8842f','#111925','#131e2f','#28384e','#ffe14c','#dde9f4',['#fff5a8','#ffc21e']),
 tlMonth('August Ambush','ambush',['#993824','#88301d','#6a2112'],'#dd752b','#360e07','#2a142f','#49294a','#ffd28c','#ffdfce',['#ffe0a0','#ff6a3a']),
 tlMonth('September Surge','surge',['#4d559f','#41478b','#313570'],'#c9763f','#171a40','#221d46','#3a3370','#ffb54a','#e3e4ff',['#ffd34a','#8fdc3a']),
 tlMonth('October Outbreak','outbreak',['#9b4109','#86380a','#672a06'],'#e2851f','#2a1003','#2b160a','#4d2813','#ffc845','#ffe0c6',['#ffd068','#f0640f']),
 tlMonth('November Nightfall','nightfall',['#213d7d','#1a326b','#122453'],'#3f70bf','#07102e','#0c1537','#1f2f60','#ffd36a','#d8e5ff',['#fff0a0','#6fd8d0']),
 tlMonth('December Deadlock','deadlock',['#8e2030','#7a1b29','#5b121d'],'#bd4a40','#29070c','#0f3325','#1c5840','#ffd86a','#ffe2de',['#ffd76a','#e8432c'])];

// this month, by the same clock the league runs on (versus.sql counts months in UTC)
const tlPref=()=>{try{return JSON.parse(localStorage.getItem('chasingdots.theme'))||{}}catch{return{}}};
const tlSet=v=>{try{localStorage.setItem('chasingdots.theme',JSON.stringify({...tlPref(),...v}))}catch{}tlTheme()};
const tlIndex=()=>{const p=+tlPref().preview;return p>=1&&p<=12?p-1:new Date().getUTCMonth()};
const tlNow=()=>TL_MONTHS[tlIndex()];
const tlOn=()=>tlPref().mode!=='classic';
const tlURLs={};
const tlScene=m=>tlURLs[m.art]??=`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="800" height="1200" preserveAspectRatio="xMidYMid slice">${TLART[m.art]()}</svg>`)}`;

/* ---------- The crests ---------- */
let tlIds=0;
const tlWord=(x,y,size,width,text,fill,line=0,weight=900)=>`<text x="${x}" y="${y}" text-anchor="middle" textLength="${width}" lengthAdjust="spacingAndGlyphs" font-family='${TLFONT}' font-size="${size}" font-weight="${weight}" fill="${fill}"${line?` stroke="${TLINK}" stroke-width="${line}" paint-order="stroke" stroke-linejoin="round"`:''}>${text}</text>`;
// the badge: a shield, a bolt over its top edge, the name across it
function tlBadge(label='Tempest League'){
 const id='tlb'+(++tlIds),shield='M100 30L176 56L170 88L190 96L182 138Q154 180 100 204Q46 180 18 138L10 96L30 88L24 56Z';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 214" class="tlbadge" role="img" aria-label="${label}">
 <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10241a"/><stop offset=".6" stop-color="#1c4a26"/><stop offset="1" stop-color="#c9ea4a"/></linearGradient>
 <path d="${shield}" fill="#cfd3d8" stroke="${TLINK}" stroke-width="5" stroke-linejoin="round"/>
 <path d="${shield}" fill="url(#${id}g)" stroke="${TLINK}" stroke-width="3" transform="translate(9 10.5) scale(.91)"/>
 <path d="${shield}" fill="none" stroke="#8fd63c" stroke-width="3.4" transform="translate(16 18.6) scale(.84)"/>
 <path d="M112 4L78 66H98L86 108L132 50H108L134 4Z" fill="#fff" stroke="#22a6e8" stroke-width="5" stroke-linejoin="round"/>
 <path d="M112 4L78 66H98L86 108L132 50H108L134 4Z" fill="none" stroke="${TLINK}" stroke-width="1.6"/>
 <path d="M8 96H192L184 160H16Z" fill="#0d1a14" opacity=".92"/>
 ${tlWord(100,132,38,170,'TEMPEST','#fff6e4',4)}${tlWord(100,154,15,92,'LEAGUE','#ffd24a',2,800)}
 <path d="M30 149h16M154 149h16" stroke="#ffd24a" stroke-width="3" stroke-linecap="round"/></svg>`}
// the full crest: a storm at sunset seen down a sight, a target rifle across it, the name below
function tlCrest(){
 const id='tlc'+(++tlIds),shield='M28 62Q66 52 120 12Q174 52 212 62V170L224 180L210 232Q178 272 120 296Q62 272 30 232L16 180L28 170Z';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300" class="tlcrest" role="img" aria-label="Tempest League">
 <clipPath id="${id}c"><circle cx="120" cy="96" r="70"/></clipPath>
 <linearGradient id="${id}s" x1="0" y1="18" x2="0" y2="96" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0c1433"/><stop offset=".55" stop-color="#3a2a4c"/><stop offset=".84" stop-color="#c2461c"/><stop offset="1" stop-color="#ffb02e"/></linearGradient>
 <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a1a"/><stop offset="1" stop-color="#a8e04a"/></linearGradient>
 <path d="${shield}" fill="#0c1a17" stroke="${TLINK}" stroke-width="9" stroke-linejoin="round"/>
 <path d="${shield}" fill="none" stroke="#48c23a" stroke-width="5" stroke-linejoin="round"/>
 <circle cx="120" cy="96" r="76" fill="${TLINK}"/>
 <g clip-path="url(#${id}c)"><rect x="42" y="18" width="156" height="78" fill="url(#${id}s)"/>
  ${tlCloud(78,58,1.25,'#1a2246')}${tlCloud(168,52,1.35,'#151c3a')}${tlCloud(120,40,1.5,'#202a52')}
  ${tlBolt(78,44,54,5,2.2)}${tlBolt(170,36,60,9,2.4)}
  ${tlGlow(120,96,40,'#ffe27a',id+'u')}<path d="M101 96a19 19 0 0 1 38 0Z" fill="#ffe25a"/>
  <path d="M42 96V84l22-14 12 10 14-8 12 24ZM198 96V82l-20-13-14 11-12-6-14 22Z" fill="#241228"/>
  <rect x="42" y="96" width="156" height="80" fill="#3a1610"/>${tlRipples(100,170,7,'#ff9a2e',26,120,62)}${tlRipples(99,140,8,'#ffe27a',12,120,14)}</g>
 <circle cx="120" cy="96" r="73" fill="none" stroke="url(#${id}r)" stroke-width="6"/>
 <path d="M120 24V150M48 96H192" stroke="#ff8a1a" stroke-width="2.4"/>
 <path d="M115 44h10M115 61h10M115 78h10M66 91v10M84 91v10M102 91v10M138 91v10M156 91v10M174 91v10" stroke="#ff8a1a" stroke-width="2"/>
 <path d="M46 96h18M176 96h18M120 20v18" stroke="#ff5a1f" stroke-width="7"/>
 <g stroke="${TLINK}" stroke-width="2.2" stroke-linejoin="round">
  <path d="M18 146q7-3 8 3v31q-1 6-8 3Z" fill="#8d97a8"/><path d="M26 152h26l6 6h22l12-6h14v17H88l-5 5-9 1-7 14H53l4-16-6-5H26Z" fill="#c8232c"/>
  <path d="M30 143h34q6 2 4 7H32q-6-1-2-7Z" fill="#2b3852"/><path d="M92 153h66v13H92Z" fill="#dfe6ee"/><path d="M106 166h16v9h-16Z" fill="#2b3852"/>
  <path d="M158 156h58v6h-58Z" fill="#8d97a8"/><path d="M146 165h46q7 1 7 5t-7 5h-46Z" fill="#c8232c"/>
  <path d="M112 153v-6h8v6" fill="#2b3852"/><rect x="102" y="138" width="28" height="11" rx="3" fill="#2b3852"/><rect x="207" y="145" width="16" height="12" rx="6" fill="#2b3852"/><path d="M211 157h8v5h-8Z" fill="#2b3852"/></g>
 <path d="M36 184H204L192 244H48Z" fill="#0c1a17"/>
 ${tlWord(120,221,46,176,'TEMPEST','#fff3dc',5)}${tlWord(120,244,17,86,'LEAGUE','#ff8f2a',2.4,800)}
 <path d="M52 238h18M170 238h18" stroke="#7fd43a" stroke-width="3.4" stroke-linecap="round"/>
 <path d="M84 254L120 276L156 254L120 266Z" fill="#c9ea4a"/></svg>`}

/* ---------- Cards to save and post ----------
   The league's templates, in code: champion, top three, results, leaderboard, a new team, champions of the week.
   One is painted on a canvas, 1080 by 1620 like the originals, shown full screen, then shared or saved */
const tlImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const tlSVG=(svg,w,h)=>tlImg('data:image/svg+xml,'+encodeURIComponent(svg.replace('<svg ',`<svg width="${w}" height="${h}" `)));
const tlPlain=s=>String(s??'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;/g,"'").replace(/&quot;/g,'"');
// one line of lettering, shrunk until it fits
function tlText(g,text,x,y,size,{max=940,weight=900,fill='#fff7ef',line=0,align='center',soft=0}={}){
 const font=()=>g.font=`${weight} ${size}px ${TLFONT}`;text=tlPlain(text);font();
 while(g.measureText(text).width>max&&size>18){size-=2;font()}
 g.textAlign=align;g.textBaseline='alphabetic';g.lineJoin='round';
 if(line){g.lineWidth=line;g.strokeStyle=TLINK;g.strokeText(text,x,y)}
 if(soft){g.shadowColor='#000000a6';g.shadowBlur=soft;g.shadowOffsetY=4}
 g.fillStyle=fill;g.fillText(text,x,y);g.shadowColor='transparent';g.shadowBlur=g.shadowOffsetY=0;return size}
const tlFade=(g,y0,y1,stops)=>{const f=g.createLinearGradient(0,y0,0,y1);stops.forEach(([o,c])=>f.addColorStop(o,c));return f};
function tlBox(g,x,y,w,h,r,fill,stroke,lw=3){g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function tlRule(g,y,col){const f=g.createLinearGradient(90,0,990,0);f.addColorStop(0,col+'00');f.addColorStop(.5,col);f.addColorStop(1,col+'00');g.fillStyle=f;g.fillRect(90,y,900,6);
 const d=g.createRadialGradient(540,y+3,0,540,y+3,60);d.addColorStop(0,'#ffffffe6');d.addColorStop(.3,col+'99');d.addColorStop(1,col+'00');g.fillStyle=d;g.fillRect(480,y-57,120,120)}
// the name plate from the new-team template, shot through at both ends
function tlPlate(g,y,text){
 tlBox(g,110,y,860,120,16,tlFade(g,y,y+120,[[0,'#ffb347'],[.5,'#e8730f'],[1,'#a84b05']]),TLINK,7);
 for(const [x,dy,r] of [[160,52,15],[200,34,9],[920,44,14],[882,80,10]]){g.fillStyle='#fff4d6';g.beginPath();for(let i=0;i<14;i++){const a=i/14*6.283,q=r*(i%2?1.15:2);g.lineTo(x+Math.cos(a)*q,y+dy+Math.sin(a)*q)}g.fill();g.fillStyle='#1b120c';g.beginPath();g.arc(x,y+dy,r,0,6.283);g.fill()}
 if(text)tlText(g,text,540,y+82,62,{max:640,line:10})}
async function tlCard(c){
 const m=c.month||tlNow(),cv=document.createElement('canvas');cv.width=1080;cv.height=1620;const g=cv.getContext('2d');
 try{await Promise.all([document.fonts.load(`900 80px Archivo`,'A'),document.fonts.load(`700 40px Archivo`,'A')])}catch{}
 const [art,crest]=await Promise.all([tlImg(tlScene(m)),tlSVG(c.badge?tlBadge():tlCrest(),c.badge?600:600,c.badge?642:750)]);
 g.drawImage(art,0,0,1080,1620);
 g.fillStyle=tlFade(g,0,1620,[[0,m.deep+'80'],[.22,m.deep+'8c'],[.34,m.deep+'c7'],[.82,m.deep+'bf'],[1,m.deep+'e0']]);g.fillRect(0,0,1080,1620);
 tlBox(g,26,26,1028,1568,34,null,m.acc+'b3',4);
 const cw=c.badge?340:352,ch=c.badge?364:440;g.drawImage(crest,540-cw/2,c.badge?80:48,cw,ch);
 let y=600;
 const title=tlFade(g,y-96,y,[[0,'#ffffff'],[.45,m.title[0]],[1,m.title[1]]]);
 tlText(g,c.head,540,y,116,{fill:title,line:16,soft:18});
 if(c.head2){y+=96;tlText(g,c.head2.toUpperCase(),540,y,84,{fill:tlFade(g,y-64,y,[[0,'#ffffff'],[1,'#c9cfdb']]),line:13,soft:16,max:920})}
 tlRule(g,y+28,m.title[1]);y+=100;
 if(c.sub){tlText(g,c.sub,540,y,42,{weight:700,fill:m.mute,soft:8});y+=74}
 if(c.plate!==undefined){tlPlate(g,y-20,c.plate);y+=190}
 if(c.name){const n=tlText(g,c.name,540,y+40,92,{line:12});y+=n+28}
 if(c.big){tlText(g,c.big,540,y+150,190,{fill:tlFade(g,y,y+160,[[0,'#ffffff'],[.4,m.acc],[1,tlMix(m.acc,'#000000',.2)]]),line:18});y+=200}
 if(c.line){tlText(g,c.line,540,y+14,44,{weight:700,soft:8});y+=84}
 if(c.boxes){const w=292;for(let i=0;i<3;i++){const x=90+i*(w+12);tlBox(g,x,y,w,330,18,m.night+'cc',m.acc+'80');
    const b=c.boxes[i]||[];if(b[0])tlText(g,b[0],x+w/2,y+84,34,{max:w-30,weight:800,fill:m.acc});if(b[1])tlText(g,b[1],x+w/2,y+180,46,{max:w-30});if(b[2])tlText(g,b[2],x+w/2,y+264,54,{max:w-30,fill:m.title[0]})}y+=370}
 if(c.rows){const room=1500-y,h=Math.min(96,Math.floor(room/Math.max(1,c.rows.length))-12);
  c.rows.forEach(([a,b,hot],i)=>{const top=y+i*(h+12),ty=top+h/2+15,medal=c.medals&&i<3?['#f2b929','#c3cbd2','#d08a50'][i]:null;
   tlBox(g,90,top,900,h,14,hot?m.acc+'40':m.night+'c4',hot?m.acc:'#ffffff26',hot?4:2);
   if(medal){g.fillStyle=medal;g.beginPath();g.arc(136,top+h/2,Math.min(24,h*.34),0,6.283);g.fill();g.strokeStyle=TLINK;g.lineWidth=4;g.stroke()}
   if(a)tlText(g,a,medal?180:122,ty,42,{max:b?560:800,weight:800,align:'left'});
   if(b)tlText(g,b,958,ty,42,{max:240,weight:800,align:'right',fill:m.title[0]})});y+=c.rows.length*(h+12)}
 if(c.panel){tlBox(g,90,y,900,c.panel.length*104+28,22,m.night+'d9',m.acc+'66');
  c.panel.forEach(([k,v],i)=>{const by=y+82+i*104;tlText(g,k,128,by,34,{align:'left',weight:800,fill:m.acc});if(v)tlText(g,v,952,by,40,{max:540,align:'right',weight:700});
   if(i<c.panel.length-1){g.fillStyle='#ffffff2e';g.fillRect(128,by+32,824,2)}})}
 tlText(g,c.foot??`Chasing Dots, ${m.name}`,540,1558,34,{weight:800,fill:m.mute,soft:6});
 return cv}

let tlOpen=null;
function tlClose(){if(!tlOpen)return;const {box,was,back,key}=tlOpen;tlOpen=null;removeEventListener('keydown',key,true);box.remove();for(const [el,v] of was)el.inert=v;back?.focus?.({preventScroll:true})}
async function tlShow(spec,name='chasing-dots-card'){
 if(tlOpen)return;let cv,blob;
 try{cv=await tlCard(spec);blob=await new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(Error('no picture')),'image/png'))}catch(e){console.warn('Card',e);if(typeof note==='function')note('That card couldn’t be drawn on this device.');return}
 if(tlOpen)return;
 const file=new File([blob],`${name}.png`,{type:'image/png'}),
  share=matchMedia('(pointer:coarse)').matches&&!!navigator.canShare?.({files:[file]}),back=document.activeElement,box=document.createElement('div');
 box.id='tlview';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Your card');
 box.innerHTML=`<img alt="${esc(tlPlain([spec.head,spec.head2,spec.name||spec.plate,spec.big,spec.line].filter(Boolean).join(', ')))}" src="${cv.toDataURL('image/png')}"><p>You can also press and hold the picture to save it.</p><div class="acts"><button type="button" class="go" id="tlsave">${share?'Share':'Save picture'}</button><button type="button" class="alt" id="tlshut">Close</button></div>`;
 const was=[...document.body.children].map(el=>[el,el.inert]);for(const [el] of was)el.inert=true;
 const key=e=>{if(e.key==='Escape'){e.preventDefault();tlClose()}e.stopImmediatePropagation()}; // nothing behind it hears a key
 addEventListener('keydown',key,true);document.body.appendChild(box);tlOpen={box,was,back,key};
 box.onclick=e=>{if(e.target===box)tlClose()};
 box.querySelector('#tlshut').onclick=tlClose;
 box.querySelector('#tlsave').onclick=async()=>{
  if(share){try{await navigator.share({files:[file],title:'Chasing Dots'});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9000)};
 box.querySelector('#tlsave').focus({preventScroll:true})}

/* ---------- The league's own heading ---------- */
const tlBanner=(m,text)=>`<div class="tlbanner" style="--a:${m.title[0]};--b:${m.title[1]};background-image:linear-gradient(90deg,${m.deep}e6,${m.deep}80 70%,${m.deep}33),url(&quot;${tlScene(m)}&quot;)">${tlCrest()}<div><h3>Tempest League</h3><b>${m.name}</b>${text?`<p>${text}</p>`:''}</div></div>`;

/* ---------- The theme ---------- */
const tlMix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
function tlCSS(m){
 const art=tlScene(m),lip=tlMix(m.c,'#000000',.45),
  lac=`linear-gradient(180deg,#ffffff24,#ffffff0d 46px,#ffffff00 88px),radial-gradient(120% 90% at 0 0,${m.glow}59,${m.glow}00 62%),linear-gradient(180deg,${m.a},${m.b} 45%,${m.c})`;
 return `:root{--lac:${lac};--tile:linear-gradient(180deg,${tlMix(m.a,'#ffffff',.2)} 0,${tlMix(m.a,'#ffffff',.08)} 44%,${m.a} 45%,${m.b});--deep:${m.deep};--night:${m.night};--night2:${m.night2};
 --navy:linear-gradient(180deg,${tlMix(m.night2,'#ffffff',.16)} 0,${m.night2} 46%,${m.night} 47%,${tlMix(m.night,'#000000',.2)});--gold:${m.acc};--yellow:${m.acc};
 --gloss:linear-gradient(180deg,${tlMix(m.acc,'#ffffff',.5)} 0,${tlMix(m.acc,'#ffffff',.14)} 46%,${m.acc} 47%,${tlMix(m.acc,'#000000',.09)});--mute:${m.mute};--burnt:${m.a};--lip:${lip};--lip2:${lip};--veil:${m.deep}d1;--well:${m.deep}4d;--track:${m.deep}8c}
 #title{background:linear-gradient(100deg,${m.deep}f2 0,${m.deep}b3 30%,${m.deep}00 58%),url("${art}") center/cover no-repeat ${m.deep}}
 @media(max-width:760px){#title{background:linear-gradient(180deg,${m.deep}e6 0,${m.deep}80 30%,${m.deep}00 50%,${m.deep}d9 70%,${m.deep}f2 100%),url("${art}") center/cover no-repeat ${m.deep}}}
 #hub{background:linear-gradient(${m.deep}a6,${m.deep}8c),url("${art}") center/cover no-repeat ${m.deep}}
 .event{--ridge:${m.b}}#dlg #lfig,#dlg .mirror{background:${m.a}}select option{background:${m.c}}
 @media(max-width:700px){#make .figbox{background:linear-gradient(${m.a},${m.b})}}`}
function tlTheme(){
 let el=document.getElementById('tltheme');
 if(!el){el=document.createElement('style');el.id='tltheme';document.body.appendChild(el)}
 const m=tlNow(),css=tlOn()?tlCSS(m):'';
 if(el.textContent!==css)el.textContent=css;
 const chip=document.getElementById('tlchip');
 if(chip){const html=`${tlBadge()}<span><b>${m.name}</b>This month in the Tempest League</span>`;if(chip.dataset.m!==m.name){chip.dataset.m=m.name;chip.innerHTML=html}}}
// a theme is only paint: if it ever fails, the game carries on in its own colours
try{tlTheme()}catch(e){console.warn('Theme',e)}
setInterval(()=>{try{tlTheme()}catch{}},6e5); // a page left open over the turn of the month changes with it
