// Where the kit is shown: the shop pictures and the lobby. The drawings themselves are in kit.js; the level
// colors here are for the match view and the shooter.
const RAMP=[['#9aa3ad','#6f7986'],['#17a6b5','#0d727d'],['#1c74b0','#135079'],['#2f9a66','#1f6e48'],['#cf1f2b','#8f131b'],['#7a4fb0','#543479'],['#e8731c','#a9500c'],['#2b3852','#131b2d']];
const GOLD=['#f2b824','#a87a06'],INK='#14213d',SNOW='#fbfaf4',WOOD=['#a0673a','#754823'],STEEL=['#c3cbd2','#8896ad'];
const slotOf=id=>ALLKIT.find(q=>q.id===id);
const paint=(id,lv)=>lv>=slotOf(id).ups.length?GOLD:RAMP[Math.min(lv,RAMP.length-1)];

/* small SVG words: box, dot, filled path, stroked line, group of dashes for "nothing here yet" */
const bx=(x,y,w,h,f,r=0,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${more}/>`;
const dt=(x,y,r,f,more='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${more}/>`;
const fl=(d,f,more='')=>`<path d="${d}" fill="${f}"${more}/>`;
const ln=(d,s,w,more='')=>`<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const none=d=>`<path d="${d}" fill="#14213d0d" stroke="#14213d55" stroke-width="2.5" stroke-dasharray="5 5"/>`;
const shirt=(x,y,w,a,b)=>`<g transform="translate(${x} ${y}) scale(${w/60})">${fl('M20 0q10 8 20 0l20 10-7 18-9-4v40H16V24l-9 4-7-18z',a)}${fl('M44 24l9 4 7-18-9-4.5z M44 24v40h-8V20z',b)}</g>`;

/* A shop picture of one slot at one level, everything else as you own it */
function gearPic(id,lv,gear){
 if(RIFLEPARTS.includes(id)){const v=RIFLEVIEW[id];return `<svg class="pic wide" viewBox="${v.join(' ')}" aria-hidden="true">${rifleArt({...gear,[id]:lv})}</svg>`}
 return `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true">${kitArt(id,lv)}</svg>`}
const kitArt=(id,lv)=>ART[id][Math.min(lv|0,ART[id].length-1)];

/* The lobby: your range bay and your room. Every slot has a place, and clicking it opens the shop there */
const BAY=[['home',8,4,.72],['jacket',236,140,.7],['trousers',306,140,.7],['under',376,140,.7],['boots',446,140,.7],['glove',520,142,.66],
 ['visor',236,228,.68],['ears',306,228,.68],['glasses',376,228,.68],['cap',446,228,.68],['finder',518,226,.7],
 ['pellets',232,301,.68],['cylinder',299,301,.68],['cleaning',364,301,.68],['stand',436,310,.82],['seat',512,316,.76]];
const DEN=[['media',14,8,.95],['travel',128,14,1],['journal',268,10,.95],['breather',378,10,.95],['monitor',488,10,.95],
 ['teamkit',14,140,1.05],['suit',134,138,1.08],['wax',254,142,1.02],['skis',366,126,1.2],['poles',482,134,1.14],
 ['sleep',6,274,.95],['care',104,274,.95],['meals',202,274,.95],['gym',300,274,.95],['board',398,274,.95],['book',496,274,.95]];
// the workshop: the position supports along the top, and a signature piece for each shelf once it opens
const SHOP=[['palm',34,26,1.08],['roll',176,26,1.08],['stance',318,26,1.08],['mover',460,26,1.08]];
const SIGAT=[[18,152],[134,152],[250,152],[366,152],[482,152],[76,276],[192,276],[308,276],[424,276]];
const onBench=id=>SHOP.some(s=>s[0]===id)||id.startsWith('sig_');
const spotName=(q,lv)=>`${q.name}: ${levelName(q,lv)}`;
function spot(id,inner,hit,gear,just){const q=slotOf(id);
 return `<g class="spot${just===id?' just':''}" data-s="${id}" tabindex="0" role="button" aria-label="${spotName(q,gear[id]|0)}. Open in the shop"><title>${spotName(q,gear[id]|0)}</title><rect x="${hit[0]}" y="${hit[1]}" width="${hit[2]}" height="${hit[3]}" rx="6" fill="transparent" class="hit"/>${inner}</g>`}
const placed=(list,gear,just)=>list.map(([id,x,y,s])=>{const lv=gear[id]|0;return spot(id,`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="50" cy="96" rx="40" ry="4" fill="#14213d22"/>${kitArt(id,lv)}</g>`,[x,y,100*s,100*s],gear,just)}).join('');
const shelfLine=(x,y,w)=>bx(x,y,w,6,WOOD[0],2)+bx(x,y+6,w,3,'#14213d22');
const viewCache={};
function viewURL(id){if(!viewCache[id]){const cv=document.createElement('canvas');cv.width=360;cv.height=300;const c=cv.getContext('2d');c.scale(2,2);vista(c,id,0,0,180,150,'noon');viewCache[id]=cv.toDataURL('image/jpeg',.86)}return viewCache[id]}
const picture=(x,y,w,h)=>`<image href="${viewURL(homeLand())}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
const boards=(y,a,b)=>bx(0,y,600,400-y,a)+Array.from({length:17},(_,i)=>{const x=i*40-20;return ln(`M${x} ${y}L${300+(x-300)*1.22} 400`,b,1.6)}).join('')+[y+9,y+22].map((q,i)=>ln(`M0 ${q}H600`,b,.8)).join('')+bx(0,y-6,600,7,b)+bx(0,y+1,600,5,'#14213d26');
const lamp=(x,y)=>fl(`M${x-7} ${y}L${x-70} 366H${x+70}L${x+7} ${y}z`,'#fff6cf',' opacity=".2"')+ln(`M${x} 0V${y-9}`,INK,2)+fl(`M${x-14} ${y}q0-13 14-13t14 13z`,INK)+`<ellipse cx="${x}" cy="${y+1}" rx="9" ry="3" fill="#ffe9ad"/>`;
// milestone gear hangs on a board beside the rifle rack: a column for each shop shelf, a row for each milestone
function rosettes(){const got=earned();if(!got.length)return'';
 return `<g role="img" aria-label="Milestone gear: ${got.map(g=>g.name).join(', ')}">${bx(88,10,112,78,'#fbfaf4',5)}${SHELVES.map((shelf,c)=>MILES.map((m,r)=>{const g=got.find(q=>q.id===shelf&&q.i===r),x=96+c*12,y=24+r*22;
  return g?`<g><title>${g.name}: ${giftText(g.fx)}</title>${fl(`M${x-3} ${y}l-2 10 3-2 2 3 2-3 3 2-2-10z`,GCOLOR[shelf])}<circle cx="${x}" cy="${y}" r="5" fill="${GCOLOR[shelf]}" stroke="#14213d" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="2" fill="#fbfaf4"/></g>`:`<circle cx="${x}" cy="${y}" r="1.8" fill="#c9cfd6"/>`}).join('')).join('')}</g>`}
function bayScene(look,gear,just){
 const mat=spot('mat',`<g transform="translate(4 326) scale(2.1 .66)">${kitArt('mat',gear.mat|0)}</g>`,[4,366,210,30],gear,just);
 const zoom={butt:[214,50,32,54],stock:[251,34,80,68],rifle:[333,51,104,22],trigger:[355,73,42,28],barrel:[456,52,122,32],sights:[333,12,250,36],sling:[270,105,190,30]};
 const rifle=`<g transform="translate(214 6) scale(.93)">${rifleArt(gear,kitColor(look,'rifle'),true)}</g>`+RIFLEPARTS.map(id=>spot(id,'',zoom[id],gear,just)).join('');
 return `<svg class="scene" viewBox="0 0 600 400" aria-label="Your range bay">${bx(0,0,600,400,WALLS[look.wall][0])}${bx(0,0,600,366,'url(#wall)')}${boards(372,...FLOORS[look.floor])}
 ${bx(14,94,188,168,'#fbfaf4',4)}${picture(20,100,176,156)}${ln('M108 100v156M20 178h176','#fbfaf4',4)}${bx(14,260,188,8,WOOD[0],2)}${fl('M20 268h176l40 98H-20z','#fff6cf',' opacity=".22"')}
 ${bx(216,10,376,126,'#c9d8de',6)}${bx(216,10,376,126,'url(#sheen)',6)}${ln('M250 118v14M540 112v20',WOOD[1],7)}${rifle}
 ${rosettes()}${shelfLine(230,212,364)}${shelfLine(230,298,364)}${placed(BAY,gear,just)}${bx(232,366,200,8,WOOD[0],2)}${ln('M242 374v22M422 374v22',WOOD[1],7)}
 ${mat}${figure(look,gear).replace('<svg ','<svg x="0" y="80" width="228" height="312" style="pointer-events:none" ')}</svg>`}
function workScene(gear,just,look=C.look){
 const sets=SIG.map((q,i)=>[q,i]).filter(([q])=>sigOpen(q,{gear})).map(([q,i])=>[q.id,...SIGAT[i],1]);
 return `<svg class="scene" viewBox="0 0 600 400" aria-label="Your workshop">${bx(0,0,600,400,WALLS[look.wall][0])}${bx(0,0,600,366,'url(#wall)')}${boards(372,...FLOORS[look.floor])}
 ${lamp(160,20)}${lamp(444,20)}${shelfLine(14,132,572)}${shelfLine(8,256,584)}${placed(SHOP,gear,just)}${placed(sets,gear,just)}</svg>`}
function denScene(gear,just,look=C.look){
 return `<svg class="scene" viewBox="0 0 600 400" aria-label="Your room">${bx(0,0,600,400,WALLS[look.wall][1])}${bx(0,0,600,366,'url(#wall)')}${boards(372,...FLOORS[look.floor])}
 ${bx(120,6,116,116,'#fbfaf4',5)}${picture(126,12,104,104)}${ln('M178 12v104M126 64h104','#fbfaf4',3.5)}${lamp(248,132)}${lamp(474,132)}
 ${shelfLine(262,108,332)}${shelfLine(8,250,584)}${placed(DEN,gear,just)}</svg>`}
