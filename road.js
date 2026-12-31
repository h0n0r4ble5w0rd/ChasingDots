/* ---------- The road: what you did at each of the six stages, and the map that shows it ---------- */
const stopOf=r=>({from:Math.round(num(r.from,1,99,1)),n:Math.round(num(r.n,0,99999,0)),w:Math.round(num(r.w,0,99999,0)),pod:Math.round(num(r.pod,0,99999,0)),a:num(r.a,0,11,0)});
// a match goes into the stop you're standing on. Biathlon is timed, so it never counts toward a best average
function addStop(stop,p,a,cls,auto){stop.n++;if(p===1)stop.w++;if(p>0&&p<=3)stop.pod++;if(!auto&&!isRace(cls)&&a>stop.a)stop.a=Math.min(11,Math.round(a*100)/100);return stop}
function noteRoad(place,avg,cls,auto){const i=stageOf();C.road=C.road||LADDER.map(()=>null);C.road[i]=addStop(C.road[i]||{from:C.season,n:0,w:0,pod:0,a:0},place,avg,cls,auto)}
// careers from before the map only have their last sixty matches to go on, which names the stage by the match
function roadOf(o){
 if(Array.isArray(o.road))return {road:LADDER.map((q,i)=>o.road[i]&&typeof o.road[i]==='object'?stopOf(o.road[i]):null)};
 const road=LADDER.map(()=>null);
 for(const q of Array.isArray(o.log)?o.log:[]){const i=LADDER.findIndex(L=>Object.values(L.ev).some(e=>e.name===q?.e));if(i<0)continue;
  road[i]=addStop(road[i]||{from:Math.round(num(q.s,1,99,1)),n:0,w:0,pod:0,a:0},q.p|0,+q.a||0,q.cls||'ar10',q.auto)}
 return {road}}

/* Seven places, drawn around the middle of their own doorstep */
const LN='#14213d',WALL='#fff1dc',WALL2='#e9c9a0',ROOF='#b23a2c',ROOF2='#7c2320',GLASS='#8fd0f0',POLE='#5a3420';
const sv=(d,f,extra='')=>`<path d="${d}" fill="${f}" stroke="${LN}" stroke-width="2.2" stroke-linejoin="round"${extra}/>`;
const block=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${LN}" stroke-width="2.2" rx="1.5"/>`;
const flag=(x,y,h,col)=>`<path d="M${x} ${y}v${-h}" stroke="${LN}" stroke-width="3" stroke-linecap="round"/>${sv(`M${x} ${y-h}q10 -3 20 3q-10 2 -20 9z`,col)}`;
const bull=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fbfaf4" stroke="${LN}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="${r*.55}" fill="${LN}"/><circle cx="${x}" cy="${y}" r="${r*.2}" fill="#ff6a5c"/>`;
const PLACES=[
 // the back garden: a house, an apple tree and a target on the fence
 ()=>block(-42,-44,46,44,WALL)+sv('M-48 -42L-19 -68L10 -42Z',ROOF)+block(-28,-24,13,24,POLE)+block(-10,-34,11,11,GLASS)
  +`<path d="M30 0v-30" stroke="${POLE}" stroke-width="7"/><circle cx="30" cy="-42" r="19" fill="#3f7d46" stroke="${LN}" stroke-width="2.2"/><g fill="#e0342f"><circle cx="24" cy="-46" r="3"/><circle cx="37" cy="-38" r="3"/><circle cx="30" cy="-33" r="3"/></g>`
  +block(8,-14,3,14,WALL2)+block(48,-14,3,14,WALL2)+block(6,-11,47,4,WALL2)+bull(29,-12,7),
 // the village hall
 ()=>block(-44,-40,88,40,'#c97b4a')+sv('M-52 -38L0 -68L52 -38Z',ROOF2)+`<circle cx="0" cy="-49" r="7" fill="${WALL}" stroke="${LN}" stroke-width="2"/>`
  +[-34,-18,12,28].map(x=>block(x,-30,9,16,GLASS)).join('')+block(-7,-22,14,22,POLE)+flag(44,-40,30,'#f6b73c'),
 // the county range: a long open shed with targets down the lane
 ()=>block(-52,-30,104,30,'#8a5530')+[-44,-20,4,28].map(x=>block(x,-24,18,24,'#2b1409')).join('')+sv('M-58 -28L-48 -46H48L58 -28Z','#3f6b4a')
  +[-35,-11,13,37].map(x=>bull(x,-13,6)).join('')+flag(-52,-30,30,'#e0342f')+flag(52,-30,30,'#e0342f'),
 // the clubhouse, with its pennant and crest
 ()=>block(-40,-52,58,52,WALL)+sv('M-46 -50L-11 -76L24 -50Z',ROOF)+block(18,-36,28,36,WALL2)+sv('M16 -34L32 -48L48 -34Z',ROOF2)
  +[-32,-10].map(x=>block(x,-42,14,12,GLASS)).join('')+[-32,0].map(x=>block(x,-20,10,12,GLASS)).join('')+block(-17,-24,13,24,POLE)+block(27,-22,11,12,GLASS)
  +sv('M-18 -64h14v8q0 7-7 9q-7-2-7-9z','#f6b73c')+`<path d="M-50 0v-78" stroke="${LN}" stroke-width="3"/>`+sv('M-50 -78l30 7l-30 9z','#2e7bb4'),
 // the national centre: a domed hall
 ()=>block(-54,-28,108,28,WALL)+sv('M-46 -28C-46 -76 46 -76 46 -28Z','#3d77a8')+`<path d="M-24 -62C-10 -50 -8 -38 -8 -28M24 -62C10 -50 8 -38 8 -28M0 -64V-28" fill="none" stroke="${WALL}" stroke-width="2"/><circle cx="0" cy="-66" r="5" fill="#f6b73c" stroke="${LN}" stroke-width="2"/>`
  +[-48,-34,-20,12,26,40].map(x=>block(x,-22,8,22,WALL2)).join('')+block(-9,-20,18,20,POLE)+flag(-54,-28,34,'#2e7bb4')+flag(54,-28,34,'#f6b73c'),
 // the continental venue, up among the peaks
 ()=>sv('M-58 0L-24 -72L-6 -42L16 -84L58 0Z','#6d7fa6')+sv('M-32 -55L-24 -72L-14 -55L-20 -59L-25 -53Z','#fbfaf4')+sv('M7 -66L16 -84L27 -64L20 -69L15 -62Z','#fbfaf4')
  +block(-30,-24,56,24,'#9c5a32')+sv('M-40 -22L-2 -46L36 -22Z',ROOF)+[-22,8].map(x=>block(x,-18,10,9,'#ffd45e')).join('')+block(-7,-16,10,16,POLE)+flag(40,0,40,'#e0342f'),
 // the world final: a lit stadium with the cup out front
 ()=>[-50,50].map(x=>`<path d="M${x} -20V-78" stroke="${LN}" stroke-width="4"/>`+block(x-11,-90,22,13,'#ffe79a')).join('')
  +sv('M-58 -40Q0 -66 58 -40L48 0H-48Z','#d9deea')+`<path d="M-55 -38Q0 -60 55 -38" fill="none" stroke="#e0342f" stroke-width="7"/>`+[-36,-22,-8,6,20,34].map(x=>block(x-3,-30,7,30,'#2f4a7a')).join('')
  +block(-10,-6,20,8,POLE)+sv('M-13 -34h26q0 18-13 22q-13-4-13-22zM-13 -30q-9 0-8 6q1 6 10 6M13 -30q9 0 8 6q-1 6-10 6M-3 -12h6v7h-6z','#ffd45e')];

// where each place sits, on a wide screen and on a narrow one
const ROADWIDE={w:900,h:500,at:[[85,455],[235,385],[385,450],[465,310],[620,375],[650,205],[815,150]]};
const ROADTALL={w:380,h:860,at:[[95,825],[280,720],[100,610],[280,500],[100,385],[280,265],[185,130]]};
const PLACENAMES=()=>['Junior years',...LADDER.map(q=>q.name)];
const roadAt=()=>C.jr?0:stageOf()+1;
function roadPath(P){let d=`M${P[0]}`;for(let i=1;i<P.length;i++){const a=P[i-2]||P[i-1],b=P[i-1],c=P[i],e=P[i+1]||c;
  d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6},${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6},${c}`}return d}
function mapSVG(M){
 const {w,h,at}=M,now=roadAt();
 const ridge=(y,amp,n,col,seed)=>{let d=`M0 ${h}V${y}`;for(let i=1;i<=n;i++){const x=w*i/n,q=Math.sin(seed+i*2.3)*amp;d+=`L${x-w/n/2} ${y-amp-q}L${x} ${y+q*.4}`}return `<path d="${d}V${h}Z" fill="${col}"/>`};
 const pines=(n,y,spread,col)=>Array.from({length:n},(_,i)=>{const x=(i*97.3+31)%w,v=y+((i*57)%spread),s=7+(i%4)*2;return `<path d="M${x} ${v-s*2.4}l${s} ${s*2.4}h${-s*2}z" fill="${col}"/>`}).join('');
 return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="msky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#243a6b"/><stop offset=".55" stop-color="#d9784a"/><stop offset="1" stop-color="#ffd59a"/></linearGradient></defs>
 <rect width="${w}" height="${h}" fill="url(#msky)"/><circle cx="${w*.2}" cy="${h*.14}" r="${w>500?34:26}" fill="#ffe9b0" opacity=".9"/>
 ${ridge(h*.3,h*.07,w>500?6:3,'#8a5f7d',1)}${ridge(h*.42,h*.05,w>500?8:4,'#5d5a7a',4)}${ridge(h*.55,h*.025,w>500?5:3,'#4d7a55',2)}${pines(w>500?34:22,h*.52,h*.06,'#355c43')}${ridge(h*.72,h*.022,w>500?4:2,'#3c6a49',5)}${pines(w>500?20:16,h*.76,h*.2,'#2c5139')}
 <path d="${roadPath(at)}" fill="none" stroke="#3a2114" stroke-width="17" stroke-linecap="round" opacity=".55" transform="translate(0 4)"/>
 <path d="${roadPath(at)}" fill="none" stroke="#e8c896" stroke-width="13" stroke-linecap="round"/>
 <path d="${roadPath(at)}" fill="none" stroke="#fbf3e2" stroke-width="2.5" stroke-dasharray="9 11"/>
 ${now?`<path d="${roadPath(at.slice(0,now+1))}" fill="none" stroke="#f6b73c" stroke-width="7" stroke-linecap="round"/>`:''}
 ${at.map(([x,y],i)=>`<g transform="translate(${x} ${y-4})"${i>now?' class="far"':''}><ellipse cx="0" cy="4" rx="64" ry="13" fill="#1a0a0266"/><ellipse cx="0" cy="0" rx="62" ry="12" fill="${i===now?'#f6b73c':i<now?'#e8c896':'#8b8798'}" stroke="${LN}" stroke-width="2"/>${PLACES[i]()}</g>`).join('')}</svg>`}

function stopHTML(k){
 const names=PLACENAMES(),now=roadAt(),state=k<now?'did':k===now?'now':'far';
 if(!k)return `<h3>Junior years</h3><p class="rstate ${state}">${state==='now'?'You are here':'Behind you'}</p><p>Ages 16 and 17. Two short seasons to learn the basics, with nothing riding on them but confidence and pocket money.</p>`;
 const i=k-1,q=LADDER[i],r=C.road?.[i],seasons=r?C.season-r.from+1:0;
 const status=state==='now'?`You are here${seasons>1?`, ${ordinal(seasons)} season at this stage`:''}`:state==='did'?(r?`Passed. First match here in season ${r.from}`:'Passed')
  :i===now?'Next. '+(q.need?`Needs Overall ${q.need} and a top finish`:'Needs a top finish'):q.need?`Needs Overall ${q.need}`:'Further up the road';
 // further up the road, only the name and the way there
 if(state==='far'&&i!==now)return `<h3>${names[k]}</h3><p class="rstate far">${status}</p>`;
 const opens=Object.keys(LOCKS).filter(id=>isLocked(id)&&opensAt(id)===i).map(id=>LOCKS[id].name);
 if(state==='far')return `<h3>${names[k]}</h3><p class="rstate far">${status}</p>${opens.length?`<p>Opens there: ${andList(opens)}.</p>`:''}`;
 const record=r&&r.n?`<dl class="rrec"><div><dt>Matches</dt><dd>${r.n}</dd></div><div><dt>Wins</dt><dd>${r.w}</dd></div><div><dt>Podiums</dt><dd>${r.pod}</dd></div><div><dt>Best average</dt><dd>${r.a?r.a.toFixed(2):'–'}</dd></div></dl>`:`<p class="key">${state==='far'?'Nothing shot here yet.':'No matches on record here.'}</p>`;
 return `<h3>${names[k]}</h3><p class="rstate ${state}">${status}</p><p>${q.what}</p>${record}
  <p class="rgoal"><b>${i<5?'To move on:':'The last goal:'}</b> ${q.goal}</p>
  <ul class="revents">${Object.values(q.ev).map(e=>`<li><b>${e.name}</b><span>${e.n} shots, ${e.field} shooters${e.final?', with a final':''}. ${cash(e.prize[0])} to the winner.</span></li>`).join('')}</ul>`}

function pathDlg(){
 const tall=innerWidth<700,M=tall?ROADTALL:ROADWIDE,names=PLACENAMES(),now=roadAt();
 openDlg(`<h2 id="dt">Career map</h2><p>${C.jr?'Two junior seasons, then the road opens.':goalText()} Press a place to read about it.</p>
 <div class="cmap${tall?' tall':''}">${mapSVG(M)}${M.at.map(([x,y],i)=>`<button type="button" class="stop ${i<now?'did':i===now?'now':'far'}" data-stop="${i}" style="left:${x/M.w*100}%;top:${y/M.h*100}%" aria-label="${names[i]}${i===now?', you are here':''}" aria-pressed="false"><span>${i<now?'✓ ':''}${names[i]}</span></button>`).join('')}
  <div class="you" style="left:${(M.at[now][0]+(M.at[now][0]>M.w*.7?-66:66))/M.w*100}%;top:${M.at[now][1]/M.h*100}%" aria-hidden="true">${figure(C.look,C.jr?{}:shown())}</div></div>
 <div id="stopinfo" aria-live="polite"></div>
 <p class="key">${temperOf().name} this year.</p>${acts([['no','Back to the season']])}`,'no',true);
 $('dlg').classList.add('map');$('no').dataset.esc=1;on('no',()=>C.jr?jrHub():hub());
 const show=k=>{$('stopinfo').innerHTML=stopHTML(k);$('dlg').querySelectorAll('[data-stop]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.stop===k))};
 $('dlg').querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>{audio();playSound('click');show(+b.dataset.stop);if(tall)$('stopinfo').scrollIntoView({block:'nearest'})});show(now);
 if(tall)$('dlg').querySelector('.stop.now').scrollIntoView({block:'center'})} // the narrow road is taller than the screen
