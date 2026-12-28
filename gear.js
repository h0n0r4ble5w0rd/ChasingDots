// What the kit looks like: a drawing for every slot at every level, the lobby they sit in, and the shop pictures.
// The colour tells you the level, from grey (what you started with) up to gold (the last one).
const RAMP=[['#9aa3ad','#6f7986'],['#17a6b5','#0d727d'],['#1c74b0','#135079'],['#2f9a66','#1f6e48'],['#cf1f2b','#8f131b'],['#7a4fb0','#543479'],['#e8731c','#a9500c'],['#2b3852','#131b2d']];
const GOLD=['#f2b824','#a87a06'],INK='#14213d',SNOW='#fbfaf4',WOOD=['#a0673a','#754823'],STEEL=['#c3cbd2','#8896ad'];
const slotOf=id=>KIT.find(q=>q.id===id);
const paint=(id,lv)=>lv>=slotOf(id).ups.length?GOLD:RAMP[Math.min(lv,RAMP.length-1)];

/* small SVG words: box, dot, filled path, stroked line, group of dashes for "nothing here yet" */
const bx=(x,y,w,h,f,r=0,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${more}/>`;
const dt=(x,y,r,f,more='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${more}/>`;
const fl=(d,f,more='')=>`<path d="${d}" fill="${f}"${more}/>`;
const ln=(d,s,w,more='')=>`<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const none=d=>`<path d="${d}" fill="#14213d0d" stroke="#14213d55" stroke-width="2.5" stroke-dasharray="5 5"/>`;
const starAt=(x,y,r,f=GOLD[0])=>fl(Array.from({length:10},(_,i)=>{const a=Math.PI*(i/5-.5),q=i%2?r*.45:r;return `${i?'L':'M'}${(x+Math.cos(a)*q).toFixed(1)} ${(y+Math.sin(a)*q).toFixed(1)}`}).join('')+'z',f,` stroke="${GOLD[1]}" stroke-width="1"`);
const shirt=(x,y,w,a,b)=>`<g transform="translate(${x} ${y}) scale(${w/60})">${fl('M20 0q10 8 20 0l20 10-7 18-9-4v40H16V24l-9 4-7-18z',a)}${fl('M44 24l9 4 7-18-9-4.5z M44 24v40h-8V20z',b)}</g>`;

/* Each drawing lives in a 100 by 100 box with its feet on y=96. v: level, a and b: that level's two colours */
const ART={
 jacket(v,a,b){if(!v)return fl('M36 14q14-10 28 0l22 12-9 22-9-4v46H32V44l-9 4-9-22z','#5d6470')+fl('M36 14q14 26 28 0-14-8-28 0z','#444b57')+fl('M36 66h28l5 18H31z','#0002')+ln('M46 30v14M54 30v14',SNOW,2);
  const c=v===1?['#d2ae72','#a98449']:[a,b];
  return fl('M36 8h28l24 14-10 28-9-4v48H31V46l-9 4-10-28z',c[0])+fl('M64 8l24 14-10 28-9-4v48H58V16z',c[1])+bx(43,4,14,10,c[1],3)+ln('M50 16v76',INK,2.5)
  +(v>=2?[30,48,66].map(y=>bx(34,y,32,6,INK,2)+bx(46,y-1,8,8,STEEL[0],1)).join(''):'')+(v>=3?fl('M31 14h15v18H31z','#00000033')+ln('M31 14h15v18H31z',SNOW,1.5):'')
  +(v>=4?ln('M24 26l-6 18M76 26l6 18',SNOW,4):'')+(v>=5?ln('M36 8l14 14 14-14',SNOW,3)+starAt(64,24,8,SNOW):'')},
 trousers(v,a,b){const c=!v?['#3b5b8c','#2c4670']:v===1?['#c4a06a','#9a7b49']:[a,b];
  return fl('M28 6h44l8 90H57L50 36l-7 60H20z',c[0])+fl('M58 6h14l8 90H64z',c[1])+bx(28,6,44,9,v?INK:c[1],2)+(v?'':ln('M38 16l-3 12M62 16l3 12',SNOW,2))
  +(v>=1?ln('M50 15v20',INK,2):'')+(v>=2?bx(24,58,18,18,'#8a6a3a',4)+bx(59,58,18,18,'#8a6a3a',4):'')+(v>=3?[22,30].map(y=>bx(26,y,48,4,INK)).join('')+bx(46,21,8,14,STEEL[0],2):'')
  +(v>=4?ln('M31 16l-6 76M70 16l6 76',SNOW,4):'')+(v>=5?starAt(50,10,8,SNOW):'')},
 boots(v,a,b){const one=x=>!v?fl(`M${x} 58h16l6 12 18 6v14H${x-4}z`,'#d9dde2')+bx(x-4,88,42,6,'#56606e',2)+ln(`M${x+8} 64l10 6M${x+10} 72l10 5`,INK,1.8)
   :fl(`M${x} ${v>1?34:46}h20v34l18 6v12H${x-4}z`,a)+fl(`M${x+12} ${v>1?34:46}h8v34l18 6v12H${x+12}z`,b)+bx(x-4,86,44,v>2?9:8,v>2?INK:'#3a3f4d',2)+(v>=2?bx(x-2,50,24,7,INK,2)+bx(x+6,49,7,9,STEEL[0],1):'')+(v>=3?ln(`M${x-2} 91h38`,GOLD[0],2.5):'')+(v>=4?starAt(x+9,68,7,SNOW):'');
  return one(10)+one(54)},
 glove(v,a,b){const skin='#e8b88c',hand=c=>fl('M32 96V66L14 46q-6-10 4-12l18 12V16q0-9 8-9t7 9v-6q1-8 8-8t8 9v6q2-8 8-7t7 9v8q2-7 8-6t6 9v34q0 22-12 30z',c);
  return !v?hand(skin)+ln('M45 22v24M60 20v26M75 26v22','#c9926a',2.5):hand(a)+bx(32,80,52,16,b,3)+(v>=2?[30,52,66].map((x,i)=>bx(x+8,58-i*4,10,16,'#00000040',4)).join(''):'')+(v>=3?ln('M45 16v30M60 14v32M75 20v28',SNOW,3)+bx(32,86,52,4,INK):'')+(v>=4?starAt(58,66,11,SNOW):'')},
 under(v,a,b){if(!v)return fl('M36 16q14 10 28 0l24 12-9 20-11-5v49H32V43l-11 5-9-20z',SNOW,` stroke="${STEEL[1]}" stroke-width="2"`);
  return fl('M36 12q14 10 28 0l18 10 10 62-13 3-9-44v49H30V43l-9 44-13-3 10-62z',a)+fl('M64 12l18 10 10 62-13 3-9-44v49H56V18z',b)+(v>=2?[82,87,92].map(y=>ln(`M31 ${y}h38`,INK,2.5)).join('')+bx(40,8,20,11,b,4):'')+(v>=3?ln('M30 40q20 14 40 0M30 60q20 14 40 0',SNOW,2.5):'')+(v>=4?starAt(50,30,10):'')},
 ears(v,a,b){if(!v)return none('M22 58v-6a28 30 0 0 1 56 0v6h-8v-6a20 22 0 0 0-40 0v6z');
  if(v===1||v===4)return [30,70].map(x=>bx(x-9,44,18,34,a,v===1?8:3)+dt(x,44,v===1?11:13,b)+(v===4?fl(`M${x-4} 44q14-16 18 4-6 10-12 2z`,SNOW):'')).join('')+ln('M30 78q20 22 40 0',v===4?INK:STEEL[1],2);
  return ln('M22 56v-6a28 32 0 0 1 56 0v6',INK,8)+[10,66].map(x=>bx(x,46,24,42,a,11)+bx(x+(x<50?16:0),52,8,30,b,3)).join('')+(v>=3?dt(20,66,6,INK)+dt(80,66,6,INK)+ln('M22 86q10 12 26 6',INK,3)+dt(50,92,4,INK):'')+(v>=5?ln('M78 24v22',INK,3)+dt(78,22,4,'#ff7a1a')+ln('M8 38q-7 24 0 46M92 38q7 24 0 46',a,2.5):'')+(v>=6?starAt(50,20,11):'')},
 visor(v,a,b){if(!v)return none('M14 40q36-20 72 0v16H14z');
  return fl('M12 36q38-26 76 0v14H12z',a)+fl('M62 26q18 2 26 10v14H62z',b)+bx(12,46,76,8,INK,3)+bx(58,54,20,32,v>=3?'#1c74b0':INK,3,v>=3?' opacity=".7"':'')+(v>=2?bx(14,54,12,32,INK,3):'')+(v>=3?ln('M61 60l8 20',SNOW,2):'')+(v>=4?starAt(40,34,10,SNOW):'')},
 glasses(v,a,b){if(!v)return none('M14 46h30v22H14zM56 46h30v22H56z');
  if(v===1)return [14,54].map(x=>bx(x,44,32,26,'#bfe3f4',9,` stroke="${a}" stroke-width="5"`)).join('')+ln('M46 52h8M14 50L5 42M86 50l9-8',a,4);
  return ln('M8 40h60q10 0 10 10',a,6)+ln('M8 40l-4 20',a,5)+dt(68,62,20,v>=3?'#ffd45e':'#bfe3f4',` stroke="${b}" stroke-width="6"`)+(v>=3?dt(68,62,8,'none',` stroke="${INK}" stroke-width="3"`)+bx(20,44,22,28,INK,4):'')+(v>=4?starAt(30,26,12):ln('M60 52q6-6 12-4',SNOW,3))},
 cap(v,a,b){const head=fl('M32 96V76q-14-8-14-30 0-34 32-34t32 34l8 12-9 3q0 18-20 18l-3 17z','#e8b88c');
  if(!v)return head+fl('M20 40q2-28 30-28t30 26q-16-10-30-6z','#5a3420');
  return head+fl('M18 40q0-32 32-32t32 30z',a)+fl('M70 34q18 0 26 8H66z',b)+(v>=2?bx(62,42,7,30,INK,2)+bx(26,44,8,28,INK,2):'')+(v>=3?ln('M20 36q30-12 60 0',SNOW,4)+ln('M24 44q16 40 42 36',INK,3):'')+(v>=4?starAt(46,23,11,SNOW):'')},
 pellets(v,a,b){const tin=(x,y,c)=>bx(x,y,36,20,c,4)+fl(`M${x} ${y+3}q18-9 36 0q-18 9-36 0z`,STEEL[0])+bx(x+5,y+8,26,7,SNOW,2);
  if(!v)return tin(32,76,'#8b8f86')+ln('M36 90l6-7 5 6','#55584f',2.5);
  return (v>=5?bx(6,72,88,24,WOOD[0],3)+bx(6,72,88,6,WOOD[1]):'')+tin(v>1?12:32,74,a)+(v>=2?tin(52,74,b):'')+(v>=3?tin(32,54,a):'')+(v>=4?bx(6,30,40,18,INK,3)+[13,21,29,37].map(x=>dt(x,39,3,STEEL[0])).join(''):'')+(v>=5?tin(52,34,b):'')+(v>=6?starAt(50,18,13):'')},
 cylinder(v,a,b){const cyl=y=>bx(10,y,66,24,a,11)+bx(58,y,18,24,b,8)+bx(76,y+6,10,12,STEEL[1],2)+dt(89,y+12,6,SNOW,` stroke="${INK}" stroke-width="2.5"`);
  return !v?cyl(70)+ln('M20 76l10 10M34 74l6 8','#e8e8e2',2.5)+bx(30,70,14,24,'#d9c9a0'):cyl(70)+(v>=2?bx(78,58,14,14,INK,2)+dt(85,54,5,GOLD[0]):'')+(v>=3?cyl(40):'')+(v>=4?starAt(40,26,12):'')+ln('M20 76h30',SNOW,3)},
 cleaning(v,a,b){if(!v)return fl('M18 74q14-16 30-4t34 6q-8 20-30 18t-34-20z','#b9a98c')+ln('M36 76q10 8 26 6','#8a7a5c',2.5);
  return ln('M8 44L92 36',STEEL[1],4)+dt(92,36,6,b)+(v>=2?bx(16,60,68,36,a,4)+bx(16,60,68,10,b,3)+bx(42,54,16,8,INK,3):bx(26,78,48,18,a,3))+(v>=2?[30,44,58].map(x=>bx(x,76,6,14,SNOW,2)).join(''):'')+(v>=3?bx(54,10,38,26,INK,3)+bx(58,14,30,13,'#b7d84a',1)+ln('M62 22h20',INK,2.5):'')+(v>=4?starAt(24,20,13):'')},
 finder(v,a,b){const legs=ln('M50 62L32 96M50 62l18 34M50 62v34',INK,4);
  if(!v)return none('M30 44h40v18H30z')+none('M48 66l-14 28h32l-14-28z');
  if(v===1)return legs+fl('M18 34l56 8v18l-56 4z',a)+bx(72,40,16,22,b,3)+dt(20,49,9,'#bfe3f4');
  if(v===2)return legs+bx(22,32,56,32,a,6)+dt(40,48,10,INK)+dt(40,48,4,'#ff7a1a')+ln('M50 48h38','#ff7a1a',2.5,' stroke-dasharray="4 4"');
  return legs+(v>=4?bx(2,20,30,40,b,3)+ln('M7 48l6-12 6 8 7-16','#b7d84a',2.5):'')+bx(v>=4?36:14,14,v>=4?58:72,50,a,4)+bx(v>=4?40:19,19,v>=4?50:62,38,INK,2)+ln(v>=4?'M44 44q10-24 20-8t22-10':'M24 44q12-24 26-8t26-10','#b7d84a',3)+(v>=4?starAt(65,6,9):'')},
 mat(v,a,b){if(!v)return [0,1,2].map(i=>bx(4,70+i*9,92,8,i%2?'#c9a77a':'#d7b98e')).join('')+ln('M30 70v8M64 79v8M42 88v8','#a0815a',2);
  return fl('M14 62h72l12 30H2z',a)+fl('M2 92h96v5H2z',b)+(v>=2?[30,50,70].map(x=>ln(`M${x} 66l${(x-50)*.3} 24`,SNOW,3)).join(''):'')+(v>=3?[30,70].map(x=>fl(`M${x-12} 70a12 7 0 1 0 24 0a12 7 0 1 0-24 0`,INK)).join(''):'')+(v>=4?starAt(50,80,12):'')},
 stand(v,a,b){if(!v)return none('M46 40h8v40l14 16H32l14-16z');
  const top=fl('M32 14h10v14h16V14h10v24H32z',a);
  if(v===1)return top+ln('M50 38v26M50 64L30 96M50 64l20 32M50 64v32',b,5);
  return top+bx(45,36,10,48,b,3)+bx(39,54,22,9,a,3)+dt(64,58,6,INK)+fl('M22 96l10-12h36l10 12z',a)+(v>=3?dt(50,76,13,INK)+dt(50,76,5,STEEL[0]):'')+(v>=4?dt(30,91,3,'#b7d84a')+dt(70,91,3,'#b7d84a')+ln('M26 26q-12 8 0 18M74 26q12 8 0 18','#b7d84a',3):'')+(v>=5?starAt(80,14,12):'')},
 seat(v,a,b){if(!v)return bx(24,62,52,34,WOOD[0],2)+ln('M24 72h52M24 86h52M36 62v34M64 62v34',WOOD[1],3);
  if(v===1)return bx(24,56,52,10,a,3)+ln('M28 66l42 30M72 66l-42 30',INK,5);
  if(v===2)return bx(22,18,12,52,a,4)+bx(22,60,56,12,b,4)+ln('M28 72v24M72 72v24',INK,5);
  return fl('M10 22l14-4 16 44h38q14 0 12 14H30z',a)+bx(26,70,62,14,b,6)+ln('M34 84v12M80 84v12',INK,6)+bx(46,54,34,6,INK,3)+(v>=4?[48,60,72].map(x=>ln(`M${x} 44q-6-7 0-14t0-14`,'#ff7a1a',3)).join(''):'')+(v>=5?starAt(22,42,11):'')},
 care(v,a,b){if(!v)return bx(8,54,84,26,'#8a6a55',8)+bx(4,48,16,40,'#6f5240',7)+bx(80,48,16,40,'#6f5240',7)+bx(22,62,56,14,'#9c7c66',5)+ln('M14 90v6M86 90v6',INK,5);
  if(v===1)return bx(10,82,72,12,a,5)+dt(82,84,12,b)+dt(82,84,5,a);
  const table=bx(10,62,74,12,a,5)+bx(10,62,14,12,b,4)+ln('M18 74l-4 22M76 74l4 22M18 86h60',INK,4);
  const person=(x,c)=>dt(x,22,9,'#c68a5b')+fl(`M${x-13} 62V44q0-10 13-10t13 10v18z`,c);
  return (v>=5?person(34,SNOW)+person(66,b):'')+table+(v>=3?bx(86,52,10,24,'#bfe3f4',3)+bx(88,46,6,7,INK,1)+bx(30,50,28,12,SNOW,5):'')+(v===4?bx(52,8,42,36,SNOW,3,` stroke="${INK}" stroke-width="3"`)+ln('M58 34l8-10 8 6 14-16',a,3.5):'')+(v>=6?starAt(12,30,12):'')},
 sleep(v,a,b){if(!v)return bx(14,30,72,48,INK,6)+bx(20,36,60,36,'#4a78b8',3)+fl('M24 68l18-20 10 10 8-6 16 16z','#2c4670')+ln('M50 78v10M32 92h36',INK,5);
  if(v===1)return bx(18,14,64,66,'#1b2438',3)+[20,30,40,50,60,70].map(y=>bx(22,y,56,7,a,1)).join('')+dt(70,18,4,GOLD[0])+bx(12,82,76,6,b,2);
  return bx(4,40,12,52,b,4)+bx(8,62,88,18,SNOW,6)+bx(36,58,60,24,a,8)+bx(16,52,22,14,STEEL[0],6)+ln('M10 80v14M92 80v14',INK,6)+(v>=3?bx(52,6,44,32,INK,4)+ln('M57 28l7-12 7 8 8-14 10 12','#b7d84a',3):'')+(v>=4?starAt(30,22,13):'')},
 meals(v,a,b){if(!v)return bx(24,6,52,90,'#b33a3a',5)+bx(30,14,30,56,'#1b2438',2)+[24,40,56].map(y=>[36,46,54].map(x=>bx(x-3,y,7,11,GOLD[0],1)).join('')).join('')+bx(64,20,8,26,STEEL[0],1)+bx(32,78,30,9,INK,1);
  if(v===1)return bx(22,56,56,40,a,6)+bx(22,56,56,14,b,6)+ln('M38 56v-10h24v10',INK,5)+bx(44,64,12,9,STEEL[0],2);
  if(v===2)return [[10,66],[52,66],[31,38]].map(([x,y])=>bx(x,y,38,28,a,4)+bx(x+3,y+3,32,13,SNOW,2)+dt(x+12,y+10,5,'#2f9a66')+dt(x+26,y+10,5,'#e8731c')).join('');
  return bx(6,68,88,8,WOOD[0],2)+ln('M14 76v20M86 76v20',WOOD[1],6)+fl('M16 68a22 10 0 0 1 44 0z',SNOW,` stroke="${a}" stroke-width="4"`)+dt(30,58,7,'#2f9a66')+dt(44,57,7,'#cf1f2b')+bx(68,44,12,24,'#ffd45e',3)+bx(62,8,32,30,SNOW,2,` stroke="${a}" stroke-width="3"`)+ln('M68 18h20M68 26h14',INK,2.5)+(v>=4?fl('M24 14h24l-4 12v12H28V26z',SNOW,` stroke="${INK}" stroke-width="2.5"`)+starAt(36,31,8):'')},
 gym(v,a,b){const bell=(x,y,c)=>bx(x,y,8,22,c,2)+bx(x+32,y,8,22,c,2)+bx(x+8,y+8,24,6,STEEL[1]);
  if(!v)return fl('M10 96V76h20V60h20V44h20V28h20v68z','#c9a77a')+ln('M10 76h20M30 60h20M50 44h20M70 28h20','#8a6a45',4);
  if(v===1)return bell(12,72,a)+bell(48,72,b);
  if(v===2)return bx(4,88,92,8,b,3)+dt(26,70,18,a)+dt(66,74,14,INK)+ln('M58 62q8-14 16 0',INK,6);
  return ln('M16 96V20M84 96V20M16 22h68',INK,6)+bx(6,44,88,6,STEEL[1])+[6,16,76,86].map((x,i)=>bx(x,i%3?32:36,8,i%3?30:22,a,2)).join('')+bx(24,80,52,8,b,3)+ln('M30 88v8M70 88v8',INK,5)+(v>=4?starAt(50,10,12):'')},
 board(v,a,b){if(!v)return [0,1,2,3,4,5].map(i=>bx(8+(i%3)*28,72+(i>2)*12,27,11,(i+(i>2))%2?'#d9dde2':'#aeb6bf')).join('');
  if(v===1)return bx(8,66,84,10,a,4)+dt(50,84,11,b);
  if(v===2)return fl('M18 74q32 36 64 0z',b)+bx(10,64,80,11,a,5);
  return bx(8,80,84,16,a,4)+bx(14,76,34,8,b,2)+bx(52,76,34,8,b,2)+ln('M82 80q14-20 0-40',INK,3)+bx(50,14,44,30,INK,3)+dt(72,29,9,'none',` stroke="#b7d84a" stroke-width="2"`)+ln('M66 26q4 10 12 2','#ffd45e',2.5)+(v>=4?starAt(26,42,14):'')},
 book(v,a,b){if(!v)return none('M22 30q-6-16 14-18 12-10 26 0 20-2 18 16 12 14-6 22-12 10-28 2-22 6-24-22z')+dt(30,70,6,'#14213d33')+dt(24,86,4,'#14213d33');
  if(v===1)return bx(24,34,52,62,a,4)+bx(24,34,10,62,b,3)+bx(42,46,26,14,SNOW,2)+ln('M80 40L70 92',GOLD[0],6);
  if(v===2)return bx(28,20,44,76,INK,8)+bx(33,27,34,60,SNOW,3)+ln('M38 72l8-14 7 7 10-22',a,4)+dt(50,92,2.5,SNOW);
  return bx(12,28,76,52,a,4)+bx(18,34,64,40,SNOW,2)+[0,1,2,3].map(i=>bx(26+i*14,66-i*8,8,6+i*8,i%2?a:b)).join('')+fl('M4 80h92l-6 14H10z',STEEL[1])+(v>=4?starAt(50,13,13):'')},
 breather(v,a,b){if(!v)return none('M50 30q-30 0-28 40 4 24 22 16V44h12v42q18 8 22-16 2-40-28-40z');
  if(v===1)return bx(30,18,40,76,INK,8)+bx(35,25,30,60,SNOW,3)+ln('M38 58q6-18 12 0t12 0',a,4);
  if(v===2)return bx(36,28,30,54,a,8)+bx(36,44,30,8,b)+bx(16,34,22,14,INK,5)+dt(51,68,8,SNOW)+ln('M51 68v-6',INK,2)+ln('M72 30q14-6 20 0M72 44q14 0 20 4',STEEL[1],3);
  return bx(14,8,72,56,SNOW,3,` stroke="${a}" stroke-width="5"`)+ln('M22 42q8-26 16-10t14 6q8-20 24-14',a,4)+ln('M30 64L18 96M70 64l12 32M50 64v30',INK,4)+(v>=4?starAt(70,20,11):'')},
 monitor(v,a,b){if(!v)return fl('M4 66q30-6 56-4l36 4v18l-36 2q-28 4-56-4z','#e8b88c')+bx(46,48,11,26,'#dfae8a',5)+bx(60,46,11,28,'#dfae8a',5);
  if(v===1)return ln('M4 62q46 34 92 0',INK,10)+bx(30,62,40,24,a,8)+fl('M50 82l-9-9q-2-8 6-7l3 3 3-3q8-1 6 7z',SNOW);
  if(v===2)return bx(36,4,28,92,INK,8)+bx(22,28,56,44,a,12)+bx(28,34,44,32,INK,5)+ln('M32 52h10l5-12 7 20 5-8h9','#ff7a1a',3);
  return bx(8,14,84,58,a,5)+bx(14,20,72,46,INK,2)+ln('M18 44h16l6-18 9 32 7-14h26','#b7d84a',3)+ln('M50 72v14M32 92h36',INK,6)+(v>=4?ln('M20 72q-18 12-6 22',INK,3)+dt(16,94,5,'#cf1f2b')+starAt(78,86,10):'')},
 journal(v,a,b){if(!v)return bx(26,30,48,62,SNOW,2,` stroke="${STEEL[1]}" stroke-width="3"`)+ln('M34 44h32M34 56h32M34 68h32','#c3cbd2',2);
  if(v===1)return bx(22,26,56,68,a,5)+bx(30,26,6,68,b)+bx(44,40,26,18,SNOW,3)+ln('M66 26v30l5-6 5 6V26',GOLD[0],3);
  if(v===2)return bx(14,8,72,84,SNOW,3,` stroke="${INK}" stroke-width="4"`)+dt(50,50,28,a)+dt(50,50,18,SNOW)+dt(50,50,9,b);
  return bx(4,10,92,70,SNOW,4,` stroke="${a}" stroke-width="6"`)+[[14,20,'#ffd45e'],[40,20,'#bfe3f4'],[66,20,'#f6b3a8'],[14,48,'#bfe3f4'],[40,48,'#c8e6a0']].map(([x,y,c])=>bx(x,y,20,20,c,1)).join('')+ln('M24 40L50 48M50 40l26 14',INK,2)+ln('M20 80v16M80 80v16',INK,4)+(v>=4?starAt(76,60,13):'')},
 skis(v,a,b){const ski=(x,c,top)=>fl(`M${x} 94V${top+12}q0-10 4-12 4 2 4 12v${82-top}z`,c)+bx(x-1,56,10,9,INK,2);
  if(!v)return ski(34,'#a98a5c',22)+ski(52,'#8d7046',30)+ln('M36 40l4 8M54 66l5 6','#5c4527',2.5);
  return (v>=3?ski(14,b,8)+ski(28,b,8):'')+ski(v>=3?58:36,a,6)+ski(v>=3?72:52,a,6)+(v>=2?[v>=3?58:36,v>=3?72:52].map(x=>bx(x+2,20,4,26,SNOW,1)).join(''):'')+(v>=4?starAt(48,12,12):'')},
 poles(v,a,b){const pole=(x1,x2)=>ln(`M${x1} 10L${x2} 94`,v?a:WOOD[0],v?5:6)+(v?ln(`M${x1} 10l${(x2-x1)*.16} 14`,INK,9)+(v>=2?ln(`M${x2-9} 86h16`,b,5):dt(x2,87,5,b))+(v>=3?ln(`M${x1-7} 14q-6 14 8 16`,SNOW,3):''):'');
  return pole(28,42)+pole(72,58)+(v>=4?starAt(50,30,13):'')},
 wax(v,a,b){if(!v)return bx(40,64,20,32,'#efe6c8',4)+fl('M50 40q10 14 0 22-10-8 0-22z','#ffb81c')+ln('M50 62v3',INK,2);
  const block=(x,y,c)=>bx(x,y,22,14,c,3);
  if(v===1)return bx(18,68,64,28,WOOD[0],3)+block(26,56,a)+block(52,56,b);
  if(v===2)return bx(12,72,76,24,a,4)+block(18,58,SNOW)+block(44,58,'#cf1f2b')+fl('M56 34h32v14H52z',STEEL[1])+ln('M60 34q8-14 22 0',INK,5);
  return bx(4,60,92,10,a,2)+ln('M12 70v26M88 70v26',INK,5)+fl('M4 46q40-10 92 4v6H4z',b)+bx(26,52,12,10,INK,1)+bx(64,52,12,10,INK,1)+block(20,76,SNOW)+block(48,76,'#ffd45e')+(v>=4?starAt(50,22,14):'')},
 suit(v,a,b){const hang=ln('M50 10q0-9 7-7M50 10L24 24h52z',INK,3);
  if(!v)return hang+fl('M32 30h36l4 62H56l-6-34-6 34H28z','#8b929c')+ln('M36 36h28',SNOW,2)+bx(28,86,16,8,'#6f7682',2)+bx(56,86,16,8,'#6f7682',2);
  return hang+fl('M36 22h28l16 10-6 40-9-2 2-24-3 16 6 34H56l-6-28-6 28H30l6-34-3-16 2 24-9 2-6-40z',a)+fl('M52 22h12l16 10-6 40-9-2 2-24-3 16 6 34H56z',b)+ln('M50 26v36',INK,2)+(v>=2?ln('M30 34l12 22-8 36M70 34L58 56l8 36',SNOW,4):'')+(v>=3?fl('M40 24q10-20 20 0l-10 8z',b)+ln('M34 62h32',INK,4):'')+(v>=4?starAt(50,44,11,SNOW):'')},
 teamkit(v,a,b){if(!v)return shirt(4,42,46,'#e8a21c','#c17f10')+shirt(52,50,42,'#2f7550','#225a3d');
  if(v===1)return shirt(4,42,46,a,b)+shirt(52,42,46,a,b);
  if(v===2)return [4,52].map(x=>shirt(x,30,46,a,b)+ln(`M${x+23} 38v38`,SNOW,3)+bx(x+11,82,24,14,INK,3)).join('');
  return ln('M6 20h88',WOOD[1],6)+[4,36,68].map(x=>shirt(x,26,28,a,b)).join('')+bx(6,70,88,9,WOOD[0],2)+ln('M14 79v17M86 79v17',WOOD[1],6)+fl('M34 2l34 7-34 8z',b)+(v>=4?starAt(50,86,12):'')},
 travel(v,a,b){const wheels=xs=>xs.map(x=>dt(x,88,9,INK)+dt(x,88,3.5,STEEL[0])).join('');
  if(!v)return bx(6,42,88,44,'#e0a83a',8)+[14,32,50,68].map(x=>bx(x,50,14,16,'#bfe3f4',2)).join('')+bx(84,50,8,30,'#bfe3f4',2)+wheels([26,74]);
  if(v<3)return fl('M6 86V44q0-6 6-6h54l20 22q10 3 10 12v14z',a)+fl('M60 44h6l14 18H60z','#bfe3f4')+bx(14,46,18,16,'#bfe3f4',2)+bx(38,46,16,16,'#bfe3f4',2)+bx(6,72,90,6,b)+(v===2?bx(14,24,46,14,INK,6)+ln('M22 38v-4M52 38v-4',INK,3):'')+wheels([26,76]);
  return bx(2,30,96,56,a,10)+bx(10,38,66,18,INK,4)+[18,34,50,66].map(x=>ln(`M${x} 38v18`,a,3)).join('')+bx(82,40,12,32,'#bfe3f4',3)+bx(2,66,96,7,SNOW)+wheels([20,40,80])+bx(62,6,34,18,INK,3)+[70,79,88].map(x=>starAt(x,15,4.5)).join('')+(v>=4?starAt(30,16,13):'')},
 media(v,a,b){if(!v)return none('M22 14h56v72H22z');
  if(v===1)return bx(18,20,64,64,'#2b3852',6)+[[26,28,a],[54,30,SNOW],[30,56,'#ffd45e'],[56,58,b]].map(([x,y,c])=>bx(x,y,20,18,c,4)+dt(x+10,y+9,5,INK)).join('');
  if(v===2)return bx(8,16,84,62,INK,5)+bx(13,21,74,52,SNOW,2)+bx(13,21,74,12,a)+dt(30,50,11,'#c68a5b')+ln('M48 44h30M48 54h22M48 64h28',b,4)+ln('M50 78v12M34 92h32',INK,5);
  return bx(14,4,72,92,a,3)+bx(20,10,60,58,SNOW,2)+dt(50,34,13,'#c68a5b')+fl('M28 68q2-24 22-24t22 24z',b)+bx(24,74,52,6,SNOW,2)+bx(32,84,36,5,SNOW,2)+(v>=4?ln('M14 4h72v92H14z',GOLD[0],6)+starAt(74,16,12):'')},
 home(v,a,b){const card=(x,y,r)=>bx(x-r*1.3,y-r*1.3,r*2.6,r*2.6,SNOW,2)+dt(x,y,r,INK)+dt(x,y,r*.55,'none',` stroke="${SNOW}" stroke-width="1.5"`)+dt(x,y,r*.14,'#ffd45e');
  if(!v)return none('M26 14h48v52H26zM50 66v28M32 96h36');
  if(v===1)return ln('M50 64v30M30 96h40M50 64L34 96M50 64l16 32',WOOD[1],4)+bx(20,8,60,60,a,3)+card(50,38,20);
  if(v===2)return ln('M6 96L34 70M94 96L66 70',b,5)+bx(24,14,52,56,a,4)+card(50,42,17)+fl('M30 2h40l-6 10H36z',INK)+fl('M36 12h28l8 12H28z','#ffd45e66');
  return bx(10,6,80,66,v>=4?a:INK,6)+bx(16,12,68,42,b,2)+card(50,33,14)+bx(24,58,52,10,INK,2)+ln('M30 63h16','#b7d84a',3)+ln('M28 72v24M72 72v24',INK,6)+(v>=4?starAt(20,20,11,SNOW)+starAt(80,20,11,SNOW):'')},
};

/* The rifle is one drawing: rifle, trigger, stock, buttplate, sights, barrel and sling each change their own part */
const RIFLEVIEW={rifle:[112,30,150,74],trigger:[142,56,62,52],stock:[18,36,118,72],butt:[0,30,66,86],sights:[132,8,250,52],barrel:[236,40,166,42],sling:[30,54,230,66]};
function rifleArt(g,finish){
 const lv=id=>g[id]|0,col=id=>paint(id,lv(id)),r=lv('rifle'),st=lv('stock'),bu=lv('butt'),si=lv('sights'),ba=lv('barrel'),tr=lv('trigger'),sl=lv('sling');
 const [ra,rb]=finish||(r?col('rifle'):WOOD),[sa,sb]=finish||(st?col('stock'):WOOD),bc=bu?col('butt'):[INK,INK],sc=si?col('sights'):[INK,INK],bl=ba?col('barrel'):['#5d6470','#3a3f4d'],tc=tr?col('trigger'):[INK,INK];
 // stock: plain wood, then a cheekpiece, adjusters, a skeleton cut and a palm shelf
 let o=fl('M28 56L96 50l40 4 10 20-22 4-14-8-78 24q-6 0-6-6z',sa)+fl('M30 82l78-20 16 10-16-2-78 24z',sb)
  +(st>=1?bx(58,42,54,11,sb,5)+ln('M70 52v4M100 52v4',INK,3):'')+(st>=2?dt(72,48,3,SNOW)+dt(98,48,3,SNOW)+bx(36,60,6,28,INK,2):'')+(st>=3?fl('M48 68l40-9-6 10-34 10z',SNOW):'')+(st>=4?bx(108,86,34,9,sa,3)+ln('M122 74v12',INK,4):'')+(st>=5?starAt(96,68,8,SNOW):'');
 // buttplate
 o+=bx(20,50,9,44,bc[0],3)+(bu>=1?bx(12,58,9,28,bc[1],2)+ln('M14 66h14M14 78h14',STEEL[0],2.5):'')+(bu>=2?ln('M20 92q-2 16 14 14',bc[0],7):'')+(bu>=3?ln('M20 52q-4-16 14-14',bc[0],7)+dt(16,72,4,SNOW):'')+(bu>=4?starAt(10,44,8):'');
 // trigger and grip
 o+=fl('M134 74h24l-4 28q-12 6-22 0z',sb)+ln(tr>=3?'M160 76v18q0 6 10 6h16q10 0 10-10V76':'M160 76v14q0 6 10 6h12q10 0 10-10V76',tc[0],tr>=4?3:5)
  +ln(tr>=2?'M174 76q-8 12 2 17':'M175 76v16',tr?tc[0]:INK,tr>=1?4:7)+(tr>=2?dt(179,81,3,SNOW):'')+(tr>=3?ln('M188 78q10 8 4 18','#cf1f2b',2.5)+dt(189,78,3.5,'#b7d84a'):'')+(tr>=4?dt(167,88,2,SNOW)+ln('M164 100h24',tc[1],3):'')+(tr>=5?starAt(200,100,7):'');
 // barrel
 const end=336+Math.min(ba,3)*6;
 o+=bx(234,58,end-234,9,bl[0],2)+bx(234,64,end-234,3,bl[1])+(ba>=1?ln(`M240 60.5H${end-6}`,SNOW,1.6):'')+(ba>=2?[262,270,278].map(x=>bx(x,56,4,13,bl[1],1)).join(''):'')+(ba>=3?bx(end-4,52,24,21,bl[0],5)+ln(`M${end+2} 53v19M${end+10} 53v19`,INK,2):'')+(ba>=4?starAt(end+8,80,7):'');
 // receiver and air cylinder
 o+=bx(130,52,108,24,ra,6)+bx(130,66,108,10,rb,4)+fl('M238 70h70v9h-64z',r?rb:WOOD[1])+bx(146,44,70,9,r?rb:'#5d6470',2)
  +(r>=2?[154,164,174,184,194].map(x=>bx(x,41,5,4,INK)).join(''):'')+(r>=3?bx(254,80,60,9,STEEL[0],4):'')+(r>=4?[142,152,162].map(x=>ln(`M${x} 57l-4 7`,SNOW,2.5)).join(''):'')+(r>=5?bx(188,55,42,8,SNOW,3)+ln('M193 59h30',ra,2):'')+(r>=6?ln('M134 72l12-8 12 8 12-8 12 8 12-8 12 8 12-8 12 8','#ffffff66',2):'')+(r>=7?ln('M130 52h108M130 76h108',GOLD[0],2.5):'')+(r>=8?starAt(246,44,9):'');
 // sights: ring and post, then diopter, level, iris and filters, tunnel, riser
 const lift=si>=5?8:0;
 o+=bx(150,36-lift,10,10+lift,INK,1)+bx(322,46-lift,7,13+lift,INK,1)
  +(si?bx(148,36-lift,16,9,sc[1],2)+dt(152,30-lift,10+Math.min(si,3),sc[0])+dt(150,30-lift,3.5,INK):bx(150,30,10,7,INK,1))+dt(326,38-lift,si>=4?12:9,'none',` stroke="${sc[0]}" stroke-width="${si>=2?5:3}"`)
  +(si>=2?bx(316,20-lift,22,6,'#b7d84a',3)+dt(327,23-lift,2,SNOW):'')+(si>=3?bx(160,28-lift,8,9,'#ff7a1a',2)+bx(168,29-lift,6,7,'#ffd45e',2):'')+(si>=4?bx(314,28-lift,26,20,sc[0],4)+dt(327,38-lift,6,'#bfe3f4'):'')+(si>=5?ln(`M162 ${40-lift}H314`,sc[1],3,' stroke-dasharray="10 5"'):'')+(si>=6?starAt(350,18,8):'');
 // light along the metal, grain in the wood
 const tube=(x,y,w,h,r=3)=>bx(x,y,w,h,'url(#tube)',r);
 o+=tube(234,58,end-234,9,2)+tube(130,52,108,24,6)+tube(238,70,70,9,2)+tube(146,44,70,9,2)+(r>=3?tube(254,80,60,9,4):'')
  +ln('M34 62q26-10 62-9M34 70q34-14 58-12M44 82q24-8 46-20','#00000040',1.4)+ln('M32 57L94 51l38 4','#ffffff59',1.6)+ln('M134 55h98M240 60h'+(end-246),'#ffffff66',1.3)
  +[142,226].map(x=>dt(x,70,2.4,'#c3cbd2',` stroke="${INK}" stroke-width="1"`)).join('');
 // sling
 if(sl){const c=sl===2?['#8a5a30','#6b3b22']:col('sling');o+=ln('M60 90Q150 130 244 80',c[0],sl>=2?8:5)+(sl>=2?bx(146,104,16,14,STEEL[0],2):'')+(sl>=3?bx(78,94,30,13,c[1],4)+ln('M84 100h18',SNOW,2):'')+(sl>=4?starAt(196,112,7):'')}
 return o}
const RIFLEPARTS=['rifle','trigger','stock','sights','barrel','butt','sling'];

/* A shop picture of one slot at one level, everything else as you own it */
function gearPic(id,lv,gear){
 if(RIFLEPARTS.includes(id)){const v=RIFLEVIEW[id];return `<svg class="pic wide" viewBox="${v.join(' ')}" aria-hidden="true"><g filter="url(#rig)">${rifleArt({...gear,[id]:lv})}</g></svg>`}
 const [a,b]=paint(id,lv);return `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true"><g filter="url(#icon)">${ART[id](lv,a,b)}</g></svg>`}

/* The lobby: your range bay and your room. Every slot has a place, and clicking it opens the shop there */
const BAY=[['home',8,4,.72],['jacket',236,140,.7],['trousers',306,140,.7],['under',376,140,.7],['boots',446,140,.7],['glove',520,142,.66],
 ['visor',236,228,.68],['ears',306,228,.68],['glasses',376,228,.68],['cap',446,228,.68],['finder',518,226,.7],
 ['pellets',232,301,.68],['cylinder',299,301,.68],['cleaning',364,301,.68],['stand',436,310,.82],['seat',512,316,.76]];
const DEN=[['media',14,8,.95],['travel',128,14,1],['journal',268,10,.95],['breather',378,10,.95],['monitor',488,10,.95],
 ['teamkit',14,140,1.05],['suit',134,138,1.08],['wax',254,142,1.02],['skis',366,126,1.2],['poles',482,134,1.14],
 ['sleep',6,274,.95],['care',104,274,.95],['meals',202,274,.95],['gym',300,274,.95],['board',398,274,.95],['book',496,274,.95]];
const spotName=(q,lv)=>`${q.name}: ${levelName(q,lv)}`;
function spot(id,inner,hit,gear,just){const q=slotOf(id);
 return `<g class="spot${just===id?' just':''}" data-s="${id}" tabindex="0" role="button" aria-label="${spotName(q,gear[id]|0)}. Open in the shop"><title>${spotName(q,gear[id]|0)}</title><rect x="${hit[0]}" y="${hit[1]}" width="${hit[2]}" height="${hit[3]}" rx="6" fill="transparent" class="hit"/>${inner}</g>`}
const placed=(list,gear,just)=>list.map(([id,x,y,s])=>{const lv=gear[id]|0,[a,b]=paint(id,lv);return spot(id,`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="50" cy="97" rx="40" ry="5" fill="url(#ground)"/><g filter="url(#icon)">${ART[id](lv,a,b)}</g></g>`,[x,y,100*s,100*s],gear,just)}).join('');
const shelfLine=(x,y,w)=>bx(x,y,w,6,WOOD[0],2)+bx(x,y+6,w,3,'#14213d22');
const viewCache={};
function viewURL(id){if(!viewCache[id]){const cv=document.createElement('canvas');cv.width=360;cv.height=300;const c=cv.getContext('2d');c.scale(2,2);vista(c,id,0,0,180,150,'noon');viewCache[id]=cv.toDataURL('image/jpeg',.86)}return viewCache[id]}
const picture=(x,y,w,h)=>`<image href="${viewURL(homeLand())}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
const boards=(y,a,b)=>bx(0,y,600,400-y,a)+Array.from({length:17},(_,i)=>{const x=i*40-20;return ln(`M${x} ${y}L${300+(x-300)*1.22} 400`,b,1.6)}).join('')+[y+9,y+22].map((q,i)=>ln(`M0 ${q}H600`,b,.8)).join('')+bx(0,y-6,600,7,b)+bx(0,y+1,600,5,'#14213d26');
const lamp=(x,y)=>fl(`M${x-7} ${y}L${x-70} 366H${x+70}L${x+7} ${y}z`,'#fff6cf',' opacity=".2"')+ln(`M${x} 0V${y-9}`,INK,2)+fl(`M${x-14} ${y}q0-13 14-13t14 13z`,INK)+`<ellipse cx="${x}" cy="${y+1}" rx="9" ry="3" fill="#ffe9ad"/>`;
// milestone gear hangs on a board beside the rifle rack: a row for each discipline, a column for each milestone
function rosettes(){const got=earned();if(!got.length)return'';const ids=Object.keys(CLASSES);
 return `<g role="img" aria-label="Milestone gear: ${got.map(g=>g.name).join(', ')}">${bx(88,10,112,78,'#fbfaf4',5)}${ids.map((id,r)=>MILES.map((m,c)=>{const g=got.find(q=>q.id===id&&q.i===c),x=100+c*22,y=20+r*14.5;
  return g?`<g><title>${g.name}: ${giftText(g.fx)}</title>${fl(`M${x-4} ${y}l-2 9 3-2 3 3 3-3 3 2-2-9z`,GCOLOR[id])}<circle cx="${x}" cy="${y}" r="5.6" fill="${GCOLOR[id]}" stroke="#14213d" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="2.2" fill="#fbfaf4"/></g>`:`<circle cx="${x}" cy="${y}" r="1.8" fill="#c9cfd6"/>`}).join('')).join('')}</g>`}
function bayScene(look,gear,just){
 const mat=(()=>{const [a,b]=paint('mat',gear.mat|0);return spot('mat',`<g transform="translate(4 326) scale(2.1 .66)">${ART.mat(gear.mat|0,a,b)}</g>`,[4,366,210,30],gear,just)})();
 const zoom={butt:[212,56,34,74],stock:[246,58,90,48],rifle:[340,62,100,30],trigger:[344,92,56,34],barrel:[440,60,150,34],sights:[330,16,260,44],sling:[250,106,90,22]};
 const rifle=`<g transform="translate(212 14) scale(.98)">${rifleArt(gear,kitColor(look,'rifle'))}</g>`+RIFLEPARTS.map(id=>spot(id,'',zoom[id],gear,just)).join('');
 return `<svg class="scene" viewBox="0 0 600 400" aria-label="Your range bay">${bx(0,0,600,400,WALLS[look.wall][0])}${bx(0,0,600,366,'url(#wall)')}${boards(372,...FLOORS[look.floor])}
 ${bx(14,94,188,168,'#fbfaf4',4)}${picture(20,100,176,156)}${ln('M108 100v156M20 178h176','#fbfaf4',4)}${bx(14,260,188,8,WOOD[0],2)}${fl('M20 268h176l40 98H-20z','#fff6cf',' opacity=".22"')}
 ${bx(216,10,376,126,'#c9d8de',6)}${bx(216,10,376,126,'url(#sheen)',6)}${ln('M250 118v14M540 112v20',WOOD[1],7)}<g filter="url(#thin)">${rifle}</g>
 ${rosettes()}${shelfLine(230,212,364)}${shelfLine(230,298,364)}${placed(BAY,gear,just)}${bx(232,366,200,8,WOOD[0],2)}${ln('M242 374v22M422 374v22',WOOD[1],7)}
 ${mat}${figure(look,gear).replace('<svg ','<svg x="0" y="80" width="228" height="312" style="pointer-events:none" ')}</svg>`}
function denScene(gear,just,look=C.look){
 return `<svg class="scene" viewBox="0 0 600 400" aria-label="Your room">${bx(0,0,600,400,WALLS[look.wall][1])}${bx(0,0,600,366,'url(#wall)')}${boards(372,...FLOORS[look.floor])}
 ${bx(120,6,116,116,'#fbfaf4',5)}${picture(126,12,104,104)}${ln('M178 12v104M126 64h104','#fbfaf4',3.5)}${lamp(248,132)}${lamp(474,132)}
 ${shelfLine(262,108,332)}${shelfLine(8,250,584)}${placed(DEN,gear,just)}</svg>`}
