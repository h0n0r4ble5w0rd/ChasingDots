// Keys and mouse buttons for a match, chosen by the player. Kept on this computer, not with the career
const BINDS=[ // id, label, the usual keys
 ['fire','Squeeze the trigger',['Mouse0',' ']],
 ['breath','Hold breath',['Mouse2','f','Shift']],
 ['rest','Rest arms',['r']],
 ['focus','Focus',['g']],
 ['eup','Elevation up',['ArrowUp']],
 ['edown','Elevation down',['ArrowDown']],
 ['wleft','Windage left',['ArrowLeft']],
 ['wright','Windage right',['ArrowRight']],
 ['up','Nudge aim up',['w']],
 ['left','Nudge aim left',['a']],
 ['down','Nudge aim down',['s']],
 ['right','Nudge aim right',['d']],
 ['sound','Sound on or off',['m']]];
const KEEPS=['fire','breath']; // a shot can't be taken without these, so each always has a key
const TAKEN=/^(Escape|Tab|Control|Alt|AltGraph|Meta|OS|CapsLock|NumLock|ScrollLock|ContextMenu|Dead|Process|Unidentified|Delete|Backspace|F\d+)$/;
const usualKeys=()=>Object.fromEntries(BINDS.map(([id,,k])=>[id,k.slice()]));
// a key is known by what it types, and a digit by where it sits, so Shift doesn't turn 1 into !
const keyId=e=>/^Digit\d$/.test(e.code)?e.code.slice(5):e.key.length===1?e.key.toLowerCase():e.key;
function tidyKeys(o){
 const used=new Set(),out={},take=k=>!used.has(k)&&!!used.add(k);
 const ok=k=>typeof k==='string'&&(k.length===1||/^[A-Za-z0-9]{2,24}$/.test(k)&&!TAKEN.test(k));
 // chosen keys first, so a usual one never takes back a key the player has moved
 for(const [id] of BINDS)if(Array.isArray(o?.[id]))out[id]=o[id].filter(k=>ok(k)&&take(k)).slice(0,3);
 for(const [id,,usual] of BINDS)if(!out[id]||KEEPS.includes(id)&&!out[id].length)out[id]=usual.filter(take);
 return KEEPS.some(id=>!out[id].length)?usualKeys():out}
let binds;try{binds=tidyKeys(JSON.parse(localStorage.getItem('chasingdots.keys')))}catch{binds=usualKeys()}
// the match buttons say which key does the same thing
function tipKeys(){for(const [b,a,say] of [['focusb','focus','Focus'],['rest','rest','Rest your arms'],['sound','sound','Sound']]){const el=$(b),k=binds[a][0];if(el)el.title=k?`${say} (${keyName(k)})`:say}}
const saveBinds=()=>{try{localStorage.setItem('chasingdots.keys',JSON.stringify(binds))}catch{}tipKeys()};
const actionOf=k=>BINDS.find(([id])=>binds[id].includes(k))?.[0];

/* ---------- Naming them ---------- */
const SHORTKEY={' ':'Space',Mouse0:'Left click',Mouse1:'Middle click',Mouse2:'Right click',ArrowUp:'Up arrow',ArrowDown:'Down arrow',ArrowLeft:'Left arrow',ArrowRight:'Right arrow',PageUp:'Page up',PageDown:'Page down'};
const PROSEKEY={Mouse0:'the left mouse button',Mouse1:'the middle mouse button',Mouse2:'the right mouse button',ArrowUp:'the up arrow',ArrowDown:'the down arrow',ArrowLeft:'the left arrow',ArrowRight:'the right arrow'};
const keyName=k=>SHORTKEY[k]||(k.length===1?k.toUpperCase():k),proseKey=k=>PROSEKEY[k]||keyName(k);
const capFirst=s=>s.charAt(0).toUpperCase()+s.slice(1);
const listKeys=id=>{const L=binds[id].map(proseKey);return L.length<2?L[0]||'':`${L.slice(0,-1).join(', ')} or ${L.at(-1)}`};
// one key and one mouse button, for a line of instruction
const withKeys=id=>[binds[id].find(k=>!/^Mouse/.test(k)),binds[id].find(k=>/^Mouse/.test(k))].filter(Boolean).map(proseKey).join(' or ');
const orKey=id=>binds[id][0]?` (or ${proseKey(binds[id][0])})`:'';
const orWindage=()=>{const l=binds.wleft[0],r=binds.wright[0];return l==='ArrowLeft'&&r==='ArrowRight'?' (or left and right)':l&&r?` (or ${proseKey(l)} and ${proseKey(r)})`:''};
function dialKeys(){
 if(['eup','edown','wleft','wright'].every(id=>binds[id][0]===BINDS.find(b=>b[0]===id)[2][0]))return 'Arrow keys, or the buttons';
 const pair=(a,b,what)=>binds[a][0]&&binds[b][0]?`${proseKey(binds[a][0])} and ${proseKey(binds[b][0])} for ${what}`:'';
 const L=[pair('eup','edown','elevation'),pair('wleft','wright','windage')].filter(Boolean);
 return L.length?`${capFirst(L.join(', '))}, or the buttons`:'The buttons on screen'}

/* ---------- Choosing them ---------- */
let arming=null,bindNote='',eatClick=false;
function bindsHTML(){
 const note=bindNote;bindNote='';
 return `<p>Click a key to change it. The mouse aims, and Esc always pauses.</p><div class="binds">${BINDS.map(([id,name])=>`<div class="bind"><b>${name}</b><span>${binds[id].map((k,i)=>`<button type="button" data-bind="${id}" data-slot="${i}" aria-label="${name}: ${esc(keyName(k))}. Change">${esc(keyName(k))}</button>`).join('')}${binds[id].length<3?`<button type="button" class="add" data-bind="${id}" data-slot="${binds[id].length}" aria-label="${name}: add a key">${binds[id].length?'Add':'Not set'}</button>`:''}</span></div>`).join('')}</div><p class="bindsay" role="status">${esc(note)}</p><button type="button" class="alt" id="bindreset">Use the usual keys</button>`}
const bindSay=t=>{const p=$('dlg').querySelector('.bindsay');if(p)p.textContent=t};
function disarm(){if(!arming)return;const {b,text}=arming;arming=null;b.removeAttribute('aria-pressed');b.textContent=text;bindSay('')}
// puts k in a slot, or empties the slot when k is null. A key already in use moves, and the two swap where they can
function rebind(id,slot,k){
 const L=binds[id].slice(),old=L[slot],label=q=>BINDS.find(b=>b[0]===q)[1],last=`${label(id)} needs at least one key.`;
 if(!k){if(old==null)return '';if(L.length<2&&KEEPS.includes(id))return last;binds[id]=L.filter((_,i)=>i!==slot);return ''}
 const from=actionOf(k);
 if(from===id)return old===k?'':`${keyName(k)} already does that.`;
 let moved='';
 if(from){const F=binds[from].slice(),at=F.indexOf(k);
  if(old!=null)F[at]=old;else F.splice(at,1);
  if(!F.length&&KEEPS.includes(from))return `${keyName(k)} is the only key for ${label(from)}. Give that another first.`;
  binds[from]=F;moved=`${keyName(k)} moved here. ${label(from)} ${old!=null?`now has ${keyName(old)}`:'no longer uses it'}.`}
 L[slot]=k;binds[id]=L;return moved}
function bindWith(k){
 const {id,slot,redo}=arming;arming=null;bindNote=rebind(id,slot,k);saveBinds();playSound('click');redo();
 $('dlg').querySelector(`[data-bind="${id}"][data-slot="${Math.min(slot,binds[id].length)}"]`)?.focus({preventScroll:true})}
function wireBinds(redo){
 $('dlg').querySelectorAll('[data-bind]').forEach(b=>b.onclick=()=>{audio();disarm();
  arming={b,redo,id:b.dataset.bind,slot:+b.dataset.slot,text:b.textContent,at:performance.now()};b.setAttribute('aria-pressed','true');b.textContent='Press…';
  bindSay('Press a key, or click this box with the mouse button you want. Delete removes it and Esc cancels.')});
 on('bindreset',()=>{binds=usualKeys();saveBinds();bindNote='Back to the usual keys.';redo()})}
// while a box is waiting, it hears the next key or mouse button before anything else does
const listening=()=>{if(arming&&!arming.b.isConnected)arming=null;return !!arming};
addEventListener('keydown',e=>{eatClick=false;if(!listening())return;
 if(e.key==='Tab')return disarm();
 e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
 if(e.key==='Escape')return disarm();
 if(e.key==='Delete'||e.key==='Backspace')return bindWith(null);
 const k=keyId(e);
 if(TAKEN.test(k)||e.ctrlKey||e.metaKey||e.altKey)return bindSay('The browser or the game already uses that one. Try another.');
 bindWith(k)},true);
addEventListener('pointerdown',e=>{eatClick=false;if(!listening())return;
 if(e.pointerType==='touch'||e.target.closest?.('button')!==arming.b)return disarm();
 e.preventDefault();if(performance.now()-arming.at<400||e.button>2)return; // not the second half of a double click
 eatClick=!e.button;bindWith('Mouse'+e.button)},true);
// the click that ends a left press lands on the box just redrawn, and mustn't set it waiting again
addEventListener('click',e=>{if(!eatClick)return;eatClick=false;e.preventDefault();e.stopImmediatePropagation()},true);
addEventListener('contextmenu',e=>{if(e.target.closest?.('[data-bind]'))e.preventDefault()},true);
tipKeys();
