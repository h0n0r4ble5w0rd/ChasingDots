// Making the shooter your own: face and hair, kit colors, the rifle, your rooms and how big everything reads
const BEARD=['None','Stubble','Full beard','Moustache','Goatee','Long beard'],HANDS=['Right-handed','Left-handed'],HEIGHT=['Average','Tall','Short'];
const EYES=[['#3a5a92'],['#5a3420'],['#2f7550'],['#7a8089'],['#8a5a1f']];
const KITCOL=[['#cf1f2b','#8f131b'],['#1c74b0','#135079'],['#2f9a66','#1f6e48'],['#e8731c','#a9500c'],['#7a4fb0','#543479'],['#f2b824','#a87a06'],['#17a6b5','#0d727d'],['#d9536a','#a8364b'],['#2b3852','#131b2d'],['#eef1f3','#b8c2cc'],['#8fc23a','#5e8a1e'],['#2a2d36','#14161c'],['#c9a06a','#8f6a3c'],['#7a1f33','#4f1120']];
const KITPARTS=[['jacket','Jacket'],['trousers','Trousers'],['boots','Boots'],['glove','Glove'],['hat','Hat and ear muffs'],['rifle','Rifle finish']];
const EMBLEM=['None','Dot','Star','Peak','Bolt','Heart'];
const TINT=[['Amber','#ffb81c30'],['Yellow','#ffe23c38'],['Rose','#e0506a2e'],['Blue','#3a8ad02a'],['Smoke','#14213d26']];
const MARKS=[['#cf1f2b'],['#17a6b5'],['#2f9a66'],['#7a4fb0'],['#e8731c']];
const WALLS=[['#e3ebee','#f1e9da'],['#f4e8d6','#e6d8c3'],['#dde9dc','#e9efe2'],['#e7e1f0','#efe6ee'],['#2b3852','#343c55']];
const FLOORS=[['#b9986b','#8a6a45'],['#8a5a3c','#5f3a24'],['#9aa3ad','#6f7986'],['#2f7550','#225a3d']];
// headwear worn in place of your shop cap or visor, stripes down the kit, and paint on the rifle
const HATS=['Earned','None','Beanie','Bucket hat','Backwards cap','Bandana'],STRIPES=['None',...KITCOL],DECALS=['Plain','Dots','Racing stripes','Flames','Camo','Lightning','Stars'];
const lookDef={skin:1,hair:1,top:0,cut:0,extra:0,beard:0,eyes:0,hand:0,height:0,emblem:0,tint:0,mark:0,wall:0,floor:0,hat:0,stripe:0,decal:0,num:0};
function lookOf(k={}){const n=(v,L,d=0)=>Number.isInteger(+v)&&+v>=0&&+v<L.length?+v:d,lists={skin:SKIN,hair:HAIR,top:TOP,cut:CUT,extra:EXTRA,beard:BEARD,eyes:EYES,hand:HANDS,height:HEIGHT,emblem:EMBLEM,tint:TINT,mark:MARKS,wall:WALLS,floor:FLOORS,hat:HATS,stripe:STRIPES,decal:DECALS};
 return {...Object.fromEntries(Object.entries(lists).map(([key,L])=>[key,n(k[key],L,lookDef[key]<L.length?lookDef[key]:0)])),
  num:n(k.num,{length:100}),kit:Object.fromEntries(KITPARTS.map(([id])=>[id,n(k.kit?.[id],[0,...KITCOL])]))}}
const kitColor=(k,id)=>k?.kit?.[id]?KITCOL[k.kit[id]-1]:null;
const myFace=()=>bust(C.look,shown());

/* ---------- Paint on the rifle: a pattern over whatever colour the stock is ---------- */
const RIFLEBASE=['#b78758','#7d4f32','#cba675','#5e3822','#2a303a','#336c9e','#a4343c','#8a4f2c','#2a303a']; // each rifle's own colour
const DECALART=[null,
 [18,18,a=>`<circle cx="5" cy="5" r="3.2" fill="${a}"/><circle cx="14" cy="14" r="3.2" fill="${a}"/>`],
 [400,200,a=>`<path d="M0 62h400v7H0zM0 73h400v3H0z" fill="${a}"/>`],
 [26,200,()=>'<path d="M0 118V96q5 2 6-18 6 8 5 20 6-6 5-28 9 14 7 32 3-4 3-10 4 10 0 26z" fill="#f08c1c"/><path d="M5 118q-2-12 5-22 0 10 5 6 1-10 4-14 4 12 1 30z" fill="#ffd45e"/>'],
 [46,40,()=>'<path d="M2 6q10-8 18 2t-4 14q-18 0-14-16zM28 22q14-6 16 6t-12 10q-10-6-4-16z" fill="#00000066"/><path d="M26 2q12-4 16 6t-10 8q-10-4-6-14zM4 28q10-6 16 4t-8 8q-12-2-8-12z" fill="#ffffff33"/>'],
 [52,200,()=>'<path d="M2 66l16-10-5 16 21-11-4 15 18-9" fill="none" stroke="#14213d" stroke-width="6" stroke-linejoin="round"/><path d="M2 66l16-10-5 16 21-11-4 15 18-9" fill="none" stroke="#ffd45e" stroke-width="3" stroke-linejoin="round"/>'],
 [30,30,a=>`<path d="M9 2l2 5 5 .4-4 3.6 1.4 5-4.4-3-4.4 3L6 11 2 7.400l5-.4zM23 17l1.6 4 4.4.3-3.4 2.8 1.200 4.200-3.800-2.500-3.800 2.500 1.200-4.200-3.400-2.800 4.400-.3z" fill="${a}"/>`]];
const palePaint=hex=>{const v=parseInt(hex.slice(1),16);return (v>>16)*.3+(v>>8&255)*.59+(v&255)*.11>140};
// made once for each pattern and colour, beside the other shared paints in index.html
function decalPaint(d,base){
 const id=`dk${d}-${base.slice(1)}`;
 if(!document.getElementById(id)){const [w,h,art]=DECALART[d];
  document.querySelector('body>svg defs').insertAdjacentHTML('beforeend',`<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${h}" fill="${base}"/>${art(palePaint(base)?'#1c2334':'#f4f2ec')}</pattern>`)}
 return `url(#${id})`}
function rifleFinish(k,g){const col=kitColor(k,'rifle'),d=k?.decal|0;
 return DECALART[d]?[decalPaint(d,col?col[0]:RIFLEBASE[Math.min(g?.rifle|0,RIFLEBASE.length-1)])]:col}

/* ---------- Titles: earned, then worn under your name ---------- */
const tallied=(c,k)=>Object.values(c.life.tally).reduce((a,t)=>a+(t[k]||0),0),mountainMedals=()=>Object.values(best).reduce((a,q)=>a+(q?.m|0),0);
const TITLES=[
 ['regular','Range Regular','Shoot 25 matches',c=>tallied(c,'n')>=25],
 ['tens','Ten Machine','Land 500 inner tens',c=>tallied(c,'x')>=500],
 ['podium','Podium Regular','Win 10 medals',c=>c.medals.reduce((a,b)=>a+b,0)>=10],
 ['champ','World Champion','Win a world championship',c=>c.champ>=1],
 ['triple','Triple Champion','Win three world championships',c=>c.champ>=3],
 ['holder','Title Holder','Hold a title',c=>c.belts.length>0],
 ['allround','All-Rounder','Shoot eight disciplines',c=>Object.values(c.life.tally).filter(t=>t.n).length>=8],
 ['dots','Dot Chaser','Fire 5,000 match shots',c=>tallied(c,'s')>=5000],
 ['mountain','Mountaineer','Win 6 medals on the mountain range',()=>mountainMedals()>=6],
 ['backed','Fully Backed','Hold five sponsors',c=>c.sponsors.length>=5],
 ['reborn','Second Wind','Prestige once',c=>c.prestige>=1],
 ['devoted','Night Owl','Play for ten hours',c=>(c.secs||0)>=36000]];
const titleName=id=>TITLES.find(t=>t[0]===id)?.[1]||'';
const titleEarned=(c,id)=>!!TITLES.find(t=>t[0]===id)?.[3](c);

/* ---------- Outfits: three looks kept to change between ---------- */
const OUTFIT=['top','emblem','extra','hat','stripe','decal','num','kit']; // what an outfit changes: your face stays yours
const fitsOf=o=>Array.from({length:3},(_,i)=>o.fits?.[i]&&typeof o.fits[i]==='object'?lookOf(o.fits[i]):null);
const wearing=(look,fit)=>lookOf({...look,...Object.fromEntries(OUTFIT.map(k=>[k,fit[k]]))});
function mixUp(){const r=L=>Math.floor(Math.random()*L.length),k=C.look;
 Object.assign(k,{top:r(TOP),emblem:r(EMBLEM),hat:r(HATS),stripe:r(STRIPES),decal:r(DECALS),kit:Object.fromEntries(KITPARTS.map(([id])=>[id,Math.random()<.4?0:1+r(KITCOL)]))})}

/* ---------- How big the menus read, kept per device ---------- */
const SIZES=[['Standard',1],['Large',1.12],['Largest',1.25]];
let uiSize=0;try{uiSize=clamp(+localStorage.getItem('innerten.size')||0,0,2)}catch{}
function setSize(i){uiSize=i;document.documentElement.style.setProperty('--zoom',SIZES[i][1]);try{localStorage.setItem('innerten.size',i)}catch{}}
setSize(uiSize);

const swatch=(key,L,label,now,attr='data-k')=>`<fieldset><legend>${label}</legend>${L.map((c,i)=>{const col=Array.isArray(c)&&/^#/.test(c[0])?c[0]:/^#/.test(c)?c:null;return `<button type="button" ${attr}="${key}" data-i="${i}" aria-pressed="${now===i}" aria-label="${label} ${col?i+1:c}"${col?` style="background:${col}"`:' class="word"'}>${col?'':c}</button>`}).join('')}</fieldset>`;
const faceSwatches=(k,kid)=>swatch('skin',SKIN,'Skin',k.skin)+swatch('hair',HAIR,'Hair color',k.hair)+swatch('cut',CUT,'Haircut',k.cut)+swatch('eyes',EYES,'Eyes',k.eyes)+(kid?'':swatch('beard',BEARD,'Facial hair',k.beard))+swatch('extra',EXTRA,'Extra',k.extra)+swatch('top',TOP,'Hoodie',k.top)+swatch('height',HEIGHT,'Height',k.height)+swatch('hand',HANDS,'Shooting side',k.hand);

let lookTab=0;
function lookDlg(tab=lookTab){
 if(typeof tab!=='number')tab=0;lookTab=tab;const k=C.look;let body='';
 if(tab===0)body=`<label for="lname">Name</label><input id="lname" maxlength="18" autocomplete="off" value="${esc(C.name)}">
  <fieldset><legend>Title</legend><button type="button" class="word" data-title="" aria-pressed="${!C.title}">None</button>${TITLES.map(([id,n,how,got])=>got(C)||C.title===id?`<button type="button" class="word" data-title="${id}" aria-pressed="${C.title===id}">${n}</button>`:'').join('')}</fieldset>
  ${TITLES.some(t=>!t[3](C))?`<details class="bdhow"><summary>Titles still to earn</summary><ul class="tips">${TITLES.filter(t=>!t[3](C)&&C.title!==t[0]).map(t=>`<li><b>${t[1]}.</b> ${t[2]}.</li>`).join('')}</ul></details>`:''}
  ${faceSwatches(k)}${swatch('emblem',EMBLEM,'Badge on your chest',k.emblem)}`;
 if(tab===1){const fits=C.fits||[];body=`<div class="fits">${[0,1,2].map(i=>`<div>${fits[i]?bust(wearing(k,fits[i]),shown()):'<i></i>'}<span>Outfit ${i+1}</span>${fits[i]?`<button type="button" class="alt" data-wear="${i}">Wear</button>`:''}<button type="button" class="alt" data-fit="${i}">${fits[i]?'Replace':'Save'}</button></div>`).join('')}</div>
  <div class="acts"><button type="button" class="alt" id="mixup">Surprise me</button></div>
  ${swatch('hat',HATS,'Headwear',k.hat)}${swatch('stripe',STRIPES,'Stripe down the arms and legs',k.stripe)}<label for="lnum">Start number on your leg</label><input id="lnum" type="number" inputmode="numeric" min="0" max="99" placeholder="None" value="${k.num||''}">${swatch('decal',DECALS,'Rifle paint',k.decal)}
  <p>For the kit below, Earned shows your gear level. Colors are just looks.</p>${KITPARTS.map(([id,n])=>`<fieldset><legend>${n}</legend>${['Earned',...KITCOL].map((c,i)=>`<button type="button" data-kit="${id}" data-i="${i}" aria-pressed="${k.kit[id]===i}" aria-label="${n}: ${i?`color ${i}`:'Earned'}"${i?` style="background:${c[0]}"`:' class="word"'}>${i?'':c}</button>`).join('')}</fieldset>`).join('')}`}
 if(tab===2)body=`<p>What you see through the sights and on your own target.</p>${swatch('tint',TINT.map(t=>t[0]),'Front sight filter, seen with your best sights',k.tint)}${swatch('mark',MARKS,'Latest shot marker',k.mark)}`;
 if(tab===3)body=`${swatch('wall',WALLS,'Wall paint',k.wall)}${swatch('floor',FLOORS,'Floor',k.floor)}`;
 if(tab===4)body=`${swatch('size',SIZES.map(s=>s[0]),'Text and button size',uiSize,'data-sz')}<div class="tlpick"><img alt="${tlNow().name}" src="${tlScene(tlNow()).replace(/"/g,'&quot;')}"><fieldset><legend>Colors</legend>${[['month',`This month: ${tlNow().name}`],['classic','Classic orange']].map(([v,n])=>`<button type="button" class="word" data-tl="${v}" aria-pressed="${tlOn()===(v==='month')}">${n}</button>`).join('')}</fieldset></div><p>Both are kept on this device, not in your save.</p>`;
 if(tab===5)body=bindsHTML();
 const preview=tab===3?`<div class="roomview">${bayScene(k,shown(),null)}</div>`:tab===4||tab===2||tab===5?'':tab===0?`<div class="mirror"><div class="figbox" id="lfig">${figure(k,shown())}</div>${bust(k,shown())}</div>`:`<div class="figbox" id="lfig">${figure(k,shown())}</div>`;
 openDlg(`<h2 id="dt">Make it yours</h2>${tabsHTML(['You','Outfit','Sights','Rooms','Display',!isTouch()&&'Controls'],tab)}${preview}${body}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('look');on('no',hub);bindTabs(lookDlg);if(tab===5)wireBinds(()=>keepScroll(lookDlg));
 const redo=()=>{saveC();playSound('click');keepScroll(lookDlg)};
 if($('lname'))$('lname').onchange=e=>{const v=e.target.value.trim();if(v){C.name=v.slice(0,18);saveC()}else e.target.value=C.name};
 $('dlg').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{audio();C.look[b.dataset.k]=+b.dataset.i;redo()});
 $('dlg').querySelectorAll('[data-kit]').forEach(b=>b.onclick=()=>{audio();C.look.kit[b.dataset.kit]=+b.dataset.i;redo()});
 $('dlg').querySelectorAll('[data-title]').forEach(b=>b.onclick=()=>{audio();C.title=b.dataset.title;redo()});
 $('dlg').querySelectorAll('[data-fit]').forEach(b=>b.onclick=()=>{audio();C.fits=fitsOf(C);C.fits[+b.dataset.fit]=lookOf(C.look);redo()});
 $('dlg').querySelectorAll('[data-wear]').forEach(b=>b.onclick=()=>{audio();C.look=wearing(C.look,C.fits[+b.dataset.wear]);redo()});
 on('mixup',()=>{mixUp();redo()});
 if($('lnum'))$('lnum').onchange=e=>{C.look.num=clamp(Math.round(+e.target.value)||0,0,99);redo()};
 $('dlg').querySelectorAll('[data-tl]').forEach(b=>b.onclick=()=>{audio();playSound('click');tlSet({mode:b.dataset.tl});keepScroll(lookDlg)});
 $('dlg').querySelectorAll('[data-sz]').forEach(b=>b.onclick=()=>{audio();setSize(+b.dataset.i);redo()})}
