// A walk through the basics for a new career: four cards about shooting before the back yard,
// then a tour of the club house once the first season starts. Every step can be skipped.

const tutRings=(cx,cy)=>[54,45,36,27,18,9].map((r,i)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${i>2?'#14213d':'#fbfaf4'}" stroke="${i>2?'#fbfaf4':'#14213d'}" stroke-width="1"/>`).join('')+`<circle cx="${cx}" cy="${cy}" r="2.5" fill="#cf1f2b"/>`;
const tutPic=body=>`<svg class="tutpic" viewBox="0 0 320 130" aria-hidden="true"><rect width="320" height="130" fill="#e6ecef"/>${body}</svg>`;
const TUT_PICS={
 aim:tutPic(tutRings(160,65)+`<path d="M62 100C90 70 96 40 130 44s14 50 44 44 6-40-10-36-16 18-4 13" fill="none" stroke="#cf1f2b" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6"/><circle cx="160" cy="65" r="13" fill="none" stroke="#cf1f2b" stroke-width="3"/>`),
 breath:tutPic(`<path d="M10 78q20-52 40 0t40 0" fill="none" stroke="#4b5876" stroke-width="3"/><path d="M90 78h130" stroke="#1c74b0" stroke-width="6"/><path d="M220 78c8 0 10-10 16 6s8-24 14 2 10-26 16 8 10-22 16 4 12-6 28-4" fill="none" stroke="#cf1f2b" stroke-width="3"/><g font-size="13" font-weight="700" fill="#14213d" text-anchor="middle"><text x="50" y="118">Breathing</text><text x="155" y="118">Held and steady</text><text x="270" y="118">Too long</text></g>`),
 squeeze:tutPic(`<rect x="24" y="52" width="208" height="26" fill="#fbfaf4" stroke="#14213d" stroke-width="2"/><path d="M25 53h150v24H25z" fill="#14213d"/><path d="M232 65h20" stroke="#14213d" stroke-width="3"/><path d="M276 65l-20-7 6 7-6 7zM276 65l20-22-12 18 26-3-24 11 20 16-26-10z" fill="#cf1f2b"/><g font-size="13" font-weight="700" fill="#14213d"><text x="24" y="40">Keep it pressed</text><text x="276" y="112" text-anchor="middle">Shot</text></g>`),
 beat:tutPic(`<path d="M10 66h40l8-30 10 56 8-26h66l8-30 10 56 8-26h66l8-30 10 56 8-26h50" fill="none" stroke="#cf1f2b" stroke-width="3" stroke-linejoin="round"/><g fill="#1c74b0" opacity=".25"><rect x="84" y="20" width="50" height="90"/><rect x="176" y="20" width="50" height="90"/></g><text x="109" y="123" font-size="13" font-weight="700" fill="#14213d" text-anchor="middle">Shoot here</text>`)};

const TUT_RANGE=[
 ['aim','Aim',()=>`The sight never sits still. ${isTouch()?'Drag on the round view':'Move the mouse'} to bring it back to the middle and let it settle. The very center of a target scores 10.9.`],
 ['breath','Hold your breath',()=>`${isTouch()?'Tap Hold breath':'Press the right mouse button, or F'}, and the wobble calms down. The arc around the view shows how long you have. Past that it gets worse than before, so let go and start again.`],
 ['squeeze','Squeeze the trigger',()=>`${isTouch()?'Press Squeeze':'Hold the left mouse button or Space'} and keep it there. The shot breaks once the trigger has had enough, so keep your aim while you wait. Letting go early starts it over.`],
 ['beat','Watch your heart, later on',()=>`The back yard is forgiving. In real matches every heartbeat bumps the sight, and the dot under it turns red. Start your squeeze just after a beat so the shot breaks in the quiet.`]];

function rangeCards(i,done,skip){
 const [pic,title,text]=TUT_RANGE[i],last=i===TUT_RANGE.length-1;
 openDlg(`<p class="step">${i+1} of ${TUT_RANGE.length}</p><h2 id="dt">${title}</h2>${TUT_PICS[pic]}<p>${text()}</p><div class="acts"><button class="go" id="go">${last?'Got it':'Next'}</button>${i?'<button class="alt" id="alt1">Back</button>':''}${skip?'<button class="alt" id="alt2">Skip the tutorial</button>':''}</div>`,'go');
 on('go',()=>last?done():rangeCards(i+1,done,skip));on('alt1',()=>rangeCards(i-1,done,skip));on('alt2',skip)}

/* before the first drill */
function rangeTour(){
 rangeCards(0,()=>{C.tut.range=1;saveC();shut()},()=>{C.tut={on:0,range:1,hub:1};saveC();shut()})}
/* the same cards, any time, from the club house */
const howToPlay=()=>rangeCards(0,shut,null);

/* ---------- The club house, one part at a time ---------- */
const TUT_HUB=[
 ['#hday','Your season','A season is 100 days. Matches fall on fixed days and the rest are yours. After day 100 you choose how to spend the break.'],
 ['#hnext','What’s next','Your next match. Jump ahead to its day from here, then enter it. Results move you up: independent, club shooter, national squad, world circuit.'],
 ['#htime','Your free days','Training raises your stats, work pays for kit and rest restores freshness. A tired shooter shakes, so don’t fill every day.'],
 ['#hnav [data-g="gear"]','Gear','Everything you buy helps in matches and shows on your shooter and rifle. You won’t afford it all, so choose.'],
 ['#hnav [data-g="shooter"]','Shooter','Your stats, the techniques you’ve learned and your discipline. Matches get tougher as your stats, medals and seasons pile up.'],
 ['#hnav [data-g="people"]','People and World','Coaches are open now. Teams, rivals, sponsors and travel are locked until you earn them, and each locked page says how.']];
let tourAt=0,tourOn=false;
function hubTour(){if(tourOn){tourPaint();return}tourOn=true;tourAt=0;
 const el=document.createElement('div');el.id='tour';
 el.innerHTML=`<div id="tspot" aria-hidden="true"></div><div id="tcard" class="paper" role="dialog" aria-modal="true" aria-labelledby="thead"></div>`;
 document.body.appendChild(el);addEventListener('resize',tourPaint);addEventListener('keydown',tourKey,true);$('hub').addEventListener('scroll',tourPlace);tourPaint()}
function tourEnd(){if(!tourOn)return;tourOn=false;$('tour')?.remove();removeEventListener('resize',tourPaint);removeEventListener('keydown',tourKey,true);$('hub').removeEventListener('scroll',tourPlace);
 C.tut={on:0,range:1,hub:1};saveC();$('hub').scrollTop=0;introCheck()}
function tourKey(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();tourEnd()}
 else if(e.key==='Tab'){const b=[...$('tcard').querySelectorAll('button')],i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()}}
function tourPaint(){
 if(!tourOn)return;
 if(scr!=='hub'){tourOn=false;$('tour')?.remove();return} // left for the title screen: it starts again next time
 const [sel,title,text]=TUT_HUB[tourAt],last=tourAt===TUT_HUB.length-1;
 $('tcard').innerHTML=`<p class="step">${tourAt+1} of ${TUT_HUB.length}</p><h2 id="thead">${title}</h2><p>${text}</p><div class="acts"><button class="go" id="tnext">${last?'Start playing':'Next'}</button>${last?'':'<button class="alt" id="tskip">Skip</button>'}</div>`;
 on('tnext',()=>{if(last)tourEnd();else{tourAt++;tourPaint()}});on('tskip',tourEnd);
 document.querySelector(sel)?.scrollIntoView({block:'nearest'});tourPlace();$('tnext').focus({preventScroll:true})}
/* the lit box sits over the part being described, and the card goes wherever there's room */
function tourPlace(){
 if(!tourOn)return;const t=document.querySelector(TUT_HUB[tourAt][0]);if(!t)return;
 const r=t.getBoundingClientRect(),H_=innerHeight,W_=innerWidth,card=$('tcard'),pad=6;
 const top=Math.max(4,r.top-pad),bottom=Math.min(H_-4,r.bottom+pad);
 Object.assign($('tspot').style,{left:`${Math.max(2,r.left-pad)}px`,top:`${top}px`,width:`${Math.min(W_-4,r.width+pad*2)}px`,height:`${bottom-top}px`});
 const ch=card.offsetHeight,cw=card.offsetWidth,below=H_-bottom,above=top;
 card.style.left=`${clamp(r.left,12,Math.max(12,W_-cw-12))}px`;
 card.style.top=`${below>=ch+16?bottom+12:above>=ch+16?top-ch-12:H_-ch-12}px`}
