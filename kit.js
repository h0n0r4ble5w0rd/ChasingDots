// Every drawing of the kit: one model for each level of each slot, and the nine rifles. Flat tones, one hard
// shadow and a fine ink line. Kept inside one function so the short drawing names don't leak into the game.
const {ART,rifleArt,RIFLEPARTS,RIFLEVIEW}=(()=>{
// Shop and lobby drawings, part one: ammunition, clothing and protection. A drawing for every level of
// every slot, each in a 100 by 100 box standing on y=96. Flat tones, one hard shadow, a fine ink line.
const IK='#1c2334',SH='#00000030',HI='#ffffff4a';
const M={walnut:'#7d4f32',beech:'#b78758',oak:'#cba675',steel:'#a9b1b9',silver:'#d3d8dc',gun:'#4a525e',black:'#2a303a',navy:'#2c4670',blue:'#336c9e',sky:'#b9d4e4',
 red:'#a4343c',canvas:'#a9946e',dcanvas:'#877250',denim:'#4a648a',leather:'#80502f',white:'#e9e7e0',paper:'#f4f2ec',cream:'#e6dcc0',green:'#48704f',gold:'#cfa43a',brass:'#b89354',
 orange:'#cf7330',lime:'#a8c64e',screen:'#172133',skin:'#d0a07c',grey:'#8b939c',dgrey:'#666e78',weave:'url(#weave)'};
const P=(d,f,w=1.5)=>`<path d="${d}" fill="${f}" stroke="${IK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const B=(x,y,w,h,f,r=1.5,sw=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${IK}" stroke-width="${sw}"/>`;
const O=(x,y,r,f,sw=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${IK}" stroke-width="${sw}"/>`;
const E=(x,y,rx,ry,f,sw=1.5)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${IK}" stroke-width="${sw}"/>`;
const N=(d,f=SH)=>`<path d="${d}" fill="${f}"/>`;
const S=(d,c=IK,w=1.5,dash)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
const Tx=(x,y,t,size=8,f=IK,anchor='middle')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="${anchor}" fill="${f}" font-family="Archivo,Arial">${t}</text>`;
const ghost=d=>`<path d="${d}" fill="none" stroke="#1c233466" stroke-width="1.5" stroke-dasharray="4 4" stroke-linejoin="round"/>`;
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const at=(x,y,k,s)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const tag=(x,y,c=M.gold)=>`<path data-tag d="M${x} ${y-7}l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="${c}" stroke="${IK}" stroke-width="1" stroke-linejoin="round"/>`; // the mark of a trophy item
const pelletAt=(x,y)=>P(`M${x-3} ${y-3}h6l-1.2 2.4 1.8 3.6h-7.2l1.8-3.6z`,M.steel,.9);
const person=(x,y,body,head=M.skin)=>O(x,y,6,head)+P(`M${x-10} ${y+26}v-10q0-9 10-9t10 9v10z`,body);

const ART={};

/* ---------- Ammunition ---------- */
ART.pellets=[
 // a dented bulk tin with the lid off, pellets everywhere
 P('M16 62v24q22 12 46 0V62z',M.grey)+N('M46 68v24q8-2 16-6V62z')+E(39,62,23,9,M.dgrey)+range(9,i=>pelletAt(26+(i*13)%30,58+(i*7)%9))+E(74,84,18,7,M.steel)+pelletAt(66,92)+pelletAt(84,94)+S('M20 74l6 5 7-2',M.dgrey,1.5),
 // a shallow match tin, pellets seated in rows
 E(50,82,38,13,M.gun)+P('M12 70v12q38 22 76 0V70z',M.navy)+E(50,70,38,13,M.cream)+range(3,r=>range(6,i=>pelletAt(28+i*9+(r%2)*3,64+r*6)))+O(50,88,4,M.paper,1)+O(50,88,1.6,M.red,0),
 // a match tin and the batch card that came with it
 P('M8 76v10q22 14 44 0V76z',M.blue)+E(30,76,22,8,M.silver)+O(30,76,4,M.red,1)+B(46,28,44,56,M.paper)+S('M52 38h32M52 45h24')+B(52,52,30,22,M.white,0,1)+[[60,62],[66,66],[64,60],[69,63],[62,67]].map(([x,y])=>O(x,y,1.3,IK,0)).join('')+S('M54 80l5 4 9-9',M.green,3),
 // a clear tray, sorted by head size
 B(6,52,88,40,M.sky,4)+B(6,52,88,12,M.blue,4)+range(3,i=>B(10+i*28,68,24,20,M.paper,2,1)+range(2,r=>range(3,c=>pelletAt(16+i*28+c*6,74+r*8))))+Tx(22,61,'4.49',7,M.paper)+Tx(50,61,'4.50',7,M.paper)+Tx(78,61,'4.51',7,M.paper),
 // a lot proven in your own barrel: test card, barrel, tin
 B(8,14,42,48,M.paper)+O(29,38,15,M.screen,1)+O(29,38,9,'none',0)+range(5,i=>O(27+(i*3)%6,36+(i*5)%5,2,M.orange,.8))+Tx(29,59,'10.7',8)+B(4,72,70,9,M.gun,2)+B(70,70,8,13,M.steel,1)+E(78,88,16,7,M.navy)+pelletAt(22,90)+pelletAt(34,92)+S('M50 38q22 4 20 30',IK,1,'3 3'),
 // a sealed championship crate
 P('M8 52h84v42H8z',M.oak)+N('M8 80h84v14H8z')+S('M8 66h84M8 80h84',M.walnut)+range(3,i=>E(25+i*25,52,11,5,M.red)+P(`M${14+i*25} 52v-8q11-6 22 0v8`,M.red)+E(25+i*25,44,11,5,M.red))+B(34,68,32,12,M.paper,1,1)+Tx(50,77,'LOT 001',7)+O(82,78,6,M.red)+S('M79 78l2 2 4-4',M.paper,1.5),
 // a private factory run in a presentation case
 P('M10 40l6-22h68l6 22z',M.black)+P('M18 36l4-14h56l4 14z',M.red)+Tx(50,31,'R.C. 4.50',7,M.gold)+B(6,40,88,52,M.black,3)+B(12,46,76,40,M.red,2,1)+range(2,r=>range(4,c=>O(22+c*19,56+r*20,8,M.gold,1.2)+O(22+c*19,56+r*20,3,M.brass,.8)))+tag(50,96)];
ART.cylinder=(()=>{const cyl=(y,f,collar=M.gun,x=8)=>B(x,y,64,18,f,8)+N(`M${x+4} ${y+12}h56v3q-2 3-6 3H${x+8}q-4 0-4-3z`)+S(`M${x+8} ${y+4}h44`,HI,2)+B(x+64,y+2,12,14,collar,2)+B(x+76,y+6,8,6,M.steel,1)+O(x+86,y+9,4,M.paper);
 return [
 cyl(72,M.grey)+B(26,72,18,18,M.cream,0,1)+S('M29 79q4-3 6 0t6-1M30 85h9',IK,1)+S('M14 76l8 9M56 74l4 10',M.dgrey,1.2),
 cyl(72,M.blue)+O(46,54,13,M.paper)+S('M46 54l7-6',M.red,2)+S('M38 58a9 9 0 0 1 2-12M46 45v3M54 54h-3',IK,1)+B(43,66,6,6,M.steel,0,1),
 cyl(74,M.black,M.brass)+B(30,42,30,32,M.gun,3)+O(45,56,9,M.paper)+S('M45 56l-4-6',M.red,1.6)+O(66,60,6,M.brass)+S('M63 60h6',IK,1.5)+B(36,34,18,8,M.brass,1)+S('M39 34v8M43 34v8M47 34v8M51 34v8',IK,.8),
 cyl(72,M.red,M.brass,6)+cyl(44,M.red,M.brass,6)+B(50,10,42,28,M.paper)+S('M56 18h30M56 24h22')+O(82,30,6,M.gold)+S('M57 31l4 3 7-7',M.green,2.5),
 cyl(70,M.silver,M.gold,8)+N('M12 70h14v18H16q-4 0-4-4z','#7a5ea060')+N('M58 70h14v18H58z','#3f7fb060')+S('M34 79h18',M.gun,1)+Tx(43,83,'Ti',8,M.gun)+P('M18 66l6-20h48l6 20z',M.black)+Tx(48,59,'TITANIUM',7,M.gold)+tag(50,34)]})();
ART.cleaning=[
 // a rag
 P('M16 86q2-18 18-22l10 8q10-16 28-10 16 10 12 28-22 8-36 2-18 6-32-6z',M.canvas)+N('M52 84q18-4 32 6-22 8-36 2z')+S('M34 68q4 12 14 14M70 66q-6 10-2 20',M.dcanvas)+E(34,82,6,4,'#5a4a3060',0),
 // rods, a brush and a patch bag in a tube
 B(10,74,80,18,M.gun,9)+N('M14 84h72v4H14z')+B(10,74,16,18,M.steel,6)+S('M20 64l64-42',M.steel,3)+S('M30 68l60-32',M.brass,3)+S('M82 24l8-6M84 20l2 8M88 16l2 8',M.walnut,2)+B(34,56,22,18,M.paper,3),
 // an open case with everything in it
 P('M10 44l6-28h68l6 28z',M.black)+P('M17 40l4-19h58l4 19z',M.dgrey)+S('M24 28h52M24 34h52',M.silver,2)+B(6,44,88,48,M.black,3)+B(11,49,78,38,M.gun,2,1)+B(15,58,13,24,M.green,3)+B(18,52,7,6,M.white,1)+B(32,58,13,24,M.orange,3)+B(35,52,7,6,M.white,1)+range(4,i=>B(50+i*9,54,6,30,M.brass,3,1))+B(14,92,14,4,M.steel,1),
 // a chronograph on its stand, beside the kit
 B(52,70,42,24,M.black,3)+S('M58 70v-6h30v6',IK,2)+range(3,i=>B(57+i*11,76,8,13,M.dgrey,2,1))+P('M4 40h46l-6 18H10z',M.orange)+S('M10 40V16M44 40V16',IK,2)+S('M10 16h34',M.silver,3)+B(11,45,32,10,M.screen,1,1)+Tx(27,53,'175.2',9,M.lime)+S('M27 58v30M14 94l13-12 13 12',IK,2.5),
 // a ballistics bench: high-speed camera, trace screen, lamp
 B(4,66,92,8,M.walnut)+S('M12 74v22M88 74v22',IK,3)+B(46,20,46,34,M.black,3)+B(50,24,38,26,M.screen,1,1)+S('M54 44l8-14 6 8 8-12 8 6',M.lime,1.8)+S('M69 54v12M58 66h22',IK,2)+B(8,46,26,18,M.red,3)+O(38,55,7,M.black)+O(38,55,3,M.blue,1)+S('M10 40q-6-24 14-30',IK,2.5)+P('M18 4l16 8-6 10-14-10z',M.gold)+tag(16,84)];

/* ---------- Clothing ---------- */
const sleeves='M36 14l-18 10-11 34 11 4 10-24v50h44V38l10 24 11-4-11-34-18-10z';
const torso=(f,shade=true)=>P(sleeves,f)+(shade?N('M64 14l18 10 11 34-11 4-10-24v50H58V18z'):'');
ART.jacket=[
 // hoodie
 torso('#7b828c')+P('M34 15q4-13 16-13t16 13l-6 12q-10 8-20 0z','#6a717b')+E(50,15,9,8,M.black,1)+S('M45 27l-2 18M55 27l2 18',M.white,1.5)+P('M36 62h28l6 16H30z','#6a717b',1)+S('M28 84h44'),
 // second-hand canvas, patched
 torso(M.canvas)+P('M40 12l10 14 10-14-4-4H44z',M.dcanvas)+S('M50 26v62')+range(4,i=>B(40,34+i*13,20,4,M.leather,1,1)+B(56,33+i*13,5,6,M.steel,1,1))+B(31,62,14,13,M.dcanvas,1,1)+S('M31 62l14 13M45 62L31 75',M.paper,.7)+P('M15 40l10 3-4 12-10-3z',M.leather,1)+S('M66 68q4 4 10 2',M.dcanvas),
 // fitted match jacket, two tone
 torso(M.blue)+P('M28 38l12-22 10 8v64H28z',M.navy)+P('M40 8h20l4 10-14 7-14-7z',M.navy)+S('M50 25v63',M.paper,1.5)+range(5,i=>B(42,30+i*12,16,4,M.black,1,1)+O(58,32+i*12,2.6,M.silver,1))+P('M11 44l12 3-6 15-11-4z',M.black,1)+P('M89 44l-12 3 6 15 11-4z',M.black,1),
 // competition cut: high collar, slanted front, grip patch
 torso(M.red)+B(38,4,24,14,M.black,4)+P('M28 40l34-24 10 10v62H46z',M.black)+S('M62 16L46 88',M.paper,2)+range(5,i=>B(56-i*3,24+i*13,17,4.5,M.silver,1,1))+P('M20 24l12-7 2 24-9 3z',M.leather)+range(3,i=>range(3,j=>O(24+j*3,26+i*5,.8,M.paper,0)))+P('M11 44l12 3-6 15-11-4z',M.black)+P('M89 44l-12 3 6 15 11-4z',M.black),
 // made to measure: contour seams, suede zones, initials
 P('M38 12l-18 12-12 32 11 4 10-21q5 22-1 49h44q-6-27-1-49l10 21 11-4-12-32-18-12z',M.navy)+N('M64 14l16 10 12 32-11 4-10-21q-5 22 1 49H58z')+P('M42 6h16l4 10-12 8-12-8z',M.white)+S('M38 24q12 26 2 62M62 24q-12 26-2 62',M.sky,1.5,'3 3')+P('M29 58q9 6 10 30H28q4-16 1-30z',M.leather,1)+P('M71 58q-9 6-10 30h11q-4-16-1-30z',M.leather,1)+S('M50 24v64',M.silver,1.5)+range(4,i=>S(`M44 ${36+i*13}h12`,M.silver,3))+Tx(36,36,'CD',7,M.gold),
 // the national squad jacket
 torso('#8f2029')+P('M38 10h24l3 9-15 8-15-8z',M.gold)+P('M28 46l22 14 22-14v10L50 70 28 56z',M.paper,1)+P('M28 62l22 14 22-14v5L50 81 28 67z',M.gold,1)+S('M50 27v61',M.gold,2)+range(5,i=>O(50,32+i*12,2.6,M.gold,1))+P('M56 24h13v10q0 6-6.5 9-6.5-3-6.5-9z',M.navy,1)+O(62.5,31,2.6,M.paper,0)+S('M19 26l-8 29M81 26l8 29',M.gold,2)+tag(36,33)];
const legs='M30 6h40l8 90H58L50 36l-8 60H22z',legShade='M58 6h12l8 90H64z';
const trou=f=>P(legs,f)+N(legShade)+B(30,6,40,8,f,1)+N('M30 6h40v8H30z');
ART.trousers=[
 // jeans
 trou(M.denim)+S('M50 14v22M36 16q0 10-10 12M64 16q0 10 10 12M34 92l8-.5M58 92h10',M.sky,1.2,'2.5 2')+O(50,10,2.2,M.brass,1)+S('M31 46q6 3 10 1M30 52q6 2 9 1',M.sky,.8),
 // used canvas
 trou(M.canvas)+S('M44 10q4 8 2 14M56 10q-4 8-2 14',M.paper,1.6)+P('M29 56l16 1-3 19-15-2z',M.dcanvas,1)+S('M29 56l14 18M43 57L28 74',M.paper,.7)+S('M33 20l-9 74M67 20l9 74',M.dcanvas,1,'3 3'),
 // fitted match trousers with braces
 S('M38 8L30 1M62 8l8-7',M.black,3)+trou(M.navy)+B(30,6,40,12,M.black,1)+S('M32 20l-6 74M68 20l6 74',M.paper,2)+range(3,i=>B(23+i*1.2,32+i*19,11,5,M.silver,1,1)+B(66-i*1.2,32+i*19,11,5,M.silver,1,1))+S('M50 18v18',M.sky,1),
 // reinforced: leather knees and seat, full-length zips
 trou(M.black)+P('M30 16h40l2 20-22 6-22-6z',M.leather)+P('M26 52h20l-3 24H25z',M.leather)+P('M54 52h20l2 24H57z',M.leather)+S('M33 14l-9 80M67 14l9 80',M.orange,2)+S('M33 14l-9 80M67 14l9 80',IK,2,'1 3')+B(27,86,16,6,M.orange,1,1)+B(57,86,16,6,M.orange,1,1),
 // made to measure
 P('M32 6h36q8 40 6 90H59q0-40-9-58-9 18-9 58H26q-2-50 6-90z',M.gun)+N('M58 6h10q8 40 6 90h-9q4-46-7-90z')+B(32,6,36,9,M.black,2)+S('M38 15q-8 30-2 81M62 15q8 30 2 81',M.sky,1.4,'3 3')+S('M28 82h13M59 82h13',M.silver,3)+Tx(42,28,'CD',6,M.gold)+O(50,10,2.4,M.silver,1),
 // tour winner's
 trou(M.white)+B(30,6,40,9,M.gold,1)+S('M34 15l-8 79M38 15l-8 79M66 15l8 79M62 15l8 79',M.gold,2)+O(39,46,6,M.red,1)+B(55,52,13,9,M.navy,1,1)+O(61,70,5,M.green,1)+S('M50 15v21')+tag(50,26)];
const shoeAt=(x,y,s)=>at(x,y,1,s);
ART.boots=(()=>{const pair=s=>shoeAt(26,-14,s)+shoeAt(0,0,s);
 return [
 // sneakers
 pair(P('M10 70h20q4 10 18 12 14 2 14 10H8q-2-12 2-22z',M.paper)+N('M8 84h52q4 3 2 8H8z')+B(7,90,57,6,M.grey,3)+S('M28 74l10 4M32 70l11 6M10 80q10 4 18 0',IK,1.2)+P('M8 76q10 2 12 14H8z',M.red,1)),
 // flat-soled boots
 pair(P('M10 54h22v18q4 8 22 12 10 2 10 8H8z',M.leather)+N('M24 54h8v18q4 8 22 12 10 2 10 8H40z')+B(6,89,60,7,M.black,1)+S('M28 58l6 3M28 65l7 4M30 72l8 4M36 79l8 3',M.cream,1.6)),
 // match boots: tall, strapped, wide flat sole
 pair(P('M9 36h24v36q6 8 24 12 9 2 9 8H7z',M.navy)+N('M25 36h8v36q6 8 24 12l9 8H42z')+B(8,32,26,8,M.black,2)+B(8,56,28,8,M.silver,2)+B(30,55,8,10,M.steel,1)+B(3,89,68,8,M.black,1)+S('M30 42l4 2M30 48l5 2M34 72l8 6M42 78l9 4',M.paper,1.6)+N('M9 74q16 4 22 15H7z','#ffffff30')),
 // carbon sole and a dial closure
 pair(P('M10 34q14-4 22 0v36q6 10 26 14 9 3 9 8H7q-2-30 3-58z',M.white)+P('M8 66q18 0 30 26H7z',M.black,1)+O(23,54,7,M.gun)+S('M23 54l4-3',M.orange,1.8)+S('M23 61l10 12M23 47L14 40M28 58l14 20',IK,1.2)+P('M2 88h68l-4 9H6z',M.weave)+S('M31 36l2 10',M.orange,3)),
 // gold soles
 pair(P('M10 36q12-6 22 0v34q6 10 26 14 9 3 9 8H7z',M.black)+N('M24 34l8 2v34l20 22H38z')+S('M12 44h20M11 54h22M11 64h23',M.gold,2.5)+P('M2 88h70l-5 9H5z',M.gold)+N('M6 93h62l-1 4H5z'))+tag(14,20)]})();
const handShape='M34 96V70L17 52q-5-9 4-11l15 11V20q0-8 7-8t7 8l1-8q1-8 8-8t8 9v7q2-8 8-7t7 9v10q2-6 8-5t6 9v30q0 20-11 30v10z';
ART.glove=[
 P(handShape,M.skin)+N('M62 90q14-12 14-34V44q4 0 6 4v32q-4 12-11 16H62z')+S('M43 40v10M57 38v10M70 42v8M36 52q4 8 0 18',IK,1),
 // padded cloth glove
 P(handShape,M.gun)+B(30,78,48,18,M.black,3)+P('M38 56h34q4 10-2 18H42q-8-8-4-18z',M.grey)+range(3,r=>range(5,c=>O(44+c*6,60+r*5,1.2,IK,0)))+S('M43 22v26M57 14v34M70 22v26',M.grey,3),
 // leather match glove, strapped
 P(handShape,M.leather)+N('M62 90q14-12 14-34V44q4 0 6 4v32q-4 12-11 16H62z')+B(29,76,50,11,M.black,2)+B(68,74,12,15,M.silver,2)+S('M36 50L22 43M43 20v30M57 12v36M70 20v28',M.cream,1,'3 2')+P('M42 58q16-8 30 0v14q-14 6-30 0z',M.black,1),
 // moulded, rigid, three blocks
 P('M36 96V74L20 54q-4-10 6-12l12 12V24q0-10 9-10t9 10v-6q0-9 9-9t9 10q10-2 10 10v42q0 14-10 23v2z',M.navy)+P('M38 30q18-8 46 0v14q-24-8-46 0z',M.red,1)+P('M40 56q22-8 42 0v14q-20 8-42 0z',M.black,1)+B(33,78,48,9,M.silver,2)+S('M56 16v24M74 20v22',IK,1.2)+range(4,i=>O(48+i*9,63,1.6,M.silver,0)),
 // cast from your own hand, on its plaster
 P('M24 96l6-14h44l6 14z',M.paper)+P('M38 82V66L24 50q-3-9 6-9l10 10V22q0-9 8-9t8 9v-6q1-8 9-8t8 9v8q9-3 9 8v34q0 10-7 15z',M.black)+S('M40 50q14 6 40-2M48 20v24M64 16v28',M.gold,2.5)+B(36,72,40,9,M.gold,2)+tag(14,28)];
ART.under=[
 P('M36 14q14 12 28 0l22 12-8 20-10-4v50H32V42l-10 4-8-20z',M.paper)+N('M64 14l22 12-8 20-10-4v50H58V22z')+S('M40 18q10 9 20 0'),
 // long-sleeved cotton layer
 torso(M.sky)+S('M39 14q11 11 22 0M28 82h44M12 54l10 4M88 54l-10 4')+S('M50 25v12',IK,1,'2 3'),
 // shooting sweater: thick ribbed knit, roll collar, suede elbows
 torso(M.green)+B(36,4,28,14,M.green,6)+S('M40 6v10M46 5v12M52 5v12M58 6v10')+range(6,i=>S(`M${33+i*7} 24v54`,'#2f5036',3))+B(28,78,44,10,M.green,2)+range(8,i=>S(`M${32+i*5} 80v7`,IK,1))+P('M16 40l12 4-7 14-11-4z',M.leather)+P('M84 40l-12 4 7 14 11-4z',M.leather),
 // warm technical layer with a zip neck
 P('M36 14l-18 10-12 40 11 3 11-28q4 28 0 49h44q-4-21 0-49l11 28 11-3-12-40-18-10z',M.black)+B(40,6,20,14,M.black,3)+S('M50 6v34',M.orange,2)+B(48,38,4,8,M.orange,1,1)+P('M28 42q10 22 8 46h-8q4-24 0-46z',M.orange,1)+P('M72 42q-10 22-8 46h8q-4-24 0-46z',M.orange,1)+range(4,i=>range(3,j=>O(42+j*8,54+i*8,1,M.grey,0)))+S('M8 60l10 3M92 60l-10 3',M.orange,2),
 // champion's base layer, on a form
 S('M50 90v6M34 96h32',IK,3)+P('M36 10q14 9 28 0l18 12-7 16-9-4q-6 24 2 56H32q8-32 2-56l-9 4-7-16z',M.navy)+S('M36 12q14 22 0 76M64 12q-14 22 0 76M34 34h32M38 60h24',M.gold,1.8)+O(50,46,7,M.gold,1)+Tx(50,49.5,'1',9,M.navy)+tag(84,58)];

/* ---------- Protection ---------- */
ART.ears=[
 ghost('M20 58q0-44 30-44t30 44M8 56h24v30H8zM68 56h24v30H68z'),
 // foam plugs on a cord
 S('M30 62q-10 30 20 30t20-30',M.blue,2)+P('M20 36h20v22q-10 10-20 0z',M.orange)+E(30,36,10,6,'#e0954f')+P('M60 36h20v22q-10 10-20 0z',M.orange)+E(70,36,10,6,'#e0954f')+N('M34 40h6v18l-6 5zM74 40h6v18l-6 5z'),
 // passive muffs: fat red cups
 S('M20 52q0-40 30-40t30 40',IK,5)+S('M20 52q0-40 30-40t30 40',M.dgrey,2)+B(6,48,28,42,M.red,13)+B(66,48,28,42,M.red,13)+B(30,54,9,30,M.black,4)+B(61,54,9,30,M.black,4)+N('M10 74q4 14 20 14V74zM70 74q4 14 20 14V74z'),
 // electronic muffs: flat cups, microphones, a volume wheel
 S('M22 46q4-34 28-34t28 34',IK,7)+S('M22 46q4-34 28-34t28 34',M.canvas,3.5)+P('M8 48l24-6 6 40-22 10-10-10z',M.green)+P('M92 48l-24-6-6 40 22 10 10-10z',M.green)+B(32,48,9,32,M.black,3)+B(59,48,9,32,M.black,3)+range(3,i=>S(`M14 ${56+i*5}h12M74 ${56+i*5}h12`,IK,1.6))+O(20,78,5,M.black)+S('M20 78v-4',M.paper,1.2)+O(80,76,2.5,M.lime,1),
 // custom-moulded plugs in their case
 P('M8 62q0-14 42-14t42 14v18q0 14-42 14T8 80z',M.black)+E(50,62,42,13,M.gun)+P('M22 58q-4-24 12-24 12 0 10 14-6 2-6 10-8 6-16 0z','#8fc0d8')+P('M78 58q4-24-12-24-12 0-10 14 6 2 6 10 8 6 16 0z','#d8969a')+O(32,44,4,M.paper,1)+O(68,44,4,M.paper,1)+Tx(30,86,'L',9,M.paper)+Tx(70,86,'R',9,M.paper),
 // active noise cancelling
 S('M24 52q0-36 26-36t26 36',IK,9)+S('M24 52q0-36 26-36t26 36',M.black,6)+E(24,66,13,23,M.silver)+E(76,66,13,23,M.silver)+E(32,66,6,19,M.black)+E(68,66,6,19,M.black)+O(20,66,4,M.gun,1)+O(80,66,4,M.gun,1)+S('M6 54q-5 12 0 24M94 54q5 12 0 24M42 58q4 8 0 16M58 58q-4 8 0 16',M.blue,2),
 // gold studio muffs on their stand
 P('M34 96q16-8 32 0z',M.walnut)+S('M50 92V20',M.walnut,5)+S('M24 48q0-32 26-32t26 32',IK,11)+S('M24 48q0-32 26-32t26 32',M.leather,8)+E(22,62,14,22,M.gold)+E(78,62,14,22,M.gold)+E(32,62,6,19,M.leather)+E(68,62,6,19,M.leather)+O(18,62,6,M.brass)+O(82,62,6,M.brass)+tag(84,20)];
const band=(c)=>P('M14 46q36-22 72 0l-2 10q-34-18-68 0z',c);
ART.visor=[
 ghost('M14 48q36-22 72 0l-2 10q-34-18-68 0zM40 60h20v26H40z'),
 // headband with a single blinder
 band(M.black)+S('M62 45v10',IK,2)+B(48,54,28,26,M.white,3)+N('M62 54h14v26H62z')+O(62,67,2,IK,0),
 // full set: front blind and two side flaps
 band(M.navy)+B(40,56,20,30,M.paper,3)+P('M8 54l18-4v34L12 92z',M.gun)+P('M92 54l-18-4v34l14 8z',M.gun)+S('M17 46v6M83 46v6M50 38v18',IK,2.5)+S('M44 64h12M44 70h12',M.grey,1),
 // tinted shield
 band(M.gun)+P('M16 54q34-10 68 0l-4 24q-12 10-24-2l-6-8-6 8q-12 12-24 2z','#d98a3acc')+N('M22 58q14-4 24-2l-14 18z',HI)+S('M16 54L6 66M84 54l10 12',IK,3),
 // champion's visor
 P('M14 52q36-28 72 0v12q-36-20-72 0z',M.paper)+P('M14 62q36-20 72 0l8 14q-44-22-88 0z',M.navy)+S('M14 52q36-28 72 0',M.gold,4)+S('M36 44q-6 10 4 16M64 44q6 10-4 16',M.green,2.5)+range(3,i=>E(34+i*2,46+i*5,3.5,1.8,M.green,.8)+E(66-i*2,46+i*5,3.5,1.8,M.green,.8))+tag(50,30)];
ART.glasses=[
 ghost('M12 54q19-12 34 0-2 18-17 18T12 54zM54 54q19-12 34 0-2 18-17 18T54 54zM46 56h8'),
 // clear wraparound safety glasses
 P('M12 46q38-12 76 0l-3 18q-12 12-28 2l-7-9-7 9q-16 10-28-2z','#d6ecf5cc')+N('M18 50q12-4 22-3l-12 16z',HI)+S('M12 46L4 58M88 46l8 12',IK,3),
 // a shooting frame with one adjustable lens
 S('M14 46h62q10 0 12 10M14 46L6 74',IK,4)+S('M14 46h62q10 0 12 10M14 46L6 74',M.silver,2)+S('M62 46v8',IK,3)+O(62,68,17,'#d6ecf5cc',3)+O(62,68,20,'none',1.5)+B(56,40,12,9,M.gun,1)+S('M30 46q-4 14 4 16',IK,2),
 // prescription frame: lens holder, iris and blinder
 S('M8 38h68q10 0 12 8M8 38L2 60',IK,4)+S('M8 38h68q10 0 12 8',M.gold,2)+O(60,60,18,M.black)+O(60,60,13,'#f0d88acc')+O(60,60,4,'none',2.5)+range(6,i=>S(`M60 60l${(11*Math.cos(i)).toFixed(1)} ${(11*Math.sin(i)).toFixed(1)}`,IK,.6))+P('M16 40h22v24q-11 8-22 0z',M.paper)+B(70,78,24,16,M.gun,3)+O(77,86,4,'#bfe3f4',1)+O(87,86,4,'#f0d88a',1),
 // a box of lens inserts
 P('M8 42l8-26h68l8 26z',M.walnut)+Tx(50,33,'10.9',11,M.gold)+B(6,42,88,48,M.walnut,3)+B(11,47,78,38,'#6c2b30',2,1)+['#d98a3a','#f0d24a','#bfe3f4','#8fc06a'].map((c,i)=>O(23+i*18,57,7.5,c)).join('')+['#c9467f','#9aa3ad','#e9e7e0','#4a648a'].map((c,i)=>O(23+i*18,74,7.5,c)).join('')+tag(50,96)];
ART.cap=(()=>{const dome=(c,brim=M.black)=>P('M16 72q0-40 32-40 30 0 32 40z',c)+N('M58 36q20 8 22 36H62q4-22-4-36z')+P('M74 66q22 0 24 12H74z',brim)+S('M48 32q-10 14-8 40',IK,1.4)+O(48,31,3.5,brim);
 return [
 // nothing on the hook
 S('M50 14v14q0 8 8 8',IK,3)+ghost('M16 76q0-40 34-40t34 40zM74 68h24v8H74z'),
 // a plain shooting cap
 dome(M.navy),
 // with side blinds
 dome(M.red)+P('M20 72h18v22q-9 6-18 0z','#f4f2ece0')+P('M60 72h18v22q-9 6-18 0z','#f4f2ece0')+S('M16 68h62',M.paper,2.5),
 // fitted headgear: a band, a top strap, blinder mounts and a lens arm
 S('M14 62q34-18 70-2',IK,13)+S('M14 62q34-18 70-2',M.black,9)+S('M24 58q10-44 48-26',IK,10)+S('M24 58q10-44 48-26',M.gun,6)+O(34,60,9,M.silver)+S('M80 60v16',IK,4)+B(70,74,20,22,M.white,2)+P('M16 68h18v24q-9 6-18 0z',M.gun),
 // title headgear
 dome(M.white,M.gold)+B(16,64,64,8,M.gold,1)+range(5,i=>E(24+i*6,56-i*4,4.5,2.4,M.gold,.8))+range(5,i=>E(72-i*6,56-i*4,4.5,2.4,M.gold,.8))+tag(48,14)]})();

// Shop and lobby drawings, part two: resting, practice, mind, skiing and team.

/* ---------- Resting ---------- */
ART.stand=[
 ghost('M46 30h8v44l18 22H28l18-22z'),
 // folding tripod with a fork
 S('M50 34v34M50 68L30 96M50 68l20 28M50 68l4 28',IK,3.5)+S('M50 34v34',M.steel,1.5)+S('M40 22v10q0 4 10 4t10-4V22',IK,4)+B(46,58,8,8,M.black,1),
 // adjustable match stand: column, knob, pellet tray
 P('M20 96l12-12h36l12 12z',M.gun)+B(46,30,8,54,M.steel,1)+B(41,52,18,12,M.black,2)+O(63,58,5,M.silver)+P('M32 14h9v12h18V14h9v20q-18 8-36 0z',M.navy)+B(58,42,28,7,M.black,2)+range(4,i=>pelletAt(64+i*6,39)),
 // counterweighted arm
 P('M24 96q26-14 52 0z',M.black)+B(45,38,10,50,M.gun,2)+S('M20 46L78 28',IK,6)+S('M20 46L78 28',M.silver,3)+O(50,37,7,M.brass)+B(8,42,18,22,M.dgrey,4)+S('M12 48h10M12 54h10',IK,1)+P('M70 12h7v10h10V12h7v18q-12 7-24 0z',M.black),
 // self-balancing: motor base and gimbal cradle
 B(22,78,56,18,M.black,6)+S('M32 87h14',M.lime,2)+O(64,87,3.5,M.lime,1)+B(44,48,12,30,M.silver,3)+O(50,46,11,M.gun)+O(50,46,4,M.orange,1)+S('M24 26q0 22 26 22t26-22',IK,7)+S('M24 26q0 22 26 22t26-22',M.silver,4)+B(16,18,16,10,M.black,3)+B(68,18,16,10,M.black,3)+S('M14 56q-6 8 0 16M86 56q6 8 0 16',M.blue,2),
 // champion's stand: brass on marble
 B(16,84,68,12,M.white,1)+S('M24 88q14 6 26-1t28 3',M.grey,.8)+B(32,76,36,8,M.gold,2)+P('M45 76q10-22 0-44h10q-10 22 0 44z',M.gold)+O(50,32,5,M.brass)+P('M28 6q0 24 22 24t22-24h-9q-1 15-13 15T37 6z',M.gold)+tag(82,56)];
ART.seat=[
 // nothing but an upturned crate
 P('M24 66h52v30H24z',M.oak)+N('M24 86h52v10H24z')+S('M24 76h52M24 86h52M34 66v30M66 66v30',M.walnut,2),
 // folding stool
 S('M28 60l40 36M72 60L32 96',IK,6)+S('M28 60l40 36M72 60L32 96',M.silver,3)+P('M20 54q30 8 60 0l-2 9q-28 8-56 0z',M.green)+O(50,78,3,M.gun),
 // range chair with a back
 S('M24 14v82M24 60l52 36M76 60L24 96M76 44v52',IK,5)+S('M24 14v82M76 44v52',M.oak,2.5)+P('M22 18q10 6 22 0v24q-12 5-22 0z',M.navy)+P('M20 56h60v10H20z',M.navy)+B(18,42,66,6,M.oak,2),
 // recovery recliner
 S('M16 96l24-34M84 96L60 62M20 96h66',IK,4)+P('M6 24l13-5 22 42h28l22 20-7 8-22-15H34z',M.gun)+S('M12 24l24 44h34l18 17',M.sky,2,'6 3')+B(6,14,20,13,M.black,5)+S('M30 58h30',IK,6),
 // heated chair with a battery
 S('M22 96l6-22M78 96l-6-22',IK,6)+P('M16 12q22-8 40 0v50H20z',M.black)+P('M14 58h66v18H16z',M.black)+P('M22 20q14-5 28 0v36H24z',M.red,1)+B(20,62,54,10,M.red,3,1)+S('M30 26q6 6 0 12t0 12M42 26q6 6 0 12t0 12',M.orange,2)+B(80,70,14,22,M.gun,3)+S('M87 70V54H76',IK,1.6)+O(87,78,3,M.lime,1),
 // winner's lounge chair
 S('M24 88v8M76 88v8',IK,6)+P('M22 14q28-14 56 0l4 44H18z','#6e3a24')+P('M6 44q14-8 20 6v24H10q-8-14-4-30z','#7e452b')+P('M94 44q-14-8-20 6v24h16q8-14 4-30z','#7e452b')+B(22,56,56,16,'#8b4d30',5)+B(14,70,72,20,'#6e3a24',4)+range(3,r=>range(3,c=>O(34+c*16,22+r*11,1.6,M.gold,0)))+range(8,i=>O(19+i*9,84,1.4,M.gold,0))+tag(50,4+4)];
const couch=(c)=>B(10,50,80,30,c,8)+B(4,56,16,34,c,7)+B(80,56,16,34,c,7)+B(20,66,60,18,c,4)+S('M50 66v18M50 50v16')+N('M20 76h60v8H20z')+S('M14 90v6M86 90v6',IK,4);
ART.care=[
 couch('#8a6a55'),
 // stretching mat, strap and foam roller
 B(6,82,76,10,M.green,4)+O(82,82,12,M.green)+O(82,82,5,'none',1.5)+B(14,58,40,20,M.black,10)+range(4,i=>S(`M${22+i*8} 60v16`,M.grey,2.5))+S('M58 78q4-30 22-22t-6 16',M.orange,3),
 // physio plan: chart and resistance band
 B(12,8,56,76,M.walnut,4)+B(17,16,46,62,M.paper,1,1)+B(30,4,20,10,M.steel,2)+O(32,30,5,M.skin,1)+S('M32 35v20M22 44h20M32 55l-8 16M32 55l8 16',IK,2)+O(42,44,4,'none',0)+S('M37 41a7 7 0 1 1 0 .1',M.red,1.8)+S('M46 28h13M46 36h10M48 62h11M48 70h9',IK,1.2)+S('M62 90q30 8 26-28t-18-4',M.red,4.5),
 // massage table and oils
 B(8,56,70,10,M.navy,5)+B(8,48,16,10,M.paper,4)+S('M16 66l-4 30M70 66l4 30M14 82l56 0M16 66l54 26',IK,2.8)+B(82,68,10,28,M.brass,3)+B(84,60,6,8,M.black,1)+P('M28 56q14-10 30 0z',M.paper),
 // sleep and nutrition coach
 B(6,12,52,44,M.paper,3)+Tx(22,28,'z z',14,M.blue)+S('M12 48l8-6 7 3 9-12 8 6 9-9',M.green,2)+person(76,38,M.navy)+S('M70 56h16',M.paper,2)+P('M10 74h56q-4 22-28 22T10 74z',M.white)+O(24,72,8,M.green)+O(40,70,9,M.orange)+O(54,73,7,M.red),
 // a recovery team
 person(22,26,M.green)+person(50,18,M.paper)+person(78,26,M.navy)+S('M46 36h8M50 32v8',M.green,3)+B(8,62,84,11,M.black,5)+S('M16 73l-4 23M84 73l4 23M14 88h72',IK,2.8)+P('M36 62q14-9 32 0z',M.sky),
 // a private clinic
 P('M6 96V38l44-22 44 22v58z',M.white)+N('M50 16l44 22v58H66z')+P('M2 40l48-25 48 25-5 6-43-22L7 46z',M.navy)+B(40,66,20,30,M.sky,1)+S('M50 66v30')+range(2,i=>B(14+i*58,54,16,16,M.sky,1)+B(14+i*58,76,16,12,M.sky,1))+O(50,44,11,M.paper)+S('M50 38v12M44 44h12',M.green,4.5)+tag(50,10)];
ART.mat=[
 range(3,i=>B(4,66+i*10,92,10,i%2?M.beech:M.oak,0,1))+S('M30 66v10M66 76v10M44 86v10',M.walnut,1)+E(52,80,6,2.5,SH,0),
 // a rolled foam mat
 B(8,80,66,12,M.blue,3)+N('M8 86h66v6H8z')+O(76,80,13,M.blue)+O(76,80,8,'#4a82b4')+O(76,80,3,M.blue,1),
 // prone mat with grip patches
 P('M16 56h68l12 36H4z',M.green)+P('M4 92h92v5H4z',M.black)+P('M24 62h20l-3 14H18z',M.black,1)+P('M56 62h20l6 14H59z',M.black,1)+range(3,r=>range(4,c=>O(24+c*4.5,65+r*4,.9,M.grey,0)+O(62+c*4.5,65+r*4,.9,M.grey,0)))+S('M50 58v32',M.paper,1.2,'4 3'),
 // contoured: raised supports for hips and elbows
 P('M14 60h72l10 30H4z',M.gun)+P('M4 90h92v6H4z',M.black)+P('M18 70q12-18 26 0z',M.orange)+P('M56 70q12-18 26 0z',M.orange)+P('M28 86q22-14 44 0z',M.black)+S('M12 82q10-6 16 4M88 82q-10-6-16 4',M.sky,1.5),
 // gold-stitched competition mat
 P('M14 54h72l12 38H2z',M.navy)+P('M2 92h96v5H2z','#1d3050')+P('M19 59h62l9 28H10z','none')+S('M19 59h62l9 28H10z',M.gold,2,'5 3')+O(50,73,9,M.gold)+Tx(50,77,'10',9,M.navy)+tag(50,42)];
ART.sleep=[
 // late television
 B(10,24,80,54,M.black,4)+B(15,29,70,44,'#4a78b8',1,1)+P('M20 68l20-22 11 12 9-8 18 18z','#2c4670',1)+S('M50 78v12M30 92h40',IK,4)+Tx(72,42,'2:14',9,M.paper),
 // blackout blinds
 B(18,8,64,80,M.sky,2)+O(64,66,8,'#f0d24a')+B(18,8,64,50,M.black,2)+range(5,i=>S(`M20 ${17+i*9}h60`,M.gun,2))+S('M74 58v18',IK,1.2)+O(74,78,3,M.brass)+B(14,6,72,7,M.gun,2)+B(14,86,72,7,M.white,2),
 // a proper mattress, cut away
 B(8,88,84,6,M.walnut,1)+B(10,74,80,14,M.grey,3)+range(9,i=>S(`M${15+i*8} 76q6 2 0 4t0 4`,IK,1))+B(10,66,80,9,M.cream,2)+B(10,54,80,13,M.paper,6)+S('M18 60h64',M.sky,1,'2 5')+P('M14 54q0-12 16-10t14 10z',M.white),
 // a tracker and a plan
 B(48,10,40,72,M.black,7)+B(52,18,32,56,M.screen,2,1)+S('M56 30h6v10h6V30h5v18h8',M.sky,2)+Tx(68,66,'8 h 10',8,M.paper)+S('M14 26q-6 24 0 48',IK,13)+S('M14 26q-6 24 0 48',M.green,10)+B(2,38,22,26,M.black,6)+S('M7 51h4l2-5 3 9 2-4h3',M.lime,1.4),
 // altitude sleep room
 P('M6 92V36q34-30 66 0v56z','#cfe4eecc')+S('M24 92V22M56 92V22M6 58h66',IK,1.2)+B(12,70,54,14,M.paper,4)+B(14,64,18,10,M.white,4)+B(78,52,18,40,M.gun,4)+O(87,64,6,M.paper)+S('M87 64l3-4',M.red,1.5)+S('M78 78q-10 2-8-10',IK,3)+Tx(87,86,'2500m',5.5,M.paper)+tag(84,24)];
ART.meals=[
 // vending machine
 B(20,6,60,90,'#8f2f34',5)+B(26,13,34,58,M.screen,2)+range(4,r=>range(3,c=>B(29+c*10,17+r*13,7,9,[M.gold,M.silver,M.orange][(r+c)%3],1,.8)))+B(64,20,11,30,M.gun,1)+range(3,i=>O(69.5,26+i*9,2.4,M.silver,.8))+B(28,78,30,10,M.black,1),
 // a packed lunch
 B(14,58,56,34,M.steel,5)+B(14,58,56,12,M.silver,5)+S('M32 58V48h20v10',IK,3)+B(37,66,10,8,M.gun,1)+B(74,52,14,40,M.green,4)+B(77,44,8,8,M.black,1)+O(56,46,10,M.red)+S('M56 36q2-6 6-6',IK,1.6),
 // a week of boxes and the plan on the fridge
 B(16,6,68,44,M.paper,2)+range(5,i=>S(`M${28+i*11} 12v32`,M.grey,1))+range(3,r=>S(`M20 ${20+r*10}h60`,M.grey,1)+range(5,c=>O(23+c*11+6,16+r*10+9,2.6,[M.green,M.orange,M.red][(r+c)%3],0)))+[[8,70],[52,70],[30,56]].map(([x,y])=>B(x,y,40,24,'#d6ecf5',4)+B(x-1,y-2,42,6,M.blue,2)+O(x+10,y+14,6,M.green,1)+O(x+22,y+15,6,M.orange,1)+O(x+32,y+13,5,M.cream,1)).join(''),
 // team nutritionist: scales, greens and notes
 B(6,72,88,7,M.walnut,1)+S('M12 79v17M88 79v17',IK,3)+B(10,62,30,10,M.white,2)+O(25,66,3,M.screen,0)+P('M12 62q13 10 26 0z',M.steel)+O(19,55,6,M.green)+O(30,54,7,M.green)+person(66,24,M.green)+B(58,52,24,20,M.paper,1)+S('M62 58h16M62 64h11',IK,1.2),
 // a private chef
 P('M28 34q-16-2-14-16t18-10q6-10 20-7t14 11q14-2 16 10t-14 14v14H28z',M.white)+S('M38 36v12M50 34v14M62 36v12',M.grey,1.5)+E(44,78,32,9,M.black)+P('M12 78v6q32 18 64 0v-6',M.gun)+S('M76 80l22-8',IK,6)+O(34,75,7,M.orange,1)+O(48,78,8,M.green,1)+O(58,73,6,M.red,1)+S('M30 64q-5-6 1-10M46 62q-5-6 1-10',M.grey,1.8)+tag(86,46)];

/* ---------- Practice ---------- */
const card=(x,y,r)=>B(x-r*1.25,y-r*1.25,r*2.5,r*2.5,M.paper,1)+O(x,y,r,M.screen,1)+O(x,y,r*.6,'none',0)+S(`M${x-r*.55} ${y}a${r*.55} ${r*.55} 0 1 0 ${r*1.1} 0a${r*.55} ${r*.55} 0 1 0 ${-r*1.1} 0`,M.paper,.8)+O(x,y,r*.12,M.gold,0);
ART.finder=[
 ghost('M26 20h48v48H26z')+Tx(50,56,'?',34,'#1c233480'),
 // a small spotting device on a tripod
 S('M46 66L32 96M46 66l16 30M46 66v30',IK,3)+P('M16 44l44-6v26l-44-2z',M.green)+B(60,36,20,30,M.black,3)+E(80,51,5,15,M.sky)+B(6,47,11,12,M.black,2)+B(34,34,14,6,M.gun,1),
 // electronic aim trainer: sensor and trace
 B(6,12,70,54,M.black,4)+B(11,17,60,44,M.screen,1,1)+O(41,39,16,'none',0)+S('M25 39a16 16 0 1 0 32 0a16 16 0 1 0-32 0M33 39a8 8 0 1 0 16 0a8 8 0 1 0-16 0',M.grey,.8)+S('M18 54q6-24 20-18t10-2-8 6 1 2',M.lime,1.8)+O(41,42,2.2,M.red,0)+S('M41 66v8M26 76h30',IK,3.5)+B(60,78,34,14,M.orange,4)+O(88,85,4,M.screen)+S('M60 85H48q-6 0-6-9',IK,1.5),
 // video analysis of your hold
 S('M18 44L6 96M18 44l12 52M18 44v52',IK,2.8)+B(6,26,28,20,M.black,3)+P('M34 30l10-5v22l-10-5z',M.gun)+O(12,32,2.5,M.red,0)+B(46,42,48,34,M.black,3)+B(50,46,40,26,M.screen,1,1)+O(66,52,3.5,'none',0)+S('M66 55v9M66 58l12-2M66 64l-6 8M66 64l6 8',M.lime,1.6)+S('M66 52h.1M78 56h.1M66 58h.1',M.red,3)+P('M40 76h60l-4 8H44z',M.silver),
 // motion capture: a frame of cameras around you
 S('M10 96V10h80v86',IK,4)+S('M10 96V10h80v86',M.silver,2)+[[10,10,35],[90,10,145],[10,46,0],[90,46,180]].map(([x,y,a])=>`<g transform="rotate(${a} ${x} ${y})">${B(x-6,y-5,14,10,M.black,2)+O(x+9,y,3,M.red,1)}</g>`).join('')+S('M48 40v24M48 46l22-4M48 46l-12 8M48 64l-10 28M48 64l10 28',IK,2.5)+O(48,32,7,M.gun)+[[48,32],[48,46],[70,42],[36,54],[48,64],[38,92],[58,92]].map(([x,y])=>O(x,y,2.6,M.paper,1)).join('')+tag(50,6+1)];
ART.home=[
 ghost('M24 16h52v52H24zM50 68v26M32 96h36'),
 // a frame in the garage
 range(5,i=>S(`M4 ${14+i*14}h92`,'#b7bcc2',2))+B(20,22,60,56,M.canvas,1)+card(50,50,17)+S('M24 78l-8 18M76 78l8 18M20 90h60',IK,4)+S('M24 78l-8 18M76 78l8 18',M.oak,2),
 // a full 10 m range at home
 P('M2 14h96v70H2z','#d9d3c4')+P('M22 30h56v36H22z',M.paper)+P('M2 14l20 16v36L2 84z','#c3bca9')+P('M98 14L78 30v36l20 18z','#aea791')+P('M2 84l20-18h56l20 18z',M.beech)+card(50,46,9)+P('M42 14h16l4 8H38z',M.black)+N('M38 22h24l10 40H28z','#fff3c455')+S('M8 80h84',M.red,3),
 // electronic target and lane monitor
 B(10,10,50,50,M.black,4)+card(35,34,15)+B(20,54,30,5,M.gun,1)+S('M35 60v34M20 94h30',IK,5)+B(62,48,34,26,M.black,3)+B(66,52,26,18,M.screen,1,1)+Tx(79,65,'10.4',9,M.lime)+S('M79 74v20M68 94h22',IK,3)+S('M60 40q18-8 20 8',IK,1.4),
 // your own 50 m range
 P('M2 70q20-30 44-20t52-14v34z',M.green)+P('M6 96V58h58v38z',M.oak)+P('M2 60l34-24 34 24z','#8f2f34')+range(3,i=>B(12+i*17,68,13,16,M.screen,1)+O(18.5+i*17,76,3,M.paper,0))+S('M80 96V20',IK,2.5)+P('M80 20l18 6-18 7z',M.orange)+B(70,66,20,20,M.paper,1)+O(80,76,6,M.screen)+S('M74 86v10M86 86v10',IK,2)+tag(36,26)];
const bell=(x,y,c=M.black)=>B(x,y,8,22,c,2)+B(x+30,y,8,22,c,2)+B(x+8,y+8,22,6,M.silver,1);
ART.gym=[
 P('M8 96V78h20V62h20V46h20V30h24v66z',M.oak)+N('M68 30h24v66H68z')+S('M8 78h20M28 62h20M48 46h20M68 30h24',M.walnut,3.5),
 // a gym pass and a pair of dumbbells
 B(18,18,62,40,M.orange,5)+B(24,26,18,22,M.paper,2)+O(33,34,4,M.skin,1)+S('M28 46q5-8 10 0')+S('M48 30h24M48 38h18')+range(9,i=>S(`M${49+i*3} 44v8`,IK,i%2?1:2))+bell(8,70)+bell(54,70),
 // a core programme: ball, kettlebell, mat
 B(4,88,92,8,M.navy,3)+O(32,64,24,M.blue)+S('M12 54q20 12 40 0M14 76q18-10 36 0',M.sky,1.5)+O(72,74,14,M.black)+S('M62 64q0-16 10-16t10 16',IK,6)+Tx(72,79,'16',9,M.paper),
 // a squat rack
 S('M18 96V8M82 96V8M18 10h64M10 96h16M74 96h16',IK,4.5)+S('M18 96V8M82 96V8M18 10h64',M.red,2)+B(2,42,96,5,M.silver,2)+B(8,28,7,33,M.black,2)+B(85,28,7,33,M.black,2)+B(1,34,6,21,M.dgrey,2)+B(93,34,6,21,M.dgrey,2)+B(30,76,40,8,M.black,3)+S('M36 84v12M64 84v12',IK,3),
 // a high-performance center
 P('M4 74V34q46-28 92 0v40z',M.silver)+N('M50 20q28 2 46 14v40H64z')+range(5,i=>B(12+i*16,42,12,24,M.sky,1,1))+P('M4 36q46-28 92 0v6q-46-26-92 0z',M.navy)+E(50,86,46,11,'#b4523c')+E(50,86,28,5,M.green,1)+S('M20 86q4-9 30-9t30 9',M.paper,1)+tag(50,10)];
ART.board=[
 range(6,i=>B(6+(i%3)*30,70+(i>2)*13,29,12,(i+(i>2))%2?M.white:'#b4bcc4',0,1)),
 // a plank on a roller
 O(50,84,11,M.gun)+O(50,84,4,M.steel,1)+P('M8 76l82-18 3 9-82 18z',M.beech)+S('M20 75l14-3M64 65l14-3',M.black,3),
 // a wobble platform
 P('M26 80q24 30 48 0z',M.black)+E(50,70,40,11,M.blue)+P('M10 70v8q40 18 80 0v-8',M.navy)+E(50,70,24,6,'#4a82b4')+range(3,i=>E(50,70,17-i*6,4-i*1.3,'none',.8))+S('M8 56q-6 6 0 12M92 56q6 6 0 12',IK,1.6),
 // force plate and readout
 P('M6 76h60l8 14H2z',M.silver)+P('M2 90h72v6H2z',M.gun)+[[12,79],[62,79],[10,87],[66,87]].map(([x,y])=>O(x,y,2.6,M.black,1)).join('')+S('M28 82h8M42 82h8',IK,3)+B(48,12,46,34,M.black,3)+B(52,16,38,26,M.screen,1,1)+O(71,29,9,'none',0)+S('M62 29a9 9 0 1 0 18 0a9 9 0 1 0-18 0M71 18v22M60 29h22',M.grey,.6)+S('M68 31q4-8 8-3t-3 5-3-4',M.lime,1.6)+S('M71 46q0 20-2 30',IK,1.6),
 // a motion lab
 range(5,i=>S(`M${8+i*21} 96l${(2-i)*6}-34`,M.grey,1))+S('M4 62h92M2 78h96',M.grey,1)+P('M24 70h52l8 20H16z',M.navy)+[16,50,84].map(x=>S(`M${x} 6v12`,IK,2.5)+B(x-9,16,18,12,M.black,3)+O(x,29,3.5,M.red,1)).join('')+N('M16 32l18 36H24z','#e0685a2a')+N('M84 32L66 68h10z','#e0685a2a')+B(4,4,92,4,M.gun,1)+O(50,80,4,M.gold)+tag(50,50)];
ART.book=[
 // a knot tied round a finger, to remember
 P('M40 96V30q0-12 10-12t10 12v66z',M.skin)+N('M54 20q6 2 6 10v66h-8z')+S('M40 46q10 5 20 0M40 52q10 5 20 0',M.red,3.5)+S('M50 49q-14-18-18-4t14 4M50 49q14-18 18-4t-14 4',M.red,2.6),
 // spiral notebook of plotted shots
 B(20,12,62,82,M.paper,3)+range(9,i=>S(`M14 ${18+i*9}q4-5 10 0`,IK,2.2))+[[38,32],[64,32],[38,60],[64,60]].map(([x,y],i)=>O(x,y,11,'none',1)+O(x,y,5,'none',.8)+O(x+(i%2?2:-3),y+(i>1?3:-2),1.8,M.red,0)).join('')+S('M32 80h38M32 87h26',IK,1.2)+S('M90 30L76 92',IK,6)+S('M90 30L76 92',M.gold,3),
 // a match log on your phone
 B(26,6,48,90,M.black,9)+B(30,15,40,70,M.paper,2,1)+S('M34 40l8-12 7 6 8-14 9 8',M.blue,2)+range(4,i=>B(34,48+i*9,32,6,i%2?M.white:'#d9e3ea',1,.8)+O(37,51+i*9,1.6,[M.green,M.green,M.orange,M.red][i],0))+O(50,91,2.4,M.silver,0),
 // an analyst with a laptop and headset
 B(14,30,64,44,M.black,4)+B(19,35,54,34,M.screen,1,1)+range(5,i=>B(24+i*10,62-[10,16,12,22,18][i],6,[10,16,12,22,18][i],i===3?M.gold:M.sky,0,.6))+P('M4 74h84l-6 12H10z',M.silver)+S('M62 26q2-20 16-20t16 20',IK,4)+B(58,24,10,14,M.red,3)+B(90,24,9,14,M.red,3)+S('M62 38q2 12 14 12',IK,1.6),
 // a data science team: a wall of screens
 range(2,r=>range(3,c=>B(4+c*31,8+r*30,30,27,M.black,2)+B(7+c*31,11+r*30,24,21,M.screen,1,.6)))+S('M10 26l6-8 5 4 7-9',M.lime,1.5)+O(50,22,7,'none',0)+S('M43 22a7 7 0 1 0 14 0a7 7 0 1 0-14 0M50 22v-7M50 22l6 4',M.sky,1.5)+range(4,i=>S(`M${74+i*5} 28v-${4+i*4}`,M.orange,3))+S('M11 46h18M11 52h13M11 58h16',M.sky,1.5)+range(9,i=>O(41+(i*7)%19,45+(i*5)%15,1.4,M.gold,0))+S('M73 58q6-18 12-6t10-8',M.red,1.5)+B(8,74,84,6,M.walnut,1)+person(28,74,M.navy)+person(72,74,M.green)+tag(50,4+3)];

/* ---------- Mind ---------- */
const lungs=(f)=>P('M46 36q-22 2-26 36-3 24 14 18 14-4 14-20z',f)+P('M54 36q22 2 26 36 3 24-14 18-14-4-14-20z',f)+S('M50 12v30l-7 10M50 42l7 10',IK,3);
ART.breather=[
 ghost('M46 36q-22 2-26 36-3 24 14 18 14-4 14-20zM54 36q22 2 26 36 3 24-14 18-14-4-14-20zM50 12v30'),
 // a breathing app
 B(26,6,48,90,M.black,9)+B(30,15,40,70,'#20344f',2,1)+O(50,45,17,'none',0)+S('M33 45a17 17 0 1 0 34 0a17 17 0 1 0-34 0',M.sky,2)+O(50,45,9,M.sky,0)+Tx(50,73,'In 4',9,M.paper)+O(50,91,2.4,M.silver,0),
 // a hand-held resistance trainer
 P('M34 40h28v48q-14 10-28 0z',M.blue)+N('M52 40h10v48l-10 5z')+B(36,28,24,13,M.silver,3)+P('M60 30h22l8-6v22l-8-6H60z',M.black)+B(32,54,32,10,M.paper,2)+range(5,i=>S(`M${37+i*5.5} 55v7`,IK,1.2))+O(48,76,6,M.gun)+S('M26 24q-8 4-14 0M26 34q-8 0-16 4',M.grey,2),
 // a respiration coach with a flow trace
 B(6,8,60,42,M.paper,3)+S('M11 36q7-26 14 0t14 0 14 0 8-2',M.blue,2.2)+S('M11 42h50',M.grey,1,'2 3')+person(76,26,M.green)+O(48,74,18,M.silver)+O(48,74,13,M.paper,1)+S('M48 74v-9M48 74l6 4',IK,2)+B(44,50,8,6,M.gun,1)+S('M66 70q12 2 14 16',IK,3),
 // a freediving coach
 S('M50 4v90',M.orange,2.5)+range(5,i=>S(`M44 ${14+i*17}h12`,M.orange,2)+Tx(63,17+i*17,`${(i+1)*10}`,7,M.blue,'start'))+O(50,94,4,M.gun)+P('M6 24q18-10 36 0l-4 18q-8 6-14-4-6 10-14 4z','#bfe3f4',3)+P('M14 50l10 2 8 40q-10 6-20 0z',M.black)+P('M74 50l12-2 6 44q-10 6-20 0z',M.black)+tag(84,22)];
ART.monitor=[
 // two fingers on a wrist
 P('M2 66q34-8 62-4l34 6v18l-34 2q-28 6-62-2z',M.skin)+P('M42 40q0-8 7-8t7 8v26q-7 5-14 0z','#c08f6c')+P('M58 36q0-8 7-8t7 8v30q-7 5-14 0z','#c08f6c')+S('M22 50q-6 6 0 12M14 46q-10 10 0 22',M.red,2),
 // a chest strap
 S('M6 48q44 42 88 0',IK,13)+S('M6 48q44 42 88 0',M.black,10)+B(28,54,44,28,M.gun,13)+P('M50 76l-10-10q-2-10 7-8l3 4 3-4q9-2 7 8z',M.red,1)+B(4,42,10,12,M.silver,2)+B(86,42,10,12,M.silver,2),
 // a heart-rate watch
 S('M50 4v92',IK,24)+S('M50 4v92',M.black,21)+range(4,i=>O(50,78+i*5,1.4,M.grey,0))+O(50,50,30,M.gun)+O(50,50,23,M.screen)+S('M32 52h9l4-12 6 22 5-10h12',M.orange,2.5)+Tx(50,42,'58',11,M.paper)+B(79,44,6,12,M.silver,2),
 // biofeedback rig with leads
 B(8,10,66,48,M.black,4)+B(13,15,56,38,M.screen,1,1)+S('M17 27h10l4-10 5 16 5-6h23',M.lime,1.6)+S('M17 43q8-10 14 0t14 0 14 0',M.sky,1.6)+B(18,66,44,20,M.silver,3)+range(3,i=>O(27+i*13,76,3.5,[M.red,M.orange,M.blue][i],1))+[[84,30,M.red],[90,56,M.orange],[82,84,M.blue]].map(([x,y,c],i)=>S(`M${27+i*13} 80q${30-i*6} ${22-i*4} ${x-27-i*13} ${y-80}`,c,1.6)+O(x,y,6,M.paper)+O(x,y,2.4,c,0)).join(''),
 // a lab physiologist's bench
 B(4,80,92,8,M.walnut,1)+S('M10 88v8M90 88v8',IK,4)+P('M18 80q-10-30 10-46l8 8q-14 12-6 26h18v12z',M.white)+P('M26 30l10-16 10 7-10 16z',M.gun)+S('M34 16l-4-6M28 58h16',IK,3)+B(56,38,38,30,M.black,3)+B(60,42,30,22,M.screen,1,.6)+S('M63 56h6l3-9 4 14 3-7h8',M.lime,1.5)+S('M75 68v12',IK,4)+S('M62 8v14q-6 10-2 14h14q4-4-2-14V8M58 8h20',IK,1.8)+N('M61 28h16q2 5-1 7H62q-3-2-1-7z','#d9626ab0')+tag(88,24)];
ART.journal=[
 P('M22 14h46l12 12v68H22z',M.paper)+P('M68 14v12h12z',M.white)+range(6,i=>S(`M30 ${36+i*9}h42`,'#b9c2cc',1.4)),
 // a leather match journal
 B(22,12,56,82,M.leather,5)+B(30,12,6,82,'#66402a',0,1)+B(62,12,7,82,M.black,1,1)+B(40,30,18,16,M.paper,2,1)+S('M43 36h12M43 41h9',IK,1)+S('M86 16L74 84',IK,6)+S('M86 16L74 84',M.navy,3)+P('M74 84l-1 8 5-6z',M.brass,1),
 // a visualization course
 B(12,20,76,58,M.paper,4)+S('M22 48q14-14 28 0M50 48q14-14 28 0',IK,2)+S('M26 52l-3 5M34 54v6M42 52l3 5M58 52l-3 5M66 54v6M74 52l3 5',IK,1.4)+O(50,32,5,M.gold,1)+S('M14 60q0-52 36-52t36 52',IK,4)+B(6,54,14,28,M.red,6)+B(80,54,14,28,M.red,6)+S('M32 88h36',M.blue,3,'6 4'),
 // a mental performance plan: binder and goal ladder
 B(10,10,70,84,M.navy,4)+B(18,16,56,72,M.paper,1,1)+range(3,i=>B(78,20+i*22,12,16,[M.red,M.gold,M.green][i],2))+S('M26 80h12V66h12V52h12V36h8',IK,2.5)+P('M70 36V22l-12 5 12 5',M.red,1.5)+range(3,i=>S(`M24 ${24+i*8}h24`,IK,1.2)),
 // a mindset coach: two chairs and a quiet room
 B(30,8,40,30,M.gold,2)+B(34,12,32,22,M.navy,1,1)+O(50,23,7,M.gold,1)+Tx(50,26.5,'1',9,M.navy)+[[8,M.green],[62,M.navy]].map(([x,c])=>B(x,46,30,30,c,8)+B(x-3,64,36,14,c,4)+S(`M${x+3} 78v16M${x+27} 78v16`,IK,3)).join('')+E(50,80,9,3,M.walnut)+S('M50 82v13M42 96h16',IK,2.5)+B(46,71,8,9,M.paper,1,1)+tag(86,24)];

/* ---------- Skiing ---------- */
const ski=(x,f,top=8,w=8)=>P(`M${x} 96V${top+10}q0-9 ${w/2}-${10} ${w/2} 1 ${w/2} 10v${86-top}z`,f);
const binding=x=>B(x-1,54,10,12,M.black,2,1)+S(`M${x+1} 66v6h6v-6`,IK,1);
ART.skis=[
 // a borrowed pair that don't match
 ski(34,M.oak,18,10)+ski(54,'#8d7046',30,9)+binding(35)+S('M36 40l5 8-4 6M55 74l6 6',IK,1.4)+B(33,78,13,6,M.silver,0,1),
 // club skis
 ski(36,M.blue)+ski(54,M.blue)+binding(36)+binding(54)+S('M38 24h4M56 24h4M38 30h4M56 30h4',M.paper,3),
 // race skate skis
 ski(36,M.black,4,9)+ski(54,M.black,4,9)+P('M37 16h7l-2 30h-5z',M.orange,1)+P('M55 16h7l-2 30h-5z',M.orange,1)+binding(36)+binding(54)+S('M39 70v22M57 70v22',M.silver,1.5),
 // four factory pairs on a rack
 range(4,i=>ski(14+i*20,[M.red,M.paper,M.navy,M.black][i],6,7)+ski(22+i*20,[M.red,M.paper,M.navy,M.black][i],6,7))+B(6,58,88,8,M.walnut,2)+B(6,88,88,8,M.walnut,2)+range(4,i=>Tx(22+i*20,64,['-2','-6','-12','wet'][i],6,M.paper)),
 // a world cup race fleet
 range(8,i=>ski(5+i*11.6,i%2?M.gold:M.black,4+(i%3)*3,7))+P('M2 66h96v30H2z',M.navy)+S('M2 74h96',M.gold,2.5)+Tx(50,89,'WORLD CUP',9,M.paper)+tag(92,58)];
const pole=(x1,x2,shaft,grip,basket,w=4)=>S(`M${x1} 8L${x2} 94`,IK,w+2)+S(`M${x1} 8L${x2} 94`,shaft,w)+S(`M${x1} 8l${(x2-x1)*.17} 15`,IK,9)+S(`M${x1} 8l${(x2-x1)*.17} 15`,grip,6)+basket(x2);
ART.poles=[
 // bamboo with round baskets
 [[30,42],[70,58]].map(([a,b])=>pole(a,b,M.oak,M.leather,x=>E(x,86,11,4,'none',3)+E(x,86,11,4,'none',1),5)+S(`M${a+3} 34h6M${a+5} 54h6M${a+8} 70h6`,M.walnut,2)).join(''),
 // aluminium with wrist straps
 [[30,42],[70,58]].map(([a,b])=>pole(a,b,M.silver,M.black,x=>E(x,88,7,3,M.blue))+S(`M${a} 10q-10 14 2 18`,M.blue,2.5)).join(''),
 // composite, cork grips, half baskets
 [[28,42],[72,58]].map(([a,b])=>pole(a,b,M.gun,M.oak,x=>P(`M${x} 84l12 6h-12z`,M.orange))+S(`M${a} 10q-11 12 3 20`,M.black,4)).join(''),
 // carbon race poles with biathlon cuffs
 [[28,44],[72,56]].map(([a,b])=>pole(a,b,M.black,M.white,x=>P(`M${x} 82l14 8-14 1z`,M.black),3.5)+S(`M${(a*3+b)/4} 30l${(b-a)*.3} 30`,M.red,2.5)+B(a-7,14,14,12,M.red,4)).join(''),
 // gold race poles
 [[28,44],[72,56]].map(([a,b])=>pole(a,b,M.gold,M.black,x=>P(`M${x} 82l14 8-14 1z`,M.gold),3.5)+B(a-7,14,14,12,M.black,4)).join('')+tag(50,44)];
const block=(x,y,c,w=20)=>B(x,y,w,12,c,2)+N(`M${x} ${y+8}h${w}v4H${x}z`);
ART.wax=[
 // a candle stub
 E(50,92,26,5,M.steel)+P('M40 62h20v28H40z',M.cream)+P('M40 62q4 10 8 2t12 4v-6z',M.white,1)+S('M50 62v-8',IK,1.6)+P('M50 36q10 12 0 20-10-8 0-20z',M.orange)+N('M50 46q4 4 0 8-4-4 0-8z','#f6d860'),
 // a basic wax box
 B(14,62,72,32,M.walnut,3)+P('M14 62l8-20h56l8 20z',M.beech)+block(22,66,M.blue)+block(44,66,M.red)+P('M68 66h12l-2 22h-8z','#d6ecf5'),
 // iron, brushes and race blocks
 B(6,76,88,18,M.black,4)+block(10,80,M.paper,18)+block(31,80,M.red,18)+block(52,80,M.blue,18)+block(73,80,'#e0c23a',18)+P('M10 66q4-20 30-20h16v20z',M.silver)+S('M20 46q2-14 26-10v10',IK,5)+S('M56 62q14 0 12 12',IK,1.6)+B(64,50,30,12,M.walnut,5)+range(7,i=>S(`M${68+i*4} 62v8`,M.brass,2)),
 // a technician's bench with a ski in the vices
 B(2,60,96,8,M.walnut,1)+S('M10 68v28M90 68v28M10 86h80',IK,4)+P('M2 46q46-12 94-2 4 2 0 5-48 0-94 4z',M.red)+B(22,50,12,11,M.gun,1)+B(66,50,12,11,M.gun,1)+person(78,8,M.green)+P('M38 36h18l4 8H36z',M.silver)+S('M42 36q0-8 10-6',IK,3)+block(18,72,M.blue,16)+block(44,72,M.paper,16),
 // the wax truck
 B(4,30,70,54,M.white,4)+P('M74 46h14l9 16v22H74z',M.navy)+P('M78 50h9l6 11H78z',M.sky)+S('M4 66h70',M.red,5)+Tx(39,56,'WAX',17,M.navy)+range(5,i=>S(`M${14+i*12} 30V10`,IK,3))+S('M10 16h60',IK,2)+O(20,86,9,M.black)+O(20,86,3.5,M.silver,1)+O(80,86,9,M.black)+O(80,86,3.5,M.silver,1)+tag(62,44)];
const suitShape='M38 8h24l14 10-5 36-8-2 3-22-4 14 6 52H56l-6-36-6 36H32l6-52-4-14 3 22-8 2-5-36z';
ART.suit=[
 // sweatpants
 P('M30 8h40l6 78H60l-10-50-10 50H24z',M.grey)+N('M58 8h12l6 78H66z')+B(30,8,40,10,M.dgrey,2)+S('M46 14l-3 14M54 14l3 14',M.paper,1.8)+B(23,86,18,9,M.dgrey,3)+B(59,86,18,9,M.dgrey,3),
 // a plain one-piece
 P(suitShape,M.navy)+N('M50 8h12l14 10-5 36-8-2 3-22-4 14 6 52H56l-6-36z')+S('M50 10v36',M.silver,1.5)+B(36,44,28,7,M.black,1),
 // race suit with cut panels
 P(suitShape,M.red)+P('M38 30l24-22 14 10-2 12-26 24-12-10z',M.paper,1)+P('M36 60l14-4 2 12-16 8z',M.black,1)+S('M50 10v30',IK,1.5)+S('M34 86h9M57 86h9',M.paper,3),
 // custom speed suit with a number
 P(suitShape,M.black)+S('M38 10q-2 40-6 86M62 10q2 40 6 86',M.lime,2.5)+B(39,24,22,18,M.paper,2)+Tx(50,38,'27',13)+range(4,i=>range(3,j=>P(`M${40+j*8+(i%2)*4} ${48+i*7}l3 2v4l-3 2-3-2v-4z`,'none',.6)))+S('M26 20l8 10M74 20l-8 10',M.lime,2.5),
 // tested in the wind tunnel
 range(6,i=>S(`M2 ${14+i*15}q20 0 28 ${i<3?-6:6}t40 0 28 0`,M.sky,2.2))+at(14,8,.72,P(suitShape,M.gold)+P('M50 8h12l14 10-5 36-8-2 3-22-4 14 6 52H56l-6-36z',M.black)+S('M50 10v36',M.paper,1.5))+O(10,86,8,M.gun)+S('M10 78v16M2 86h16M4 80l12 12M16 80L4 92',M.silver,1.5)+tag(88,88)];

/* ---------- Team ---------- */
const tee=(x,y,w,c,extra='')=>`<g transform="translate(${x} ${y}) scale(${w/60})">${P('M20 0q10 8 20 0l20 10-7 18-9-4v40H16V24l-9 4-7-18z',c,2)+extra}</g>`;
const wheel=(x,y,r=9)=>O(x,y,r,M.black)+O(x,y,r*.4,M.silver,1);
ART.teamkit=[
 tee(4,40,46,'#c99a3a')+tee(52,50,42,M.green,S('M18 36h24',M.paper,6)),
 // matching shirts
 tee(2,40,48,M.navy,S('M16 30h28',M.paper,7))+tee(50,40,48,M.navy,S('M16 30h28',M.paper,7)),
 // warm-up tracksuits
 [6,52].map(x=>P(`M${x+14} 22h14l12 8-4 34-6-2 1-20v24H${x+11}V42l1 20-6 2-4-34z`,M.red)+P(`M${x+11} 66h20l3 30h-9l-4-22-4 22H${x+8}z`,M.black)+S(`M${x+21} 24v42M${x+4} 32l3 28M${x+38} 32l-3 28`,M.paper,1.8)).join(''),
 // a fitted-out team room
 B(2,12,96,82,'#cfd8dc',2)+range(4,i=>B(8+i*21,18,20,48,M.navy,2)+S(`M${12+i*21} 26h12M${12+i*21} 31h12`,M.sky,1.4)+O(24+i*21,44,1.8,M.silver,0))+B(6,72,88,8,M.beech,2)+S('M14 80v14M86 80v14M50 80v14',IK,3.5)+P('M36 72q14-12 28 0z',M.red),
 // a club house of your own
 P('M8 96V46h84v50z',M.oak)+N('M66 46h26v50H66z')+P('M2 50l48-32 48 32z','#8f2f34')+B(42,66,16,30,M.walnut,1)+range(2,i=>B(16+i*52,58,16,16,M.sky,1)+S(`M${24+i*52} 58v16M${16+i*52} 66h16`))+O(50,40,8,M.paper)+O(50,40,3.5,M.red,1)+S('M50 18V2',IK,2)+P('M50 2h20l-5 5 5 5H50z',M.gold)+tag(86,24)];
ART.travel=[
 // the public bus
 B(4,34,92,52,'#d5a13c',9)+range(4,i=>B(10+i*17,42,14,18,M.sky,2))+B(80,42,12,34,M.sky,2)+S('M4 66h76',IK,1)+Tx(34,77,'42',9)+wheel(24,86)+wheel(74,86),
 // a shared van
 P('M6 84V42q0-8 8-8h50l20 22q10 3 10 12v16z',M.silver)+P('M58 40h5l16 18H58z',M.sky)+B(14,42,18,16,M.sky,2)+B(36,42,18,16,M.sky,2)+S('M34 34v50M56 34v50')+B(6,72,88,6,M.gun,1)+wheel(26,84)+wheel(74,84),
 // van plus a hard rifle case
 P('M2 60V24q0-6 6-6h34l14 16q8 2 8 8v18z',M.blue)+P('M38 23h4l11 13H38z',M.sky)+B(9,24,22,13,M.sky,2)+wheel(17,60,7)+wheel(50,60,7)+P('M18 76h76v20H18z',M.black)+S('M26 80h60M26 92h60',M.dgrey,1.5)+S('M46 76v-7h20v7',IK,3)+B(24,83,14,7,M.red,1,1)+O(56,86,5,M.gold,1)+B(70,82,16,8,M.paper,1,1),
 // a hotel
 B(16,12,68,84,'#c9b99a',2)+P('M10 14h80l-6-9H16z',M.walnut)+range(3,r=>range(4,c=>B(22+c*15,22+r*16,10,11,(r+c)%3?M.sky:'#f0d24a',1,1)))+P('M32 72h36l6 10H26z','#8f2f34')+B(40,82,20,14,M.screen,1)+Tx(50,81,'HOTEL',7,M.paper),
 // a private team coach
 P('M2 36q0-12 12-12h66q18 4 18 30v30H2z',M.navy)+P('M70 30h12q10 4 12 22H70z',M.sky)+range(4,i=>B(8+i*15,32,13,18,M.screen,3))+S('M2 60h96',M.gold,4)+S('M2 68h96',M.paper,2)+wheel(20,85)+wheel(40,85)+wheel(80,85)+Tx(62,80,'TEAM',8,M.paper)+tag(50,12)];
ART.media=[
 ghost('M22 14h56v72H22z')+Tx(50,60,'?',30,'#1c233480'),
 // a jacket sleeve with sewn-on patches
 P('M26 8q30-6 46 14l8 72H40L18 30z',M.navy)+N('M62 12l10 10 8 72H66z')+O(46,32,13,M.paper)+O(46,32,5,M.red,1)+B(40,52,30,17,M.gold,3)+S('M45 58h20M45 63h14',IK,1.4)+P('M48 74h24l-3 14-9 4-9-4z',M.green)+S('M46 32h.1',IK,2),
 // your own web page
 B(10,14,80,58,M.black,4)+B(15,19,70,48,M.paper,1,1)+B(15,19,70,9,M.red,0,1)+O(30,44,9,M.skin,1)+P('M18 62q2-10 12-10t12 10z',M.navy,1)+S('M48 36h30M48 43h24M48 50h28',IK,2)+B(48,55,18,7,M.blue,2,1)+P('M2 72h96l-6 10H8z',M.silver),
 // an agent: suit, phone and contract
 P('M8 96V54q0-18 24-18t24 18v42z',M.gun)+P('M22 38l10 14 10-14z',M.paper)+P('M29 44h6l2 24-5 8-5-8z',M.red)+O(32,22,13,M.skin)+P('M19 20q2-16 16-14t10 16q-12-10-26-2z','#3a2a20')+B(44,18,8,18,M.black,3)+B(60,40,34,46,M.paper,2)+S('M65 50h24M65 57h24M65 64h18')+S('M65 76q6-8 9 0t12-3',M.blue,2),
 // a global sponsor deal: your name in lights
 S('M28 96V70M72 96V70',IK,4)+B(3,10,94,60,M.gold,3)+B(8,15,84,50,M.navy,1)+O(30,30,8,M.skin,1)+P('M16 65q0-26 16-26l24-4 4 6-20 8v16z',M.red)+S('M34 36l40-4',IK,5)+Tx(66,54,'CHASING',9,M.paper)+Tx(66,62,'DOTS',9,M.gold)+[16,40,64,86].map(x=>S(`M${x} 10l4-7`,IK,2)+O(x+5,3,2.5,'#fff3c4',1)).join('')+tag(84,28)];
// The rifle. Every rifle level is its own model, and the other rifle parts sit on the same anchor points:
// butt at x 24, comb from 60 to 116 at y 52, receiver 128 to 236, trigger near 172,84, bore at y 60.
const barrelTube=(x1,x2,h=8,f=M.gun)=>B(x1,60-h/2,x2-x1,h,f,1)+S(`M${x1+3} ${60-h/2+2}H${x2-3}`,HI,1.2);
const airTank=(x1,x2,f,cap=M.black,gauge=true)=>B(x1,69,x2-x1,13,f,6)+S(`M${x1+8} 72.5H${x2-10}`,HI,1.6)+B(x2-9,69,9,13,cap,2)+(gauge?O(x2+3,75.5,4,M.paper,1.2)+S(`M${x2+3} 75.5l2-2`,M.red,1):'');
const plateStripes=(x,y,w)=>range(3,i=>S(`M${x} ${y+i*5}q${w/2} -6 ${w} -2`,'#4a2e1c88',1.6));

/* body: stock and action. finish: the colour you chose, or null. end: where the muzzle falls */
const RIFLEBODY=[
 // 0 hand-me-down: a one-piece beech sporter with tape round the wrist
 f=>({end:338,o:P('M24 54L100 58q14 0 22-6h16v22h100q22 0 34-4v12q-14 8-34 8h-54q-18 0-28 6L134 92q-10 4-16-2l-4-10L28 100q-6 0-5-7z',f||M.beech)
   +N('M28 92L114 74l8 12 16 6q14-10 46-10h54q18 0 32-8v10q-14 8-34 8h-54q-18 0-28 6L134 92q-10 4-16-2l-4-10L28 100z')
   +B(136,50,96,20,M.gun,8)+S('M144 55h80',HI,1.5)+O(226,62,4,M.dgrey)+P('M114 57l14-4 6 30-14 4z','#d8d2c0',1)+S('M117 62l13-4M119 70l13-4M121 78l12-3',M.grey,1)+S('M50 68l12 3M74 78l8-4M198 80l14 1','#3a2414',1.1)}),
 // 1 second-hand match rifle: walnut, a pistol grip and a long side lever for the pump
 f=>({end:346,o:P('M24 52h86l18 2h14v20h126q14 0 14 6v4q-6 6-20 6H190l-10-6h-20l-4 4 6 22q-10 8-24 2l2-26-10-4-20 2L24 98z',f||M.walnut)
   +N('M24 90L110 76l20-2 10 4v8l-10-4-20 2L24 98zM182 85h80q14 0 20-4v3q-6 6-20 6h-72z')
   +B(128,50,110,24,M.gun,5)+S('M136 55h94',HI,1.5)+S('M150 64h94q10 0 14-6',IK,7)+S('M150 64h94q10 0 14-6',M.steel,4)+O(150,64,5,M.steel)+B(252,52,14,8,M.black,3)+range(4,i=>O(140+i*3,96-i*4,.9,IK,0))+range(4,i=>O(147+i*3,97-i*4,.9,IK,0))}),
 // 2 precision match rifle: laminated stock, a separate air tank
 f=>({end:356,o:P('M24 50h62l26 4h30v20h116l6 6-10 8h-64l-10-4h-18l-2 6 8 16-6 6-24-2-4-28-18 0L24 98z',f||M.oak)
   +plateStripes(30,72,70)+plateStripes(130,82,30)+S('M196 80h56M196 85h52','#4a2e1c88',1.6)+N('M24 90L116 75h18v7h-18L24 98z')+N('M134 82h8l8 29-12-1z')+P('M134 106h24l4 6-30-1z',M.black,1)
   +airTank(254,330,M.silver)+B(128,50,108,23,M.silver,4)+S('M136 55h92',HI,2)+B(196,58,26,9,M.screen,2,1)+O(230,62,3,M.red,1)+P('M58 50l14-6h32l8 8z',f||M.beech,1)}),
 // 3 custom barrel: dark walnut, a heavy fluted barrel in red bands
 f=>({end:372,heavy:13,o:P('M24 58l30-6h60l14 2h14v20h100v12H176l-18 2 4 24q-12 8-26 0l-2-30-20-6-60 16-30 0z',f||'#5e3822')
   +N('M24 85h29l61-16 20 7v6l-20-6-60 16H24zM180 80h62v6h-62z')+P('M28 66h50l-46 16z','#e9e7e000',1.2)+S('M28 66h50L32 84',IK,1.2)
   +airTank(246,322,M.gun,M.red)+B(128,51,108,22,M.black,3)+S('M136 56h92',HI,1.5)+B(142,62,44,7,M.red,2,1)+B(236,52,12,16,M.red,2)+range(3,i=>O(240+i*3.4,60,.8,IK,0))}),
 // 4 carbon match rifle: an alloy chassis, a skeleton butt and a carbon sleeve
 f=>({end:366,sleeve:M.weave,o:B(26,58,92,9,M.silver,3)+B(30,84,70,7,M.gun,3)+S('M94 88L122 70',IK,8)+S('M94 88L122 70',M.gun,5)
   +P('M110 52h28v22h-12l-16-6z',M.silver)+P('M136 74h26l-4 8 6 26q-14 8-28 0z',f||M.black)+S('M140 90h18M141 96h19',M.dgrey,1.2)
   +P('M128 50h112v22h-20l-6 6h-48l-8-6h-30z',M.silver)+N('M128 64h112v8h-20l-6 6h-48l-8-6h-30z')+O(146,61,4,M.gun)+O(160,61,4,M.gun)+S('M174 56h56',IK,2,'7 4')
   +P('M220 72h56l-4 9h-46z',f||M.gun)+airTank(268,338,M.weave,M.silver)}),
 // 5 factory team: blue anodised side plates and a flat rail forend
 f=>{const c=f||M.blue;return{end:368,o:P('M24 52h80l20 0h112v22h50v10h-92l-12-4h-20l-4 4 8 22-8 6-24 0-6-32-20 0L24 100z',c)
   +P('M38 60h48L74 72H38z','#1c233400',1.4)+O(52,80,7,M.screen)+P('M92 62h18l-4 10H86z',M.screen,1.2)+N('M24 90l84-14 20 0 6 32 24 0-8 4-18-2-6-32-20 0L24 100z')
   +B(196,84,88,5,M.black,1)+B(268,88,10,12,M.black,2)+B(128,50,108,20,M.silver,3)+S('M136 55h92',HI,2)+Tx(176,66,'R.C. TEAM',8,c)+airTank(264,348,M.silver,c)+B(188,72,30,8,M.gun,2,1)}},
 // 6 olympic spec: a sculpted red chassis, hand rest and muzzle brake
 f=>{const c=f||M.red;return{end:366,brake:1,o:S('M26 76q40-22 98-12',IK,13)+S('M26 76q40-22 98-12',c,10)+P('M24 90q44 0 92-16l10 8q-48 24-102 20z',c)+N('M24 98q44 2 100-18l2 2q-48 24-102 20z')
   +P('M112 50h30v26l-22 4-10-14z',c)+P('M138 72h28l-6 10 10 22q-6 12-20 6l-14 4-2-8z',M.black)+P('M128 110h34l-2 5h-34z',M.silver)
   +P('M124 48h116l8 10v14l-30 4-14 8h-30l-10-8h-40z',c)+N('M124 66h124v6l-30 4-14 8h-30l-10-8h-40z')+O(148,60,5,M.silver)+S('M166 56h60',M.paper,2,'2 4')
   +P('M222 82h46l8 12q-22 10-48 2z',M.black)+S('M232 88h30',M.dgrey,1.5)+airTank(250,344,M.black,c)}},
 // 7 hand-built one-off: a carved thumbhole stock bound in titanium
 f=>{const c=f||'#8a4f2c';return{end:370,o:P('M22 54q40-16 96-2 14 4 28 2h88q30 2 44 16-14 16-46 14l-48 2q-12 2-8 16t-8 18q-16 8-28-4-10-16-26-14Q80 80 30 104q-12 0-8-14 8-10 2-22-4-6-2-14z',c)
   +P('M108 68q16-8 24 4 4 14-8 16-16-2-16-20z',M.screen,1.2)+plateStripes(34,66,60)+plateStripes(190,78,80)+N('M30 104Q74 80 108 90l-4-9Q70 76 30 96z')
   +S('M24 58q40-14 94 0M236 58q26 0 38 12',M.silver,3)+airTank(262,336,M.silver,M.gun)+P('M130 50h106v18H144z',M.silver)+N('M140 62h96v6h-92z')+S('M148 56h80',HI,2)+range(3,i=>O(160+i*22,62,2,M.gun,1))}},
 // 8 world champion: black carbon with a gold action
 f=>({end:370,brake:1,sleeve:M.weave,o:P('M24 50h58q14 0 20 4h40v20l96 2q22 0 30 6l-8 8h-78l-12-4h-14l-4 6 8 20q-12 10-30 2l-4-30-22-4-58 22-22-2z',f||M.weave)
   +P('M36 62h52L50 82H36z',M.screen,1.2)+S('M24 50h58q14 0 20 4h40M24 100h22l58-22',M.gold,3)+B(128,49,108,23,M.gold,4)+S('M136 54h92',HI,2.5)+Tx(182,66,'WORLD CHAMPION',7.5,IK)
   +airTank(246,346,M.black,M.gold)+S('M262 69v13M270 69v13',M.gold,2.5)+range(4,i=>E(212+i*8,82,4,2,M.gold,.8))+P('M132 110h30l-3 6h-26z',M.gold)})];

/* parts: each entry is what that level adds or replaces */
const BUTT=[
 B(16,50,9,50,M.black,3),
 B(10,54,10,42,M.gun,3)+S('M20 64h8M20 86h8',IK,5)+S('M20 64h8M20 86h8',M.silver,2.5)+O(15,62,2,M.silver,1)+O(15,88,2,M.silver,1),
 P('M24 50H14q-12 2-12 12 6-6 14-2v34q-8 2-12 12 14 6 20-4z',M.gun)+O(19,70,2,M.silver,1)+O(19,84,2,M.silver,1),
 P('M24 48H12Q0 48 0 64q7-10 14-4v30q-6 16-10 14 10 16 20 0V48z',M.silver)+range(4,i=>O(19,58+i*11,2.6,M.screen,1))+S('M4 104q8 8 18 2',IK,2),
 P('M26 46q-18-6-24 16 10-10 14 0-8 16 0 34-8 4-12 16 20 8 24-12-6-24-2-54z',M.gold)+S('M14 64q-6 14 2 28',M.walnut,2)+tag(9,44)];
const CHEEK=[
 '',
 S('M70 52v-7M106 52v-7',IK,4)+P('M62 40h54l4 8H62z',M.black),
 S('M70 52v-12M106 52v-12',IK,5)+S('M70 52v-12M106 52v-12',M.silver,2.5)+P('M58 30q30-8 62 2l-2 10H60z',M.gun)+O(70,50,3.5,M.silver,1)+O(106,50,3.5,M.silver,1)+B(128,106,32,6,M.gun,2),
 S('M76 52l4-12M104 52v-12',IK,5)+P('M56 36q34-18 66-2-6 12-16 10-20-8-50 0z',M.weave)+B(128,106,32,6,M.weave,2),
 S('M74 52v-10M106 52v-10',IK,4)+P('M54 40q6-16 30-8t38-4q4 16-18 16-28-6-50 4z',M.leather)+S('M60 40q18-10 40-2t20-3',M.cream,1,'3 2')+P('M126 104q18 8 38-2l2 8q-22 14-40 2z',M.leather)+P('M138 76q14 2 20 10l-6 14-12-2z','#b0672fcc',1),
 S('M72 52v-12M108 52v-12',IK,5)+S('M72 52v-12M108 52v-12',M.gold,2.5)+P('M52 38q10-20 30-8 10 6 22-4t22 2q0 18-20 16-26-10-54 4z',M.gold)+S('M62 36q10-8 18 0t18 0 16-4',M.walnut,1.4)+P('M126 104q18 10 40-2l2 8q-22 14-42 2z',M.gold)+tag(88,16)];
const TRIG=[
 S('M160 74v12q0 6 8 6h12q8 0 8-8V74',IK,4)+S('M174 74q-4 8 1 14',IK,3.5),
 S('M160 74v13q0 7 9 7h12q9 0 9-9V74',IK,4)+S('M160 74v13q0 7 9 7h12q9 0 9-9V74',M.gun,2)+S('M175 74q-7 9 1 15',IK,6)+S('M175 74q-7 9 1 15',M.silver,3.5),
 S('M158 74v15q0 7 10 7h14q10 0 10-10V74',IK,4)+S('M174 72v10',IK,6)+S('M174 72v10',M.silver,3.5)+P('M168 80h12l-2 11h-8z',M.silver,1.2)+O(174,85,1.3,IK,0)+O(186,78,2,M.brass,1),
 S('M158 74v15q0 7 10 7h14q10 0 10-10V74',IK,5)+S('M174 74q-6 8 0 15',IK,6)+S('M174 74q-6 8 0 15',M.orange,3.5)+B(190,74,24,12,M.black,3)+O(208,80,2.4,M.lime,1)+S('M190 82q-8 4-12-2',M.red,1.6),
 S('M156 74q0 24 18 24t20-24',IK,3)+S('M156 74q0 24 18 24t20-24',M.silver,1)+S('M174 74v14l-4 3',IK,3.5)+S('M174 74v14l-4 3',M.silver,1.5)+range(3,i=>O(162+i*12,93-(i===1?-4:0),1.6,M.silver,1)),
 S('M158 74v15q0 7 10 7h14q10 0 10-10V74',IK,5)+S('M158 74v15q0 7 10 7h14q10 0 10-10V74',M.gold,3)+S('M174 74q-7 8 1 16',IK,5)+S('M174 74q-7 8 1 16',M.gold,2.8)+O(174,73,3,M.paper,1)+tag(202,96)];
/* sights: a rear sight on the action and a front sight near the muzzle, x = where the front sits */
const SIGHTS=[
 x=>B(154,44,10,7,M.black,1)+S(`M${x+6} 56v-10`,IK,3)+O(x+6,43,3,M.black,1),
 x=>B(150,46,22,5,M.black,1)+O(157,38,9,M.black)+O(157,38,3,M.screen,1)+B(x-2,50,14,6,M.black,1)+O(x+5,42,9,'none',3),
 x=>B(146,45,34,6,M.gun,1)+B(148,28,22,18,M.black,4)+O(146,37,6,M.black)+B(170,32,9,8,M.silver,2,1)+B(157,21,7,8,M.silver,2,1)+B(x-4,49,18,7,M.gun,1)+B(x-6,31,22,18,M.black,8)+O(x+5,40,6,M.sky,1),
 x=>B(146,45,34,6,M.gun,1)+B(148,28,24,18,M.black,4)+range(3,i=>B(128+i*7,28,6,18,[M.orange,'#e0c23a',M.sky][i],2,1.2))+B(170,30,10,14,M.silver,3)+B(154,20,10,8,M.silver,2,1)+B(x-4,49,18,7,M.gun,1)+B(x-8,30,26,19,M.black,9)+O(x+5,39.5,7,'#d98a3a',1)+S(`M${x+5} 30v-5`,IK,2),
 x=>B(146,43,40,8,M.silver,2)+B(150,20,28,22,M.black,5)+O(147,31,8,M.gun)+O(147,31,3,M.screen,1)+B(178,24,10,11,M.silver,3)+B(158,12,9,8,M.orange,2,1)+P(`M${x-6} 56l4-14h16l4 14z`,M.silver)+B(x-12,18,34,26,M.black,12)+O(x+5,31,8,M.sky)+O(x+5,31,2.5,'none',1),
 x=>S('M186 30H'+(x-10),IK,3,'9 6')+B(146,43,40,8,M.gun,2)+B(150,20,30,22,M.navy,5)+O(146,31,8,M.black)+B(180,24,9,12,M.silver,3)+B(x-10,48,30,8,M.gun,2)+B(x-14,22,38,26,M.navy,6)+O(x+5,35,8,M.sky)+B(x-6,13,22,9,M.lime,4)+O(x+5,17.5,2.4,M.paper,1),
 x=>B(146,43,44,8,M.gold,2)+B(144,18,44,24,M.black,11)+B(150,18,8,24,M.gold,1,1)+B(170,18,8,24,M.gold,1,1)+O(146,30,9,M.gold)+O(146,30,4,M.screen,1)+P(`M${x-8} 56l4-16h20l4 16z`,M.gold)+B(x-18,12,46,30,M.black,14)+O(x+5,27,11,M.gold)+O(x+5,27,7,M.sky,1)+B(x-8,4,26,8,M.lime,4)+O(x+5,8,2,M.paper,1)+tag(x+36,20)];
/* barrel work, drawn from the muzzle end */
const BARREL=[
 ()=>'',
 x=>S(`M248 57.5H${x-8}`,'#ffffffcc',1.8)+B(x-6,54,8,12,M.silver,1),
 x=>range(4,i=>B(278+i*15,54,7,12,'#4f7fb0',1,1))+B(x-6,54,8,12,'#4f7fb0',1),
 x=>B(x-2,51,24,18,M.black,4)+range(4,i=>S(`M${x+3+i*4.5} 52v16`,M.dgrey,1.4))+B(x+22,55,6,10,M.silver,1),
 x=>B(x-6,50,30,20,M.gold,4)+range(5,i=>S(`M${x+i*4.5-1} 52v16`,M.walnut,1.4))+B(x+24,54,8,12,M.black,1)+range(3,i=>B(268+i*20,55,5,10,M.gold,1,1))+tag(x+12,84)];
const SLING=[
 '',
 S('M64 98Q150 138 262 84',IK,9)+S('M64 98Q150 138 262 84',M.green,6)+B(258,80,8,8,M.silver,2,1),
 S('M64 98Q150 138 262 84',IK,9)+S('M64 98Q150 138 262 84',M.leather,6)+S('M64 98Q150 138 262 84',M.cream,.9,'4 4')+B(150,111,16,13,M.brass,2)+B(154,114,8,7,M.leather,0,1),
 S('M148 116Q215 112 262 84',IK,9)+S('M148 116Q215 112 262 84',M.navy,6)+P('M118 104q22-10 34 2l-4 16q-18 6-32-4z',M.navy)+S('M124 108l24 6',M.silver,2)+B(196,104,12,10,M.silver,2),
 S('M148 116Q215 112 262 84',IK,9)+S('M148 116Q215 112 262 84',M.paper,6)+S('M148 116Q215 112 262 84',M.gold,1.4,'5 4')+P('M118 104q22-10 34 2l-4 16q-18 6-32-4z',M.paper)+S('M120 108l30 6M122 116l24 4',M.gold,2)+tag(106,114)];

const lvOf=(L,n)=>L[Math.min(n|0,L.length-1)];
// bare: on the shooter and on the rack, without the trophy stars and lettering that belong to shop pictures
function rifleArt(g,finish,bare){
 const lv=id=>g[id]|0,m=lvOf(RIFLEBODY,lv('rifle'))(finish&&finish[0]),end=m.end,h=m.heavy||8,muzzle=end+(m.brake?4:0);
 let o=barrelTube(232,end,h,lv('rifle')<2?M.gun:M.black);
 if(m.sleeve)o+=B(262,52,end-286,16,m.sleeve,4)+S(`M266 55h${end-296}`,HI,1.5);
 if(lv('rifle')===3)o+=range(6,i=>S(`M${270+i*13} 56h9`,M.dgrey,1.6));
 if(m.brake)o+=B(end-4,52,18,16,M.silver,2)+range(3,i=>S(`M${end+i*4.5} 54v12`,IK,1.6));
 o+=m.o+lvOf(BUTT,lv('butt'))+lvOf(CHEEK,lv('stock'))+lvOf(BARREL,lv('barrel'))(muzzle)+lvOf(TRIG,lv('trigger'))+lvOf(SIGHTS,lv('sights'))(end-30)+lvOf(SLING,lv('sling'));
 return bare?o.replace(/<path data-tag[^>]*>|<text[^>]*>[^<]*<\/text>/g,''):o}
const RIFLEPARTS=['rifle','trigger','stock','sights','barrel','butt','sling'];
// what part of the drawing each shop picture shows
const RIFLEVIEW={rifle:[4,16,396,104],trigger:[142,60,80,48],stock:[50,8,122,104],butt:[-10,32,66,88],sights:[124,0,268,66],barrel:[238,30,160,66],sling:[50,72,226,58]};

/* ---------- Position gear: a support for each of the four ---------- */
const foreEnd=(y,f)=>P(`M6 ${y}h88v12q-2 6-10 6H16q-10 0-10-10z`,f)+S(`M14 ${y+6}h68`,HI,1.6);
const rail=(y,f=M.gun)=>B(6,y,88,8,f,2);
ART.palm=[
 // a bare fore-end
 rail(50)+foreEnd(58,M.beech)+ghost('M38 80h24v14H38z'),
 // a hand stop on a plain rail
 rail(44)+foreEnd(52,M.beech)+S('M16 72h68',M.steel,4)+P('M38 72h14v14q0 8-7 8t-7-8z',M.black)+O(45,78,2.6,M.silver,1),
 // rail and adjustable stop
 rail(40)+B(6,48,88,10,M.blue,2)+B(8,60,84,9,M.silver,2)+range(9,i=>B(12+i*9,62,4,5,M.gun,1,1))+P('M52 69h16l4 18q-4 9-12 9t-12-9z',M.black)+O(60,80,6,M.brass)+range(3,i=>S(`M${57+i*3} 76v8`,M.walnut,1)),
 // anatomic wood, shaped to a hand
 rail(36)+P('M10 43h80v10q-6 4-16 6l-4 22q-14 16-34 6-12-8-10-22l-16-10z',M.walnut)+N('M56 62q10 2 14-1l-4 22q-10 12-22 9 14-8 12-30z')+S('M34 66q10 6 22 2M33 74q10 6 22 1M36 82q8 4 16 0',M.leather,1.6)+S('M18 48h62',HI,2),
 // machined, with gold adjusters
 B(4,34,92,7,M.black,2)+P('M8 41h84l-6 22H14z',M.silver)+range(5,i=>O(22+i*14,52,4,M.screen,1))+B(12,63,76,8,M.gun,2)+P('M30 71h16l3 16q-3 8-11 8t-11-8z',M.black)+P('M58 71h14v18q-7 6-14 0z',M.red)+O(38,82,4,M.gold)+O(65,80,4,M.gold)+tag(84,82)];
ART.roll=(()=>{const tube=(x,y,w,h,f,end)=>B(x,y,w,h,f,h/2)+E(x+4,y+h/2,h/4,h/2,end);return [
 // a towel, rolled up
 tube(12,68,76,24,M.white,M.cream)+S('M18 74q5 6 0 12',M.grey,1.4)+S('M24 70q26 9 58 0',M.grey,1.4),
 // stitched canvas
 tube(16,64,68,30,M.canvas,M.dcanvas)+S('M36 66v26M64 66v26',M.dcanvas,1.6,'3 3')+N('M22 86h58q-2 6-10 8H30z'),
 // a match roll, strapped
 tube(12,60,76,34,M.blue,M.navy)+B(42,58,16,38,M.leather,2)+B(44,70,12,10,M.silver,1)+S('M26 66h12M62 66h16',HI,2.4),
 // air filled, with a bulb to trim it
 tube(8,62,68,32,M.black,M.gun)+range(3,i=>S(`M${28+i*14} 64v28`,M.dgrey,1.6))+B(74,72,10,8,M.brass,1)+S('M84 76q12 0 10-16-2-10-8-14',IK,3)+E(83,40,9,11,M.red),
 // champion's cork, on a carry strap
 S('M20 60q30-32 60 0',M.leather,4)+tube(10,58,80,36,'#c9a06a',M.leather)+range(14,i=>O(28+(i*17)%52,64+(i*11)%24,1.6,'#9c7443',0))+B(42,58,18,36,M.red,0,1.2)+tag(51,76)]})();
const shoe=(x,y,f)=>P(`M${x} ${y}h14v24l8 9q2 8-8 8-12 0-14-10z`,f);
ART.stance=[
 // socks on lino
 B(8,82,84,12,M.cream,2)+S('M36 82v12M64 82v12',M.grey,1)+shoe(22,42,M.white)+shoe(56,40,M.grey)+S('M22 48h14M56 46h14',M.red,2.4),
 // a mat with your feet marked
 P('M6 92l12-36h64l12 36z',M.dgrey)+N('M10 86h80l4 6H6z')+P('M32 62q8-2 8 8t-4 16q-8 2-10-6t6-18z',M.lime,1)+P('M66 62q-8-2-8 8t4 16q8 2 10-6t-6-18z',M.lime,1)+S('M50 58v30',M.paper,1.6,'3 3'),
 // a balance beam with a level
 B(8,56,84,12,M.beech,3)+S('M14 62h72',M.walnut,1)+P('M18 68l-8 26h9l6-26z',M.gun)+P('M82 68l8 26h-9l-6-26z',M.gun)+B(36,42,28,12,M.lime,3)+O(50,48,4,M.paper,1)+S('M46 42v12M54 42v12',IK,1),
 // pressure plates and their screen
 B(6,74,40,18,M.black,4)+B(54,74,40,18,M.black,4)+E(26,83,12,6,M.red,1)+E(26,83,6,3,M.orange,0)+E(74,83,12,6,M.red,1)+E(74,83,6,3,M.orange,0)+S('M26 74q0-14 22-14M74 74q0-14-22-14M50 60v-8',IK,2)+B(24,16,52,36,M.gun,3)+B(28,20,44,28,M.screen,1,1)+E(40,34,6,10,M.green,0)+E(60,34,6,10,M.green,0)+O(42,32,2,M.lime,0)+O(58,36,2,M.lime,0),
 // a capture frame over a force deck
 S('M14 94V18h72v76',IK,6)+S('M14 94V18h72v76',M.silver,3)+B(8,11,14,11,M.black,2)+B(78,11,14,11,M.black,2)+B(43,9,14,11,M.black,2)+O(15,16,2.6,M.red,1)+O(85,16,2.6,M.red,1)+O(50,14,2.6,M.red,1)+S('M45 62l-4 24M55 62l4 24',IK,5)+person(50,36,M.navy)+O(50,52,2.6,M.lime,0)+O(42,76,2.6,M.lime,0)+O(58,76,2.6,M.lime,0)+B(24,86,52,8,M.black,2)+tag(76,72)];
const paperCard=(x,y,r)=>B(x-r-3,y-r-3,r*2+6,r*2+6,M.paper,1)+O(x,y,r,M.screen,1)+O(x,y,r*.3,M.orange,0);
ART.mover=[
 // a tin swinging on a string
 S('M20 10h60',IK,3)+S('M50 10l12 50',M.grey,1.6)+P('M52 58l20-6 6 24-20 6z',M.steel)+N('M67 54l5-2 6 24-6 2z')+S('M56 68l18-5',M.red,3)+S('M32 90q16 8 34 0',IK,1.2,'3 4'),
 // a clockwork trolley on rails
 S('M4 90h92',IK,3)+B(30,66,40,15,M.green,3)+wheel(39,83,7)+wheel(61,83,7)+paperCard(50,45,11)+S('M50 60v6',IK,3)+S('M30 72H20',IK,3)+O(17,72,5,M.brass)+S('M17 68v8',IK,2),
 // a motor lane with a running card
 B(4,72,92,8,M.gun,2)+S('M10 80v14M90 80v14',IK,4)+B(6,56,20,16,M.red,3)+O(16,64,3.4,M.paper,1)+paperCard(49,48,11)+S('M68 50h20l-7-6M88 50l-7 6',IK,3)+S('M26 66q12 0 14-6',IK,2),
 // a curved track and a speed console
 S('M6 86q44-24 88 0',IK,9)+S('M6 86q44-24 88 0',M.steel,4)+paperCard(72,40,9)+S('M72 52v16',IK,3)+B(8,34,38,36,M.black,4)+O(27,49,10,M.paper)+S('M27 49l7-6',M.red,2)+range(3,i=>O(17+i*10,64,2.5,M.lime,0)),
 // an indoor range with its own screen
 B(4,14,92,70,M.black,4)+B(10,20,80,46,M.screen,2,1)+S('M14 44h72',M.dgrey,1,'4 4')+O(34,42,12,M.paper,1)+O(34,42,7,M.orange,0)+O(34,42,2.4,IK,0)+S('M52 42h26l-7-6M78 42l-7 6',M.lime,2.6)+B(10,70,80,8,M.gold,2)+S('M16 84v10M84 84v10',IK,4)+tag(82,28)];
/* ---------- Signature sets: the last three pieces on each shelf ---------- */
const sealed=c=>P('M14 46h72v48H14z',M.black)+B(14,58,72,10,c,0,1.2)+B(42,62,16,13,M.brass,2,1.2)+S('M46 62v-4a4 4 0 0 1 8 0v4',IK,1.8)+O(50,68,2,IK,0);
ART.sig_rifle=[sealed(M.red),
 // a tuned bloop tube on a stand
 B(4,54,70,16,M.black,7)+S('M10 57h52',HI,2)+range(6,i=>S(`M${16+i*8} 58v11`,M.dgrey,1.4))+B(68,50,26,24,M.gun,12)+O(81,62,7,M.screen,1)+O(81,62,2,M.gold,0)+B(18,70,8,24,M.walnut,1)+B(54,70,8,24,M.walnut,1),
 // damper weights along a barrel
 B(4,58,92,9,M.steel,2)+range(3,i=>B(18+i*25,46,15,33,M.gun,4)+B(22+i*25,50,7,25,M.brass,1,1))+S('M8 88q6-10 12 0t12 0 12 0 12 0 12 0 12 0 12 0',M.red,2),
 // an engraved receiver, cased
 P('M8 40l6-22h72l6 22z',M.walnut)+Tx(50,33,'1 OF 1',9,M.gold)+B(6,40,88,54,M.walnut,4)+B(12,46,76,42,M.red,3,1)+P('M18 56h58l8 9v12H18z',M.silver)+S('M24 66q6-9 10 0t10 0 10 0 10 0',M.gold,1.8)+S('M28 73q4 4 8 0t8 0 8 0 8 0',M.gun,1)];
ART.sig_ammo=[sealed(M.orange),
 // lots kept cold
 B(28,26,44,68,M.sky,12)+B(36,13,28,15,M.gun,4)+B(28,50,44,24,M.paper,0,1)+S('M50 53v18M43 57l14 10M57 57l-14 10',M.blue,2)+S('M35 34v12',HI,3)+S('M18 40q-6 6 0 12M82 40q6 6 0 12',M.sky,2.4),
 // weighed one by one
 B(12,70,76,24,M.paper,5)+B(20,76,38,13,M.screen,2,1)+Tx(39,86,'0.5340',9,M.lime)+O(73,82,6,M.red)+S('M50 70V56',IK,5)+E(50,54,30,6,M.silver)+pelletAt(41,47)+pelletAt(52,45)+pelletAt(61,48)+S('M16 54V30q0-8 8-8h52q8 0 8 8v24',M.sky,2),
 // your own die, in a press
 B(10,82,80,12,M.gun,3)+B(20,22,11,60,M.black,2)+B(69,22,11,60,M.black,2)+B(16,13,68,13,M.red,3)+B(44,26,12,22,M.silver,1)+P('M40 48h20l-6 11h-8z',M.brass)+B(38,70,24,12,M.gold,1)+range(3,i=>pelletAt(43+i*7,65))+S('M80 18q16 6 12 26',IK,3)+O(92,47,5,M.black)];
ART.sig_clothing=[sealed('#e8a913'),
 // a cooling vest, plumbed
 P('M30 12l10 4q10 10 20 0l10-4 14 18-10 8v56H26V38l-10-8z',M.sky)+S('M34 44q16 8 32 0M34 58q16 8 32 0M34 72q16 8 32 0',M.blue,3.4)+S('M50 28v64',M.paper,2)+B(43,82,14,9,M.black,2),
 // a support harness
 P('M28 8h44l5 14H23z',M.black)+S('M34 22L66 76M66 22L34 76',IK,11)+S('M34 22L66 76M66 22L34 76',M.red,6)+B(20,74,60,18,M.black,4)+B(42,42,16,13,M.silver,2)+B(43,76,14,13,M.gold,2)+S('M26 80h10M64 80h10',M.paper,2),
 // cut from a scan of you
 P('M38 10h24l14 12-6 30-8-2 2-20-4 16 6 48H56l-6-36-6 36H32l8-48-4-16 2 20-8 2-6-30z',M.navy)+S('M38 28h24M37 40h26M38 52h24M38 64h24M40 76h8M52 76h9M44 12v80M56 12v80',M.lime,.8)+S('M10 22v72M90 22v72',M.silver,2.4)+O(10,20,4,M.red)+O(90,20,4,M.red)+S('M14 22l18 8M86 22l-18 8',M.lime,1,'3 3')];
ART.sig_protection=[sealed(M.green),
 // a polarised wraparound shield
 P('M8 38q42-18 84 0v20q-4 20-24 18-14-2-18-14-4 12-18 14-20 2-24-18z',M.orange)+N('M58 36q20 2 34 8v14q-4 20-24 18z')+S('M16 43q34-12 68 0',HI,2.8)+S('M8 40l-4 22M92 40l4 22',IK,4)+B(43,29,14,11,M.black,2),
 // a lens that changes with the light
 O(52,58,31,M.sky)+P('M52 27a31 31 0 0 1 0 62z',M.navy,0)+S('M52 27a31 31 0 1 0 .1 0',IK,3)+O(22,24,9,M.gold)+S('M22 9v5M8 24h5M12 14l4 4M32 14l-4 4',M.gold,2.4)+P('M70 22q4-10 14-4 10-2 10 8H68q-5-4 2-4z',M.grey)+S('M36 46q8-10 18-10',HI,3),
 // a silent studio headset
 S('M22 56q0-44 28-44t28 44',IK,13)+S('M22 56q0-44 28-44t28 44',M.black,8)+S('M32 24q18-12 36 0',M.gold,2)+B(7,48,25,42,M.black,11)+B(68,48,25,42,M.black,11)+E(19,69,6,13,M.gold)+E(81,69,6,13,M.gold)+S('M84 86q-8 12-24 8',IK,3)+E(56,93,7,4,M.dgrey)];
ART.sig_resting=[sealed('#1c74b0'),
 // a cold plunge
 P('M10 52h80l-8 42H18z',M.walnut)+S('M13 66h74M16 82h68',M.gun,3.4)+E(50,52,40,10,M.sky)+range(5,i=>B(22+i*12,45+(i%2)*5,10,9,M.white,1,1))+S('M30 30q-5-8 2-14M50 27q-5-8 2-14M70 30q-5-8 2-14',M.sky,2.6),
 // a red light room
 B(22,6,56,66,M.black,5)+range(5,r=>range(4,c=>O(31+c*13,16+r*11.5,4,M.red,1)))+N('M22 72h56l14 20H8z','#ff5a4a40')+B(10,78,80,8,M.beech,3)+S('M18 86v8M82 86v8',IK,4),
 // a recovery pod
 P('M8 74q0-22 42-22t42 22v10q0 10-10 10H18q-10 0-10-10z',M.white)+P('M14 52q4-38 48-40 26 2 30 26l-10 4q-4-18-22-18-28 2-34 32z',M.sky)+E(50,70,29,8,M.blue)+O(81,82,3.4,M.lime,0)+B(16,79,22,8,M.gun,2,1)+S('M20 83h6l3-3 4 5 3-2',M.lime,1.2)];
ART.sig_practice=[sealed('#14213d'),
 // a laser trainer
 B(70,16,26,42,M.paper,3)+O(83,37,10,M.screen,1)+S('M40 61L80 38',M.red,1.8,'4 3')+O(81,37,2.6,M.red,0)+B(6,54,36,15,M.gun,5)+S('M12 58h18',HI,2)+P('M20 69h12l-4 20h-9z',M.black)+S('M73 58v36M93 58v36',IK,3),
 // sensors, a screen and the rifle they watch
 S('M8 24h84',IK,7)+O(24,24,6,M.orange)+O(52,24,6,M.orange)+O(80,24,6,M.orange)+S('M24 30l8 18M52 30v14M80 30l-8 18',M.orange,1.2,'2 2')+B(22,44,56,42,M.black,3)+B(26,48,48,34,M.screen,1,1)+S('M30 74l8-16 8 10 8-18 8 14 8-6',M.lime,2.2)+P('M18 86h64l8 8H10z',M.silver),
 // your own centre
 P('M6 42l44-32 44 32z',M.red)+B(10,42,80,52,M.paper,2)+Tx(50,39,'10 / 50',10,M.paper)+range(3,i=>B(16+i*25,50,18,30,M.screen,1,1)+O(25+i*25,64,6,M.paper,1)+O(25+i*25,64,2.2,M.orange,0))+B(10,84,80,10,M.gun,1)];
ART.sig_mind=[sealed('#7b4f9e'),
 // a float tank
 P('M6 62q6-34 44-36t44 36v22q0 10-10 10H16q-10 0-10-10z',M.navy)+E(50,66,36,12,M.sky)+P('M14 60q8-26 36-28 28 2 36 28-18-10-36-10t-36 10z',M.blue)+O(31,66,5,M.skin,1)+S('M40 68q8-3 14 0t14 0',M.paper,1.6)+S('M18 40q-6-6-2-14M84 40q6-6 2-14',M.sky,2),
 // a headset that reads you back
 O(40,44,24,M.skin)+S('M16 42q0-28 24-28t24 28',IK,8)+S('M16 42q0-28 24-28t24 28',M.silver,4.4)+O(20,28,5,M.red)+O(40,15,5,M.red)+O(60,28,5,M.red)+P('M24 68h32l6 26H18z',M.navy)+B(58,60,38,26,M.screen,3)+S('M62 74h6l3-8 5 15 4-10 3 3h8',M.lime,1.8),
 // people whose job is you
 person(22,26,M.red)+person(78,26,M.green)+person(50,16,M.navy)+B(36,50,28,36,M.paper,2)+S('M42 60h16M42 68h16M42 76h10',IK,1.8)+B(44,46,12,7,M.brass,1)+B(8,86,84,8,M.walnut,2)];
ART.sig_skiing=[sealed('#3aa6b9'),
 // a roller track with a slope on it
 P('M4 94L96 56v38z',M.gun)+S('M4 92L96 54',M.orange,4)+P('M36 66l36-14 3 6-36 14z',M.black)+wheel(39,74,5)+wheel(72,60,5)+P('M50 56l14-6 5 9-14 5z',M.red)+P('M6 42l15-26 10 15 7-9 14 20z',M.sky)+P('M16 25l5-9 5 8z',M.paper),
 // a boot moulded to you
 P('M28 12h26v42l24 10q8 6 4 18H28z',M.black)+B(28,28,26,9,M.red,0,1.2)+S('M33 44l15 6M33 55l15 6',M.silver,2.4)+B(20,82,68,8,M.silver,2)+S('M54 90v5',IK,7)+P('M66 26q18 0 18 16t-12 10l-8-8z',M.white)+S('M71 34q7 2 7 10',M.grey,1.6),
 // snow whenever you want it
 P('M12 38l36 9-5 23-35-4z',M.orange)+E(10,52,6,14,M.black)+S('M28 68l-9 26M36 70l11 24',IK,4)+O(47,59,10,M.gun)+range(12,i=>O(60+(i*13)%34,26+(i*17)%48,2+(i%3),M.white,1))+P('M50 88q22-14 46 0v6H50z',M.white)];
ART.sig_team=[sealed('#8c5a2b'),
 // the club's own minibus
 P('M6 34q0-8 8-8h58q8 0 12 8l10 20v26H6z',M.blue)+range(3,i=>B(13+i*20,33,16,17,M.sky,2,1))+P('M73 33h7l8 17H73z',M.sky,1)+B(6,57,88,7,M.red,0,1)+B(6,64,88,4,M.gold,0,1)+wheel(24,82,11)+wheel(74,82,11)+O(94,70,3,M.gold,1),
 // a cabinet that keeps filling
 B(6,10,88,84,M.walnut,4)+B(12,16,76,72,'#cfe6f2',2,1)+S('M12 41h76M12 65h76',M.walnut,3)+range(3,i=>P(`M${20+i*24} 21h14q0 11-7 11t-7-11z`,M.gold)+B(25+i*24,32,4,8,M.gold,0,1))+range(3,i=>P(`M${20+i*24} 46h14q0 11-7 11t-7-11z`,[M.silver,M.gold,M.silver][i])+B(25+i*24,57,4,7,M.gun,0,1))+range(3,i=>S(`M${24+i*24} 68l3 6 3-6`,M.red,2.4)+O(27+i*24,79,7,[M.gold,M.silver,M.brass][i]))+S('M16 20l16 16',HI,3),
 // a wing for the juniors
 B(8,38,84,56,M.cream,2)+P('M4 40l46-22 46 22z',M.navy)+S('M50 18V4',IK,2)+P('M50 5h22l-5 6 5 6H50z',M.red)+range(4,i=>B(15+i*19,46,12,14,M.screen,1,1))+B(42,68,16,26,M.walnut,2)+person(23,66,M.red)+person(77,66,M.green)];

return {ART,rifleArt,RIFLEPARTS,RIFLEVIEW}})();
