// Closing for an update. maintenance.json names the next release, or is {} when there is none:
//   {"release":"<ISO time it opens to the public>","version":"<the version.json v that release brings>"}
// Players get three hours' warning, the game shuts for the hour before the release, so the update can go in with
// nobody playing, and it opens again once the new version is up. It loads last and needs nothing from the game.
(()=>{
const HOUR=36e5,WARN=3*HOUR,DOWN=HOUR,
 LATE=2*HOUR,   // a release that never arrives must not lock anyone out for good
 MATCH=HOUR/4;  // a match already on the line can be finished
let plan=null,skew=0,loaded=null,live='',closed=false,dismissed='',read=0;
const now=()=>Date.now()+skew;
const clock=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
const left=ms=>{const m=Math.max(1,Math.ceil(ms/6e4));return m>=60?`${Math.floor(m/60)} h${m%60?` ${m%60} min`:''}`:`${m} min`};
// is version a later than version b? They read like 2026-12-30.4, and .10 comes after .9
const newer=(a,b)=>{const [d,n]=a.split('.'),[e,m]=b.split('.');return d>e||(d===e&&+n>+m)};
const playing=()=>{try{return scr==='play'}catch{return false}};
async function json(name){
 const r=await fetch(`${name}?t=${Date.now()}`,{cache:'no-store'});if(!r.ok)return null;
 const d=Date.parse(r.headers.get('date'));if(d&&Math.abs(d-Date.now())>9e4)skew=d-Date.now(); // a phone clock that's wrong
 return r.json()}
async function check(){
 read=Date.now();
 try{const m=await json('maintenance.json');if(m)plan=Date.parse(m.release)?{at:Date.parse(m.release),v:String(m.version||'')}:null}catch{}
 try{const q=await json('version.json');if(q?.v){live=q.v;loaded??=q.v}}catch{}
 paint()}
function phase(){
 if(!plan)return'open';const t=now();
 if(t<plan.at-DOWN-WARN)return'open';
 if(t<plan.at-DOWN)return'warn';
 if(t<plan.at)return'shut';
 return plan.v&&live&&newer(plan.v,live)&&t<plan.at+LATE?'late':'open'}
const style=document.createElement('style');
style.textContent=`#maint,#maintbar{font-family:Archivo,system-ui,sans-serif;color:#fff7ef;background:linear-gradient(180deg,#b5510c,#8f3808);box-sizing:border-box}
#maint{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center}
#maint div{max-width:420px}#maint h2{margin:0 0 12px;font-size:30px;line-height:1.15}#maint p{margin:8px 0;font-size:17px;line-height:1.45}#maint b{color:#ffc845}
#maintbar{position:fixed;left:50%;transform:translateX(-50%);bottom:12px;z-index:70;width:min(640px,calc(100vw - 20px));display:flex;gap:12px;align-items:center;padding:12px 14px;border:2px solid #ffc845;border-radius:10px;box-shadow:0 8px 24px #0008}
body[data-screen=title]:has(#veil[hidden]) #maintbar{top:12px;bottom:auto} /* clear of the menu, like the other notices */
@media(min-width:761px){body[data-screen=title]:has(#veil[hidden]) #maintbar{left:auto;right:12px;transform:none;width:min(440px,45vw)}}
#maintbar p{margin:0;flex:1;min-width:0;font-size:15px;line-height:1.4}#maintbar button{flex:none;min-height:44px;padding:0 16px;border:0;border-radius:6px;background:#ffc845;color:#141f3d;font:800 15px Archivo,system-ui,sans-serif;cursor:pointer}
@media(max-width:520px){#maintbar{flex-direction:column;align-items:stretch;gap:8px}}
body.maint #notice{display:none}body.shut{overflow:hidden}`;
document.head.appendChild(style);
function part(id,role){let el=document.getElementById(id);if(!el){el=document.createElement(id==='maint'?'div':'aside');el.id=id;el.setAttribute('role',role);document.body.appendChild(el)}return el}
const drop=id=>document.getElementById(id)?.remove();
function set(el,html){if(el.dataset.html!==html){el.dataset.html=html;el.innerHTML=html;return true}return false}
// the new version replaces this page. The files are fetched afresh first, so an old one can't be left in the cache
let leaving=false;
async function reload(){
 if(leaving)return;leaving=true;
 try{await Promise.all([location.href,...[...document.scripts].map(s=>s.src).filter(Boolean)].map(u=>fetch(u,{cache:'reload'})))}catch{}
 location.reload()}
function paint(){
 let p=phase();
 if(p==='shut'&&!closed&&playing()&&now()<plan.at-DOWN+MATCH)p='warn';
 const shut=p==='shut'||p==='late';
 if(!shut&&closed){closed=false;drop('maint');document.body.classList.remove('shut');for(const el of document.body.children)el.inert=false;
  if(loaded&&live&&newer(live,loaded)){reload();return}}
 document.body.classList.toggle('maint',p!=='open');
 if(shut){
  drop('maintbar');
  if(!closed){closed=true;try{if(typeof cloudPush==='function')cloudPush()}catch{}}
  const el=part('maint','alertdialog');el.setAttribute('aria-modal','true');el.tabIndex=-1;
  set(el,`<div><h2>Closed for an update</h2>${p==='late'?'<p>The new version is nearly in. This page opens by itself when it is.</p>'
   :`<p>Chasing Dots opens again at <b>${clock(plan.at)}</b>, in ${left(plan.at-now())}.</p>`}<p>Your career is saved. You can leave this open or come back later.</p></div>`);
  document.body.classList.add('shut');
  for(const c of document.body.children)if(c!==el&&!c.inert)c.inert=true;
  if(!el.contains(document.activeElement))el.focus({preventScroll:true});
  return}
 if(p!=='warn'||playing()){drop('maintbar');return}
 const to=plan.at-DOWN-now(),mark=to>HOUR?'a':to>HOUR/2?'b':to>HOUR/6?'c':'d'; // back again at an hour, half an hour and ten minutes
 if(dismissed===plan.at+mark){drop('maintbar');return}
 if(set(part('maintbar','status'),`<p><b>Maintenance ${to>0?`in ${left(to)}`:'now, after this match'}.</b> The game closes at ${clock(plan.at-DOWN)} and opens again at ${clock(plan.at)} with an update. Your career is saved.</p><button type="button">Got it</button>`))
  document.querySelector('#maintbar button').onclick=()=>{dismissed=plan.at+mark;paint()}}
// nothing reaches the game while it's shut, keyboard included
for(const type of ['keydown','keyup'])addEventListener(type,e=>{if(closed&&!e.ctrlKey&&!e.metaKey){e.stopImmediatePropagation();if(e.key!=='Tab'&&e.key!=='F5')e.preventDefault()}},true);
setInterval(()=>{if(Date.now()-read>6e4)check();else paint()},5000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});
check();
})();
