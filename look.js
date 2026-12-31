// Making the shooter your own: face and hair, kit colors, the rifle, your rooms and how big everything reads
const BEARD=['None','Stubble','Full beard','Moustache'],HANDS=['Right-handed','Left-handed'],HEIGHT=['Average','Tall','Short'];
const EYES=[['#3a5a92'],['#5a3420'],['#2f7550'],['#7a8089'],['#8a5a1f']];
const KITCOL=[['#cf1f2b','#8f131b'],['#1c74b0','#135079'],['#2f9a66','#1f6e48'],['#e8731c','#a9500c'],['#7a4fb0','#543479'],['#f2b824','#a87a06'],['#17a6b5','#0d727d'],['#d9536a','#a8364b'],['#2b3852','#131b2d'],['#eef1f3','#b8c2cc']];
const KITPARTS=[['jacket','Jacket'],['trousers','Trousers'],['boots','Boots'],['glove','Glove'],['hat','Hat and ear muffs'],['rifle','Rifle finish']];
const EMBLEM=['None','Dot','Star','Peak','Bolt','Heart'];
const TINT=[['Amber','#ffb81c30'],['Yellow','#ffe23c38'],['Rose','#e0506a2e'],['Blue','#3a8ad02a'],['Smoke','#14213d26']];
const MARKS=[['#cf1f2b'],['#17a6b5'],['#2f9a66'],['#7a4fb0'],['#e8731c']];
const WALLS=[['#e3ebee','#f1e9da'],['#f4e8d6','#e6d8c3'],['#dde9dc','#e9efe2'],['#e7e1f0','#efe6ee'],['#2b3852','#343c55']];
const FLOORS=[['#b9986b','#8a6a45'],['#8a5a3c','#5f3a24'],['#9aa3ad','#6f7986'],['#2f7550','#225a3d']];
const lookDef={skin:1,hair:1,top:0,cut:0,extra:0,beard:0,eyes:0,hand:0,height:0,emblem:0,tint:0,mark:0,wall:0,floor:0};
function lookOf(k={}){const n=(v,L,d=0)=>Number.isInteger(+v)&&+v>=0&&+v<L.length?+v:d,lists={skin:SKIN,hair:HAIR,top:TOP,cut:CUT,extra:EXTRA,beard:BEARD,eyes:EYES,hand:HANDS,height:HEIGHT,emblem:EMBLEM,tint:TINT,mark:MARKS,wall:WALLS,floor:FLOORS};
 return {...Object.fromEntries(Object.entries(lists).map(([key,L])=>[key,n(k[key],L,lookDef[key]<L.length?lookDef[key]:0)])),
  kit:Object.fromEntries(KITPARTS.map(([id])=>[id,n(k.kit?.[id],[0,...KITCOL])]))}}
const kitColor=(k,id)=>k?.kit?.[id]?KITCOL[k.kit[id]-1]:null;
const myFace=()=>bust(C.look,shown());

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
 if(tab===0)body=`<label for="lname">Name</label><input id="lname" maxlength="18" autocomplete="off" value="${esc(C.name)}">${faceSwatches(k)}${swatch('emblem',EMBLEM,'Badge on your chest',k.emblem)}`;
 if(tab===1)body=`<p>Earned shows your gear level. Colors are just looks.</p>${KITPARTS.map(([id,n])=>`<fieldset><legend>${n}</legend>${['Earned',...KITCOL].map((c,i)=>`<button type="button" data-kit="${id}" data-i="${i}" aria-pressed="${k.kit[id]===i}" aria-label="${n}: ${i?`color ${i}`:'Earned'}"${i?` style="background:${c[0]}"`:' class="word"'}>${i?'':c}</button>`).join('')}</fieldset>`).join('')}`;
 if(tab===2)body=`<p>What you see through the sights and on your own target.</p>${swatch('tint',TINT.map(t=>t[0]),'Front sight filter, seen with your best sights',k.tint)}${swatch('mark',MARKS,'Latest shot marker',k.mark)}`;
 if(tab===3)body=`${swatch('wall',WALLS,'Wall paint',k.wall)}${swatch('floor',FLOORS,'Floor',k.floor)}`;
 if(tab===4)body=`${swatch('size',SIZES.map(s=>s[0]),'Text and button size',uiSize,'data-sz')}<div class="tlpick"><img alt="${tlNow().name}" src="${tlScene(tlNow()).replace(/"/g,'&quot;')}"><fieldset><legend>Colors</legend>${[['month',`This month: ${tlNow().name}`],['classic','Classic orange']].map(([v,n])=>`<button type="button" class="word" data-tl="${v}" aria-pressed="${tlOn()===(v==='month')}">${n}</button>`).join('')}</fieldset></div><p>Both are kept on this device, not in your save.</p>`;
 if(tab===5)body=bindsHTML();
 const preview=tab===3?`<div class="roomview">${bayScene(k,shown(),null)}</div>`:tab===4||tab===2||tab===5?'':`<div class="figbox" id="lfig">${figure(k,shown())}</div>`;
 openDlg(`<h2 id="dt">Make it yours</h2>${tabsHTML(['You','Kit colors','Sights','Rooms','Display',!isTouch()&&'Controls'],tab)}${preview}${body}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('look');on('no',hub);bindTabs(lookDlg);if(tab===5)wireBinds(()=>keepScroll(lookDlg));
 const redo=()=>{saveC();playSound('click');keepScroll(lookDlg)};
 if($('lname'))$('lname').onchange=e=>{const v=e.target.value.trim();if(v){C.name=v.slice(0,18);saveC()}else e.target.value=C.name};
 $('dlg').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{audio();C.look[b.dataset.k]=+b.dataset.i;redo()});
 $('dlg').querySelectorAll('[data-kit]').forEach(b=>b.onclick=()=>{audio();C.look.kit[b.dataset.kit]=+b.dataset.i;redo()});
 $('dlg').querySelectorAll('[data-tl]').forEach(b=>b.onclick=()=>{audio();playSound('click');tlSet({mode:b.dataset.tl});keepScroll(lookDlg)});
 $('dlg').querySelectorAll('[data-sz]').forEach(b=>b.onclick=()=>{audio();setSize(+b.dataset.i);redo()})}
