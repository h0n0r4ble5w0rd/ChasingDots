// The people: your shooter at the line, and the faces of everyone else. Flat tones, one hard shadow on the side
// toward the target, a fine ink line. Every level of jacket, trousers, boots, glove and headgear is drawn differently.
const {figure,portrait,bust}=(()=>{
const IK='#1c2334',SH='#00000030';
const P=(d,f,w=2.4)=>`<path d="${d}" fill="${f}" stroke="${IK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const N=(d,f=SH)=>`<path d="${d}" fill="${f}"/>`;
const S=(d,c=IK,w=2,dash)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
const B=(x,y,w,h,f,r=3,sw=2.4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${IK}" stroke-width="${sw}"/>`;
const O=(x,y,r,f,sw=2.4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${IK}" stroke-width="${sw}"/>`;
const E=(x,y,rx,ry,f,sw=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${IK}" stroke-width="${sw}"/>`;
// a sleeve or a leg drawn as a thick stroke with an ink edge and a shadow along one side
const limb=(d,w,c,shift=7)=>S(d,IK,w+4.8)+S(d,c,w)+`<g transform="translate(${shift} 2)">${S(d,SH,w*.34)}</g>`;

/* what each level looks like: main colour, second colour, trim */
const JACKET=[null,['#a9946e','#877250','#80502f'],['#336c9e','#2c4670','#2a303a'],['#a4343c','#2a303a','#d3d8dc'],['#2c4670','#e9e7e0','#80502f'],['#8f2029','#cfa43a','#e9e7e0']];
const TROUSER=[['#4a648a','#b9d4e4'],['#a9946e','#877250'],['#2c4670','#d3d8dc'],['#2a303a','#80502f'],['#4a525e','#b9d4e4'],['#e9e7e0','#cfa43a']];
const SHOE=[['#e9e7e0','#8b939c'],['#80502f','#2a303a'],['#2c4670','#2a303a'],['#e9e7e0','url(#weave)'],['#2a303a','#cfa43a']];
const GLOVE=[null,'#8b939c','#80502f','#2c4670','#2a303a'],SLINGC=[null,'#48704f','#80502f','#2c4670','#e9e7e0'];

function legs(P_,c,tp){const [main,trim]=c;
 const back='M148 338h56l-6 62-12 76-6 88h-36l1-92 3-70z',front='M194 338h58l6 62 6 76 6 88h-36l-12-86-20-78z';
 let o=P(back,main)+N(back)+P(front,main)+N('M232 340h20l6 60 6 76 6 88h-14l-8-90-8-72z')+S('M196 344q-2 30 4 56M208 446q18 8 40-2M150 454q16 6 36 0',IK,1.6);
 if(P_===0)o+=S('M206 348q8 18 28 18M192 348q-8 16-28 16M146 552h34M236 552h34',trim,1.6,'4 3');
 if(P_===1)o+=P('M154 446h32l-3 34h-30z',trim,1.6)+P('M230 446h30l2 34h-28z',trim,1.6)+S('M154 446l29 34M183 446l-30 34','#e9e7e0',1.4);
 if(P_===2)o+=S('M154 346l-4 118-4 96M246 346l12 118 8 96',trim,3)+[378,424,476].map(y=>B(146,y,18,9,trim,2,1.6)+B(245+(y-378)*.12,y,18,9,trim,2,1.6)).join('');
 if(P_===3)o+=P('M152 440h36l-2 46h-36z',trim,1.8)+P('M226 440h36l2 46h-34z',trim,1.8)+S('M154 346l-4 118-4 96M246 346l12 118 8 96','#cf7330',3.5)+S('M154 346l-4 118-4 96M246 346l12 118 8 96',IK,3.5,'1.5 4')+B(142,548,36,13,'#cf7330',2,1.6)+B(234,548,36,13,'#cf7330',2,1.6);
 if(P_===4)o+=S('M164 350q-16 90-10 210M236 350q18 90 22 210',trim,2,'5 4')+S('M144 544h34M234 544h34','#d3d8dc',5);
 if(P_===5)o+=S('M154 346l-4 118-4 96M160 346l-4 118-4 96M246 346l12 118 8 96M240 346l12 118 8 96','#cfa43a',3)+O(176,412,9,'#a4343c',1.8)+B(222,420,22,15,'#2c4670',2,1.8)+O(246,510,8,'#48704f',1.8);
 return o+P('M147 332h106l1 16H146z',P_===5?'#cfa43a':'#2a303a')+B(216,333,15,13,'#d3d8dc',2,1.6)+(P_===2?S('M160 334L150 250M230 334l12-86','#2a303a',5):'')}

function boot(x,L,c){const [up,sole]=c,h=[24,34,58,60,62][L],top=578-h;
 let o=P(`M${x} ${top}h34v${h*.5}q${5} ${h*.28} 24 ${h*.34}q10 3 9 ${h*.16+4}h-70q-3-${h*.3} 3-${h*.5}z`,up)+N(`M${x+22} ${top}h12v${h*.5}q5 ${h*.28} 24 ${h*.34}l9 ${h*.16+4}h-23z`);
 o+=B(x-5,576,L===2?78:74,L===4?14:11,sole,3);
 if(L===0)o+=S(`M${x+26} ${top+6}l16 6M${x+28} ${top+12}l18 6`,IK,1.6)+P(`M${x-1} ${top+12}q12 4 14 ${h-12}H${x-3}z`,'#a4343c',1.4);
 if(L===1)o+=S(`M${x+22} ${top+6}l12 4M${x+24} ${top+14}l13 5M${x+30} ${top+21}l13 6`,'#e6dcc0',2.6);
 if(L===2)o+=B(x-3,top-4,40,11,'#2a303a',3)+B(x-3,top+26,42,11,'#d3d8dc',3)+B(x+32,top+23,10,15,'#a9b1b9',2,1.6)+S(`M${x+32} ${top+44}l16 9`,'#e9e7e0',2.4);
 if(L===3)o+=P(`M${x-1} ${top+38}q24 0 42 ${h-38}h-44z`,'#2a303a',1.6)+O(x+17,top+24,10,'#4a525e',2)+S(`M${x+17} ${top+24}l6-5`,'#cf7330',2.6)+S(`M${x+2} ${top+2}h28`,'#cf7330',4);
 if(L===4)o+=S(`M${x+2} ${top+12}h30M${x+2} ${top+26}h32M${x+2} ${top+40}h38`,'#cfa43a',3.5);
 return o}

function torso(J,c,tp,kid){
 const body='M170 147l-12 3q-24 8-22 42 14 62 14 100l-4 56h107q4-36-6-62-8-30 1-86 0-24-30-46l-18-6z';
 const shade=N('M212 156q36 16 36 44-9 56-1 86 10 26 6 62h-30q10-104-11-192z');
 let o=P(body,c[0])+shade+S('M156 214q16 20 14 58M156 316q30 14 62 6',IK,1.6);
 if(J===0){ // hoodie
  o=P('M166 146q-34 4-36 34 8 20 30 14z',c[1])+o+P('M162 150q22 34 58 4l6 12q-30 36-70 2z',c[1])+S('M186 184l-4 44M200 184l6 40','#e9e7e0',2.4)+P('M164 282h70l12 44h-92z','none',2)+P('M146 334h108v14H146z',c[1],2)}
 if(J===1){ // second-hand canvas
  o+=P('M172 150l18 28 20-26-6-6h-28z',c[1],1.8)+S('M190 178l4 168')+[206,244,282,320].map(y=>B(172,y,40,9,c[2],2,1.8)+B(205,y-2,10,13,'#a9b1b9',2,1.6)).join('')+P('M148 264h30l-2 36h-30z',c[1],1.8)+S('M148 264l28 36M178 264l-32 36','#e9e7e0',1.4)+P('M138 190q18-2 24 20l-18 14q-8-18-6-34z',c[2],1.8)}
 if(J===2){ // fitted match, two tone
  o+=P('M170 147l-20 8 18 191h38l2-190z',c[1],1.8)+S('M188 156l5 190','#e9e7e0',2.6)+[200,232,264,296,326].map(y=>B(172,y,38,9,c[2],2,1.8)+O(206,y+4.5,4.5,'#d3d8dc',1.6)).join('')}
 if(J===3){ // competition cut: high collar, slanted front
  o+=P('M136 196q40-30 76-46l20 12-42 184h-44q10-60-10-150z',c[1],1.8)+S('M222 158l-44 188','#e9e7e0',3.5)+[196,226,256,286,316].map((y,i)=>B(190-i*6.5,y,34,9,c[2],2,1.6)).join('')+P('M142 164q22-18 34-10l-6 52-30 8z','#80502f',1.8)+[0,1,2,3].map(i=>[0,1,2].map(j=>O(148+j*8,172+i*9,1.6,'#f4f2ec',0)).join('')).join('')+P('M168 132h42l4 22h-50z',c[1])}
 if(J===4){ // made to measure
  o=P('M170 147l-12 3q-24 8-22 42 24 54 20 98l-10 56h107q-4-36-14-62-4-30 9-86 0-24-30-46l-18-6z',c[0])+shade+P('M166 140h44l8 18-28 20-28-20z',c[1],1.8)+S('M160 186q26 60 0 156M224 186q-22 60 8 156','#b9d4e4',2,'5 4')+P('M148 290q22 12 22 56h-24q6-28 2-56z',c[2],1.8)+P('M242 290q-20 12-16 56h26q0-32-10-56z',c[2],1.8)+S('M190 178l4 168','#d3d8dc',2.4)+[212,250,288,322].map(y=>S(`M180 ${y}h26`,'#d3d8dc',5)).join('')}
 if(J===5){ // national squad
  o+=P('M166 142h44l8 16-28 20-28-20z',c[1],1.8)+P('M141 222l50 34 54-30v20l-52 34-50-34z',c[2],1.6)+P('M148 262l44 32 50-28v12l-50 32-43-30z',c[1],1.6)+S('M190 178l4 168',c[1],4)+[206,236,318].map(y=>O(193,y,5,c[1],1.6)).join('')+S('M146 168q-4 90 6 176M238 170q-16 90 4 174',c[1],2.4)}
 if(kid)o+=S('M164 160q28 22 52-4',IK,3)+P('M144 330h110v16H144z',c[1],2);
 return o}

/* head in profile, looking down the sights */
const FACE='M175 132q-11-16-9-36 3-27 36-27 31 1 32 28l1 8-3 5 10 14-7 3 2 4-3 3 2 4q-2 3-3 6-6 6-19 1-9-4-14-9l-1 16h-24z';
function hair(cut,hr,tp){
 const cap='M170 122q-12-20-4-36 9-22 38-21 29 2 31 27l-3 4q-16-10-34-6-2 14-14 16-2 14-14 16z';
 return [P(cap,hr),
  P('M172 84q-34 6-42 52-4 26-20 38 30 0 40-30 8-30 30-38z',hr)+P(cap,hr)+S('M166 90l10 8',tp,6),
  [[173,120,13],[167,102,15],[173,85,16],[188,73,17],[207,69,16],[224,75,14],[232,87,9],[186,95,13],[183,116,10]].map(([x,y,r])=>O(x,y,r,hr,2)).join(''),
  `<g opacity=".7">${P('M172 112q-10-42 32-44 30 0 31 24-16-6-32-2-8 14-16 12-6 8-15 10z',hr,1.4)}</g>`,
  P('M168 122q-18-56 36-58 34 2 32 30-18-10-36-6-16 14-14 40l-2 60q-22 14-46 0 22-22 26-44z',hr)+S('M172 128q-6 34-16 52M184 130q-1 28-6 48','#00000045',1.8),
  O(162,82,19,hr)+P(cap,hr)+S('M172 88q6 4 6 12',tp,6),
  P(cap,hr)+[[174,130],[170,145],[167,160],[165,174],[163,188]].map(([x,y],i)=>E(x,y,10-i*.9,9,hr,1.8)).join('')+O(162,200,5,tp,1.8),
  P('M170 120q-22-46 20-62 40-16 54 14 4 12-4 22-14-16-40-10-6 14-20 16-2 14-10 20z',hr),
  `<g opacity=".3">${P('M170 108q-4-38 34-39 30 1 31 26-18-12-36-8-12 4-29 21z',hr,1)}</g>`,
  `<g opacity=".3">${P('M170 108q-4-38 34-39 30 1 31 26-18-12-36-8-12 4-29 21z',hr,1)}</g>`+P('M170 104q-10-30 8-32l-4-14 14 9 2-17 12 14 10-14 4 16 15-7-5 17q10 4 7 12-30-12-63 16z',hr,2),
  [[178,112,22],[170,86,24],[187,68,24],[211,63,22],[230,73,14],[168,130,13]].map(([x,y,r])=>O(x,y,r,hr,2)).join('')+P(cap,hr,0)+S('M196 62q8-6 16-2M164 90q4-8 12-9M176 116q-6 2-8 8','#ffffff30',2),
  P('M170 122q-14-24-2-40 12-20 40-18 30 2 30 30-24-20-48-9-4 14-6 19-12 3-14 18z',hr)+S('M188 74q-8 10-22 17','#00000066',2)+S('M196 70q20-4 34 12','#ffffff40',2),
  P(cap,hr)+['M180 76q-22 18-22 92','M192 72q-20 26-14 78','M174 90q-18 24-12 92','M206 70q-24 8-30 40l-2 70'].map(d=>S(d,IK,10)+S(d,hr,6.5)+S(d,'#00000038',2,'2 7')).join('')][cut]||P(cap,hr)}

function head(k,g,kid,sk,hr,tp,worn){
 const eye=(EYES[k.eyes]||EYES[0])[0],scarf=(k.extra|0)===5,beard=k.beard|0;
 let o=P(FACE,sk[0])+N('M175 132q-11-16-9-36 4 30 20 42l12 2-1 12h-22z',sk[1])+N('M199 134q14 12 32 6-6 8-19 3z',sk[1]);
 // eye, brow, nose and mouth: small and plain
 o+=S('M219 105q5-3 11-1',IK,2.4)+O(226,108,2.4,eye,1)+S('M215 97q9-4 18-1',hr,3.2)+S('M234 123q-2 2-5 1',sk[1],2)+S('M233 132q-5 1-9-1','#7a3a36',2.2)
  +S('M212 123q8 6 18 2',sk[1],1.6);
 if(!kid&&beard===1)o+=N('M194 128q12 10 40 6l-4 9q-6 7-19 2-12-5-17-17z','#00000030');
 if(!kid&&beard===2)o+=P('M192 122q8 12 28 11l16 1-2 8 1 4q-6 10-22 5-22-7-23-24z',hr,2)+S('M232 132h-9','#7a3a36',2);
 if(!kid&&beard===3)o+=S('M222 128q8-5 14 0',hr,4)+P('M218 137q8 2 14 0l-3 8q-8 2-11-2z',hr,1.4);
 if(!kid&&beard===4)o+=S('M224 128q7-4 12 0',hr,3)+P('M222 136q7 4 13 0l-2 12q-6 7-11 0z',hr,1.6);
 if(!kid&&beard===5)o+=P('M192 122q8 12 28 11l16 1-2 8q5 22-11 37-17 6-23-13-10-20-8-44z',hr,2)+S('M232 132h-9','#7a3a36',2)+S('M208 150q2 12 10 20M222 148q0 12 4 18','#00000040',1.6);
 o+=scarf?P('M164 122q-20-58 42-60 40 4 30 34-22-12-40-4-12 14-8 42l8 30q-22 12-42-2 12-18 10-40z',tp[0])+S('M178 92q22-20 54-8',tp[1],3):hair(k.cut,hr,tp[0]);
 o+=P('M190 104q11-3 11 10t-9 12q-7 0-8-10t6-12z',sk[0],1.8)+S('M190 110q5 2 1 9',sk[1],2);
 if((k.extra|0)===2)o+=[[212,118],[218,121],[224,117],[215,125]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.5" fill="#8a4a2a"/>`).join('');
 if((k.extra|0)===3)o+=S('M168 100q28-20 67-9',tp[0],8);
 if((k.extra|0)===4)o+=`<circle cx="192" cy="127" r="3.6" fill="none" stroke="#cfa43a" stroke-width="2.4"/>`;
 const lens=(f,op='.45')=>`<circle cx="229" cy="108" r="10" fill="${f}" fill-opacity="${op}" stroke="${IK}" stroke-width="2.4"/>`;
 if((k.extra|0)===1)o+=lens('#b9d4e4','.3')+S('M219 106L194 110',IK,2.4);
 if(kid)return o+P('M196 99h38q6 0 5 10-3 9-12 9h-20q-8 0-11-9z','#b9d4e477')+S('M171 102l26 1','#cf7330',5);
 const hat=scarf?0:k.hat|0,G=g.glasses|0,C=hat?0:g.cap|0,V=hat?0:g.visor|0,ear=g.ears|0;
 if(G&&(k.extra|0)!==1)o+=[
  '',P('M206 101q16-5 34 1l-2 9q-10 8-18-1l-12-2z','#d6ecf5aa',1.8)+S('M208 104l-16 5',IK,2.4),
  lens('#d6ecf5')+S('M219 106l-26 4',IK,2.4)+S('M229 98v-7h-10',IK,2),
  lens('#f0d88a','.7')+`<circle cx="229" cy="108" r="3" fill="none" stroke="${IK}" stroke-width="1.8"/>`+S('M219 106l-26 4M229 98v-9l-22-4',IK,2.2)+B(230,93,9,15,'#f4f2ec',1,1.4),
  lens('#d98a3a','.6')+S('M219 106l-26 4',IK,3.4)+S('M219 106l-26 4','#cfa43a',1.8)+`<circle cx="229" cy="108" r="12" fill="none" stroke="#cfa43a" stroke-width="2"/>`][G];
 if(V)o+=['',
  S('M169 92q30-18 66-2',IK,9)+S('M169 92q30-18 66-2','#2a303a',6)+B(231,94,12,24,'#e9e7e0',2,1.8),
  S('M169 92q30-18 66-2',IK,10)+S('M169 92q30-18 66-2','#2c4670',7)+P('M210 92h16v36q-8 5-16 0z','#4a525e',1.8)+B(231,94,12,24,'#e9e7e0',2,1.8),
  S('M169 92q30-18 66-2',IK,10)+S('M169 92q30-18 66-2','#4a525e',7)+P('M204 92q20-4 36 4l-4 18q-10 8-18-4l-14-4z','#d98a3acc',2),
  P('M168 94q30-30 68-4l1 8q-32-20-68 2z','#e9e7e0',2)+P('M176 90q28-20 54-2l16 9q-36-12-70-7z','#2c4670',1.8)+S('M172 88q30-24 60-2','#cfa43a',3)+B(231,97,11,22,'#e9e7e0',2,1.6)][V];
 if(C&&!V)o+=['',
  P('M168 94q2-30 37-30 28 2 31 27z','#2c4670')+P('M230 84q20 0 28 10h-22z','#2a303a',2)+S('M204 65q-7 12-6 28',IK,1.6),
  P('M168 94q2-30 37-30 28 2 31 27z','#a4343c')+P('M230 84q20 0 28 10h-22z','#2a303a',2)+P('M204 92h14v34q-7 5-14 0z','#f4f2ecd0',1.8),
  S('M168 94q32-14 66-2',IK,10)+S('M168 94q32-14 66-2','#2a303a',7)+S('M182 86q8-28 40-20',IK,8)+S('M182 86q8-28 40-20','#4a525e',5)+O(196,88,6,'#d3d8dc',1.8)+B(232,94,12,20,'#e9e7e0',2,1.8),
  P('M168 94q2-30 37-30 28 2 31 27z','#e9e7e0')+P('M230 84q20 0 28 10h-22z','#cfa43a',2)+P('M168 87h67l1 7h-68z','#cfa43a',1.6)+[0,1,2,3].map(i=>E(182+i*7,80-i*4,5,2.6,'#cfa43a',1)).join('')][C];
 if(hat>1){const c=kitColor(k,'hat')||tp;o+=[
  P('M166 98q-2-40 40-40 36 2 34 36l-2 6q-34-14-72-2z',c[0])+P('M166 96q36-14 72-2l-2 11q-32-12-68 0z',c[1],1.8)+O(205,55,8,c[1],1.8),
  P('M174 86q4-30 32-30t30 30z',c[0])+P('M158 100q14-18 46-18t46 18q-22-6-46-5t-46 5z',c[0])+S('M175 84q30-9 60 0',c[1],5),
  P('M168 96q2-32 37-32 28 2 31 29z',c[0])+P('M171 84q-18 0-30 15h29z',c[1],2)+S('M172 92q28-10 62-3',c[1],4)+O(205,63,3,c[1],1.2),
  P('M166 96q14-31 41-31 26 2 30 30-34-12-71 1z',c[0])+P('M167 96l-19 22 12 0zM170 100l-5 24 12-8z',c[1],1.6)+O(166,95,6,c[1],1.8)+[[190,79],[205,75],[220,80],[198,86]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.4" fill="#f4f2ec"/>`).join('')][hat-2]||''}
 if(ear===1)o+=B(186,108,11,14,'#cf7330',4,1.8)+S('M192 122q-4 24-18 34','#336c9e',2);
 else if(ear===4)o+=P('M186 104q14-4 13 10t-11 12q-9-8-2-22z','#8fc0d8',1.8)+O(192,113,3,'#f4f2ec',1);
 else if(ear){const M={2:['#a4343c','#2a303a',24,32,11],3:['#48704f','#2a303a',24,32,4],5:['#d3d8dc','#2a303a',24,36,12],6:['#cfa43a','#80502f',27,37,12]}[ear];
  o+=S('M188 100q-8-38 22-40',IK,ear===5?10:8)+S('M188 100q-8-38 22-40',ear===6?'#80502f':ear===3?'#a9946e':'#2a303a',ear===5?6:4.5)
   +(ear===3?P('M180 99l22-4 5 32-19 8-9-9z',M[0]):B(192-M[2]/2,113-M[3]/2,M[2],M[3],M[0],M[4]))+(ear===3?S('M184 110h12M184 116h12M185 122h11',IK,1.6):ear===5?S('M175 104q-6 9 0 18','#336c9e',2.4):`<ellipse cx="192" cy="113" rx="6" ry="9" fill="${M[1]}"/>`)}
 return o}

function airsoft(){return P('M130 152l76-10 22 6 72-2v16l-46 4-6 26-18-2-2-22-28 2-62 26q-8 0-8-10z','#2c4670')+N('M130 184l62-24 28-2v10l-28 2-62 26z')+B(226,134,92,13,'#2a303a',2)+B(318,136,34,8,'#4a525e',1)+B(350,134,16,12,'#cf7330',2)+B(250,116,9,18,'#2a303a',1)+B(334,122,7,13,'#2a303a',1)+P('M262 167h19l4 30h-19z','#2a303a')}

function figure(k,g={},kid=false,off=false){ // off: off the line, with the rifle put down
 const sk=SKIN[k.skin]||SKIN[1],hr=HAIR[k.hair]||HAIR[0],tp=TOP[k.top]||TOP[0],L=(id,n)=>kid?0:Math.min(n,g[id]|0);
 const own=id=>!kid&&kitColor(k,id),J=L('jacket',5),Pn=L('trousers',5),Bt=L('boots',4),Gl=L('glove',4),Sl=L('sling',4);
 const jk=own('jacket')?[own('jacket')[0],own('jacket')[1],J===5?'#e9e7e0':'#2a303a']:J?JACKET[J]:[tp[0],tp[1],tp[1]];
 const tr=own('trousers')?[own('trousers')[0],TROUSER[Pn][1]]:TROUSER[Pn],shoe=own('boots')?[own('boots')[0],SHOE[Bt][1]]:SHOE[Bt];
 const arm=J===3?jk[1]:jk[0],glove=own('glove')?own('glove')[0]:GLOVE[Gl],hand=glove||sk[0];
 const worn=id=>kitColor(k,id==='cap'||id==='visor'||id==='ears'?'hat':id);
 const st=!kid&&k.stripe?KITCOL[k.stripe-1]?.[0]:null,stripe=(d,w=5)=>st?S(d,st,w):'';
 // a start number pinned to the back leg. Turned back round for a left hander, so it still reads
 const bib=!kid&&k.num?`<g${k.hand?' transform="translate(342 0) scale(-1 1)"':''}>${B(154,384,34,28,'#f4f2ec',3,2)}<text x="171" y="405" font-family="Archivo,Arial" font-size="19" font-weight="900" text-anchor="middle" fill="${IK}">${k.num|0}</text></g>`:'';
 const lower=kid?P('M146 330h101l6 112h-44l-8-58-10 58h-50z','#4a648a')+N('M224 332h23l6 110h-18z')+P('M152 440h38l-4 130h-26z',sk[0])+P('M210 440h36l4 130h-26z',sk[0])
   :legs(Pn,tr,tp)+stripe('M154 346l-4 118-4 96M246 346l12 118 8 96');
 const feet=boot(142,kid?0:Bt,kid?SHOE[0]:shoe)+boot(230,kid?0:Bt,kid?SHOE[0]:shoe);
 const farArm=limb('M158 184L98 248',31,arm,5)+limb('M98 248L228 176',25,arm,4)+stripe('M158 184L98 248L228 176',4);
 const badge=kid||!k.emblem?'':`<g transform="translate(220 214)">${O(0,0,12,'#f4f2ec',2)}${['',
  '<circle r="8" fill="#1c2334"/><circle r="3.5" fill="#a4343c"/>','<path d="M0-9l2.6 6 6.4.6-5 4.2 1.6 6.2L0 4.6-5.6 8l1.6-6.2-5-4.2 6.4-.6z" fill="#cfa43a"/>',
  '<path d="M-10 7L-2-7l4 7 3-4 6 11z" fill="#336c9e"/>','<path d="M2-10l-8 12h5l-2 8 9-12h-5z" fill="#cf7330"/>','<path d="M0 8c-6-4-9-7-9-11a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 4-3 7-9 11z" fill="#a4343c"/>'][k.emblem]}</g>`;
 const neck=P('M177 156l1-30h28v26q-12 10-29 4z',sk[0])+N('M178 134q14 14 28 6v-8h-28z',sk[1]);
 const face=`<g transform="translate(0 ${kid?0:3}) rotate(5 195 140)">${head(k,g,kid,sk,hr,tp,worn)}</g>`;
 const gun=kid?airsoft():`<g transform="translate(137 87) scale(.82)">${rifleArt({...g,sling:0},rifleFinish(k,g),true)}</g>`;
 const trigger=`<g transform="translate(0 ${kid?0:5})">${P('M250 165q4-10 18-9l12 8q2 14-6 22l-20 2q-10-8-4-23z',hand)+S('M266 164q10 2 12 9M262 173q8 1 10 8',IK,1.6)+(glove&&!kid?B(246,160,12,24,'#2a303a',3,1.8):'')}</g>`;
 const sling=!kid&&Sl?S('M334 156Q300 250 250 262',IK,11)+S('M334 156Q300 250 250 262',SLINGC[Sl],7)+(Sl===4?S('M334 156Q300 250 250 262','#cfa43a',1.6,'6 5'):''):'';
 const near=limb('M228 188L262 298',34,arm)+limb('M262 298L326 176',27,arm)+stripe('M228 188L262 298L326 176')+(!kid&&J===1?O(262,296,14,'#80502f'):!kid&&J>1?O(262,296,14,J===5?'#cfa43a':'#2a303a'):'')+S('M238 236q14 8 28 0M254 282q12 10 26 2',IK,1.6)
   +(!kid&&J>=3?S('M224 188l32 100',J===5?'#cfa43a':'#e9e7e0',3):'');
 const support=`<g transform="translate(0 ${kid?0:5})">${P('M312 160q2-10 14-10h22q10 6 3 17l-9 14q-14 9-25-4z',hand)+S('M346 158q6 4 1 10M340 168q6 3 2 9M332 176q5 3 3 7',IK,1.6)+(glove&&!kid?P('M310 176l22 8-7 14-20-9z','#2a303a',1.8):'')+(Gl===4&&!kid?S('M316 154h28','#cfa43a',3):'')}</g>`;
 const body=`${lower}${feet}${bib}${farArm}${torso(J,jk,tp,kid)}${badge}${kid?`<g transform="translate(204 152) scale(1.28) translate(-204 -152)">${neck}${face}</g>`:neck+face}${off?'':gun+trigger+sling+near+support}`;
 return `<svg viewBox="${kid?'56 150 316 446':'56 42 404 556'}" role="img" aria-label="${kid?'A child in safety glasses aiming an airsoft rifle':'Your shooter standing at the line'}"><ellipse cx="208" cy="590" rx="110" ry="6" fill="#14213d30"/><g transform="${k.hand?`translate(${kid?428:516} 0) scale(-1 1) `:''}translate(0 589) scale(1 ${[1,1.03,.95][k.height|0]||1}) translate(0 -589)"><g${kid?' transform="translate(68 206) scale(.655)"':''}>${body}</g></g></svg>`}

/* a face for a podium, a coach card or a rival */
function portrait([skin,hairC,top,style]){
 const sk=SKIN[skin],hr=HAIR[hairC],tp=TOP[top],p=(d,f,w=1.3)=>P(d,f,w);
 const long=style===1?p('M17 30q-3-22 15-22t15 22l1 20q-8 4-16 0-8 4-16 0z',hr):'';
 const front=[p('M20 28q-3-19 12-19t12 19q-2-7-6-9-7 5-16 4z',hr),p('M20 30q-2-21 12-21t12 21q-3-9-10-13-4 9-14 13z',hr),p('M21 24q1-13 11-13t11 13q-11-5-22 0z',hr,1)][style%3];
 return `<svg class="face" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="3" fill="#aec6d6"/>${N('M0 64V40l22-20 42 40v4z','#1c233418')}${long}${
  p('M27 38h10v12H27z',sk[1])}${p('M8 64q1-15 19-17l5 5 5-5q18 2 19 17z',tp[0])}${N('M37 47q18 2 19 17H42z')}${
  p('M20 24q0-13 12-13t12 13l-1 9q-2 8-11 11-9-3-11-11z',sk[0])}${N('M36 14q9 2 8 12l-1 7q-2 8-11 11 7-7 6-18z',sk[1])}${front}${
  S('M24 26q3-1.6 6 0M34 26q3-1.6 6 0',hr,1.8)}${S('M25 30h4M35 30h4',IK,1.8)}${S('M32 30v5l-2 1',sk[1],1.3)}${S('M28 39q4 1.4 8 0','#7a3a36',1.5)}</svg>`}
/* head and shoulders cut from the full figure, so a face matches what its owner wears */
function bust(k,g={}){const s=[1,1.03,.95][k.height|0]||1;
 return figure(k,g,false,true).replace(/^<svg viewBox="[^"]*" role="img" aria-label="[^"]*">/,`<svg class="face" viewBox="${k.hand?244:142} ${Math.round(589-(589-54)*s)} 130 130" aria-hidden="true"><rect x="0" y="0" width="600" height="600" fill="#aec6d6"/>`)}

return {figure,portrait,bust}})();
