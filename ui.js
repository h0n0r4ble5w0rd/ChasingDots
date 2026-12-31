// The look of Chasing Dots: the mark, the dots, the profile chart, the shot strip and what happens when a shot lands

const dots=(on,of)=>`<span class="dots" role="img" aria-label="${on} of ${of}">${Array.from({length:of},(_,i)=>`<i${i<on?' class="on"':''}></i>`).join('')}</span>`;
// the mark: three shots walking in to the center of a target
const MARK=`<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><circle cx="28" cy="20" r="18" fill="#fbfaf4"/><circle cx="28" cy="20" r="12" fill="#14213d"/><circle cx="28" cy="20" r="6" fill="none" stroke="#fbfaf4" stroke-width="1.5"/><circle cx="5" cy="43" r="3" fill="#ffd45e"/><circle cx="13" cy="35" r="3.8" fill="#ffd45e"/><circle cx="28" cy="20" r="3.6" fill="#cf1f2b"/><circle cx="20" cy="28" r="4.4" fill="#ffd45e"/></svg>`;
const trophy=()=>`<svg class="trophy" viewBox="0 0 48 56" aria-hidden="true"><path d="M13 6h22v14q0 13-11 15-11-2-11-15z" fill="#f2b824" stroke="#14213d" stroke-width="2.5"/><path d="M13 11H5q0 13 11 14M35 11h8q0 13-11 14" fill="none" stroke="#14213d" stroke-width="2.5"/><path d="M21 35h6v9h-6z" fill="#c4921a"/><path d="M12 44h24v8H12z" fill="#14213d"/><circle cx="24" cy="17" r="5" fill="#fbfaf4"/><circle cx="24" cy="17" r="2" fill="#cf1f2b"/></svg>`;
const shooterFace=i=>portrait([i%5,(i*3)%5,(i*7)%6,i%4]);
const versus=(a,b,team)=>`<div class="versus"><div>${team?crest(teamOf().col):myFace()}<b>${esc(a)}</b></div><em>v</em><div>${team?crest(['#2b3852','#8896ad']):shooterFace(Math.max(0,NAMES.indexOf(b)))}<b>${esc(b)}</b></div></div>`;

/* ---------- The wheels: eight proficiencies, core and position by turns, and the seven skills beside them ---------- */
function wheel(A,label){ // [name, value, what full is, a class for its name]
 const n=A.length,at=(i,f)=>{const a=-Math.PI/2+i*TAU/n;return [(130+Math.cos(a)*72*f).toFixed(1),(100+Math.sin(a)*72*f).toFixed(1)]},ring=f=>A.map((_,i)=>at(i,f).join(',')).join(' ');
 const f=([,v,full],i)=>clamp(v/full,.03,1);
 return `<svg class="radar" viewBox="-44 0 348 200" role="img" aria-label="${label}: ${A.map(([n,v])=>`${n} ${Math.round(v)}`).join(', ')}">
 ${[1,.75,.5,.25].map((r,i)=>`<polygon points="${ring(r)}" fill="${i%2?'#3a100033':'#3a100059'}" stroke="#ffe2c655"/>`).join('')}${A.map((_,i)=>`<path d="M130 100L${at(i,1).join(' ')}" stroke="#ffe2c640"/>`).join('')}
 <polygon points="${A.map((a,i)=>at(i,f(a,i)).join(',')).join(' ')}" fill="#ffc84566" stroke="#ffd45e" stroke-width="2" stroke-linejoin="round"/>
 ${A.map((a,i)=>`<circle cx="${at(i,f(a,i))[0]}" cy="${at(i,f(a,i))[1]}" r="3.6" fill="#fff4e8" stroke="#14213d" stroke-width="1.5"/>`).join('')}
 ${A.map(([n,v,,k],i)=>{const [x,y]=at(i,1.22),c=Math.cos(-Math.PI/2+i*TAU/A.length),s=Math.abs(c)<.2?'middle':c>0?'start':'end';return `<text${k?` class="${k}"`:''} x="${x}" y="${y}" text-anchor="${s}" dominant-baseline="middle"><tspan>${n}</tspan> <tspan font-weight="900">${Math.round(v)}</tspan></text>`}).join('')}</svg>`}
function radar(){
 const scale=Math.max(BASECAP,...ORDER.map(k=>effStat(k)));
 return wheel(pairs().map(k=>[k==='s'?'Stress':STAT[k],effStat(k),scale,POS.includes(k)?'pos':'']),'Proficiencies')}
function skillWheel(){
 const K=['adp','trg','foc','vis','bal','intel','charm'],scale=Math.max(100,...K.map(k=>effStat(k))); // the long name goes on top, where there's room
 return wheel(K.map(k=>[SKILL[k],effStat(k),scale]),'Skills')}

/* ---------- On the line: every shot for score is a dot ---------- */
const dotTone=v=>v>=10.3?'gold':v>=9.3?'good':v>=8?'mid':'poor';
function shotStrip(){
 const el=$('strip');if(!stage||!run||knock()||stage.track||stage.lesson){el.hidden=true;return}
 // a long match is shown a series at a time: tens, or one position each in three positions
 const L=run.shots.filter(s=>!s.sighter),done=L.filter(s=>s.landed),n=Number.isFinite(stage.n)?stage.n:10,size=stage.series||(n>12?10:Math.min(n,12)),part=Number.isFinite(stage.n)?Math.floor(Math.max(0,L.length-1)/size):0,first=Number.isFinite(stage.n)?part*size:Math.max(0,L.length-n),show=Math.min(size,n-first);
 const sums=[];if(Number.isFinite(stage.n)&&n>size)for(let i=0;(i+1)*size<=done.length;i++)sums.push(done.slice(i*size,(i+1)*size).reduce((a,s)=>a+s.score,0));
 el.hidden=false;
 const tot=done.reduce((a,s)=>a+s.score,0),avg=done.length?tot/done.length:0;
 const dp=shotDp(),whole=dp===0,tally=(L,v)=>v.toFixed(dp)+(whole?`-${insOf(L.map(exactOf))}`:''),last=done.at(-1),html=`<ol class="dp${dp}">${Array.from({length:show},(_,k)=>{const s=L[first+k];return s&&s.landed?`<li class="${s.score===11?'gold perfect':dotTone(exactOf(s))}${s===last?' new':''}">${s.score.toFixed(s.dp??dp)}</li>`:`<li class="${s?'flying':''}"></li>`}).join('')}</ol>
 ${done.length?`<p><span class="tot">Total <b>${tally(done,tot)}</b>. </span>${sums.map((v,i)=>`${stage.series?P3NAME[P3ORDER[i]]:`Series ${i+1}`} <b>${tally(done.slice(i*size,(i+1)*size),v)}</b>, `).join('')}${sums.length?'average':'Average'} <b>${avg.toFixed(Math.max(2,dp))}</b>${Number.isFinite(stage.n)&&done.length<stage.n?`, on pace for <b>${(avg*stage.n).toFixed(dp)}</b>`:''}</p>`:''}`;

 if(el.drawn!==html)el.innerHTML=el.drawn=html} // only when it changes, so the dots don't keep popping
function impact(s){ // remembered in target space, so the ripple stays with the card as you move
 if(!carded()||s.miss)return;run.fx={t:now,x:s.to.x,y:s.to.y,v:exactOf(s),text:s.score.toFixed(s.dp??1),sighter:s.sighter}}
function drawImpact(c,sx,sy){
 const f=run.fx;if(!f)return;const q=(now-f.t)/1.1;if(q>=1){run.fx=null;return}
 const x=sx(f.x),y=sy(f.y),R=scope.r,gold=f.v>=10.3&&!f.sighter,col=f.sighter?'#8fa3b8':gold?'#ffb81c':f.v>=9.3?'#1c74b0':'#cf1f2b';
 c.save();c.globalAlpha=1-q;c.strokeStyle=col;c.lineWidth=4*(1-q)+1;
 for(const k of calm.matches?[.5]:[q,q*.6]){c.beginPath();c.arc(x,y,8+R*.3*k,0,TAU);c.stroke()}
 if(gold&&!calm.matches){c.fillStyle=col;for(let i=0;i<14;i++){const a=i/14*TAU+f.v,d=R*(.08+.55*q*(i%3?1:.7));c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d+R*.2*q*q,4*(1-q)+1,0,TAU);c.fill()}}
 c.restore()}
function drawScore(c){ // the number rises off the top of the scope
 const f=run.fx;if(!f||!f.v)return;const q=(now-f.t)/1.1,S=scope,R=S.r,size=Math.max(26,R*.2),y=S.y-R*.58-(calm.matches?0:q*R*.12);
 c.save();c.globalAlpha=clamp((1-q)*2.2,0,1);c.font=`900 ${size}px Archivo,Arial`;c.textAlign='center';c.textBaseline='middle';
 const t=f.text,w=c.measureText(t).width+size*.8;c.fillStyle=f.sighter?'#4b5876':f.v>=10.3?'#f2b824':f.v>=9.3?'#14213d':'#cf1f2b';c.beginPath();c.roundRect(S.x-w/2,y-size*.66,w,size*1.32,size*.66);c.fill();
 c.fillStyle=f.v>=10.3&&!f.sighter?'#14213d':'#fbfaf4';c.fillText(t,S.x,y+1);c.restore()}
function drawBezel(c){ // an anodized orange sight housing, its click marks, and the clock for this shot
 const S=scope,R=S.r,ring=(q,w,col,a0=0,a1=TAU)=>{c.lineWidth=R*w;c.strokeStyle=col;c.beginPath();c.arc(S.x,S.y,R*q,a0,a1);c.stroke()};
 // it stands in front of the range, so it throws a shadow on it
 c.save();c.translate(0,R*.035);ring(1.085,.05,'#14060059');c.restore();
 const g=c.createLinearGradient(S.x-R,S.y-R,S.x+R,S.y+R);g.addColorStop(0,'#ffb46b');g.addColorStop(.26,'#d8681c');g.addColorStop(.6,'#9c3f08');g.addColorStop(1,'#4a1902');
 ring(1.034,.085,g);ring(.997,.02,'#150a05');ring(1.078,.008,'#2c0f02');
 c.lineCap='round';ring(1.056,.014,'#fff1dcc0',Math.PI*1.08,Math.PI*1.43);ring(1.056,.009,'#fff1dc66',Math.PI*.14,Math.PI*.3);c.lineCap='butt';
 c.strokeStyle='#fff0e070';c.lineWidth=1.2;c.beginPath();for(let i=0;i<72;i++){const a=i/72*TAU,o=R*(i%6?1.026:1.012);c.moveTo(S.x+Math.cos(a)*o,S.y+Math.sin(a)*o);c.lineTo(S.x+Math.cos(a)*R*1.042,S.y+Math.sin(a)*R*1.042)}c.stroke();
 if(run.stress>.3)ring(1.1,.03,`rgba(255,48,48,${clamp((run.stress-.3)*1.4,0,.9)*run.beat})`);
 const per=stage.per&&run.per>0&&run.go<=0?clamp(run.per/perOf(run.shots.length),0,1):0;
 if(per){c.lineCap='round';ring(1.1,.034,'#14060080',-Math.PI/2,-Math.PI/2+TAU*per);ring(1.1,.022,run.per<4?'#ff4a3d':'#ffd45e',-Math.PI/2,-Math.PI/2+TAU*per);c.lineCap='butt'}}

/* ---------- Title: sighters walking into the center ---------- */
function chase(){ // a 10 m target as big as the page, and a string of shots closing on the ten
 const holes=[[118,292],[279,296],[284,143],[143,150],[164,238],[238,172],[184,186]],ink='#14213d',paper='#fff1df',out='#ffe9d4';
 const num=(r,n,c)=>[[0,-1],[1,0],[0,1],[-1,0]].map(([x,y])=>`<text x="${200+x*r}" y="${200+y*r+4}" fill="${c}">${n}</text>`).join('');
 $('chase').innerHTML=`<svg viewBox="0 0 400 400" font-family="Archivo,Arial" font-size="11" font-weight="700" text-anchor="middle">
 ${[196,174,152].map(r=>`<circle cx="200" cy="200" r="${r}" fill="none" stroke="${out}" stroke-opacity=".55" stroke-width="1.4"/>`).join('')}${num(185,1,out)}${num(163,2,out)}${num(141,3,out)}
 <defs><radialGradient id="mark10" cx=".34" cy=".28" r=".8"><stop offset="0" stop-color="#3a4d7e"/><stop offset=".55" stop-color="#172343"/><stop offset="1" stop-color="#0c1328"/></radialGradient></defs><circle cx="200" cy="208" r="132" fill="#2e0e00" fill-opacity=".28"/><circle cx="200" cy="200" r="130" fill="url(#mark10)"/>${[108,86,64,42,20].map(r=>`<circle cx="200" cy="200" r="${r}" fill="none" stroke="${paper}" stroke-width="1.2"/>`).join('')}${[119,97,75,53,31].map((r,i)=>num(r,4+i,paper)).join('')}
 ${holes.map(([x,y],i)=>`<circle class="hole" style="animation-delay:${(.2+i*.19).toFixed(2)}s" cx="${x}" cy="${y}" r="7" fill="#ffd45e" stroke="${ink}" stroke-width="2"/>`).join('')}
 <circle class="ring" cx="200" cy="200" r="10" fill="none" stroke="#ffd45e" stroke-width="2.5" opacity="0"/><circle class="hole" style="animation-delay:1.62s" cx="200" cy="200" r="9" fill="#cf1f2b" stroke="${paper}" stroke-width="2.5"/></svg>`}

/* ---------- Who is on the line, and who finished on the podium ---------- */
const faceFor=q=>q.me?myFace():shooterFace(NAMES.indexOf(q.n)>=0?NAMES.indexOf(q.n):q.n.length*7);
function lineup(ev){
 if(ev.kind==='team'||!M.field.length)return'';
 const nem=nemesisHere()?NAMES[nemesis().i]:'',top=M.field.filter(o=>!o.mate).slice().sort((a,b)=>b.a-a.a).slice(0,3);
 if(nem&&!top.some(o=>o.n===nem)){const n=M.field.find(o=>o.n===nem);if(n)top[2]=n}
 return `<div class="lineup" aria-label="The ones to watch">${top.map(o=>`<figure class="${o.n===nem?'nem':''}">${faceFor(o)}<b>${esc(o.n)}</b><span>${o.n===nem?'Nemesis':o===top[0]?'Favorite':'To watch'}</span></figure>`).join('')}<figure class="me">${faceFor({me:1})}<b>${esc(C.name)}</b><span>You</span></figure></div>`}
function podiumHTML(L){
 if(!L||L.length<3)return'';
 return `<div class="podium">${[1,0,2].map(i=>{const q=L[i];return `<figure class="p${i+1}${q.me?' me':''}">${faceFor(q)}<b>${esc(q.n)}</b><span>${fmt(q.v,q.ins)}</span><i>${i+1}</i></figure>`}).join('')}</div>`}

/* ---------- Depth for the places you shoot ---------- */
function clouds(c,p,W,hy,s){const r=rng(23);c.fillStyle=p.snow[0];
 for(let i=0;i<5;i++){const x=r()*W,y=hy*(.07+r()*.3),w=s*(.16+r()*.22),h=s*(.006+r()*.006);c.globalAlpha=.26+r()*.26;c.beginPath();
  for(const [dx,dy,q] of [[0,0,1],[.18,-1.5,.56],[-.22,1.5,.66]])c.roundRect(x+dx*w-w*q/2,y+dy*h,w*q,h,h/2);c.fill()}
 c.globalAlpha=1}
function venueDress(c,v,{cx,cy,bw,bh,T,L,R,W,H,y,r}){
 const lit=v.screen; // arenas get spotlights, smaller halls get hanging lamps
 if(lit){for(const [x0,x1] of [[-.9,-.55],[-.35,-.15],[.35,.15],[.9,.55]]){const g=c.createLinearGradient(0,0,0,H*.85);g.addColorStop(0,'#ffffff3d');g.addColorStop(1,'#ffffff00');poly(c,[[cx+x0*bw*1.6-8,0],[cx+x0*bw*1.6+8,0],[cx+x1*bw+bw*.34,H*.85],[cx+x1*bw-bw*.34,H*.85]],g);c.fillStyle='#fffbe6';c.beginPath();c.arc(cx+x0*bw*1.6,8,7,0,TAU);c.fill()}}
 else for(let i=-2;i<=2;i+=2){const x=cx+i*bw*.62,ly=T*.62;c.strokeStyle='#14213d';c.lineWidth=2;c.beginPath();c.moveTo(x,0);c.lineTo(x,ly);c.stroke();const g=c.createRadialGradient(x,ly+8,4,x,ly+8,bh*.8);g.addColorStop(0,'#fff3c455');g.addColorStop(1,'#fff3c400');c.fillStyle=g;c.fillRect(x-bh,ly-bh*.5,bh*2,bh*1.6);poly(c,[[x-18,ly+10],[x-7,ly-4],[x+7,ly-4],[x+18,ly+10]],'#14213d');c.fillStyle='#ffe9ad';c.fillRect(x-13,ly+9,26,4)}
 // the board over the targets names the day
 const text=stage.name||'Chasing Dots',h=Math.max(20,bh*.24),sy=lit?T+bh*.52:T+h*.35;
 c.font=`800 ${h*.56}px Archivo,Arial`;const wd=Math.min(bw*1.8,c.measureText(text).width+h*2.2);c.fillStyle='#14213d';c.beginPath();c.roundRect(cx-wd/2,sy,wd,h,h*.2);c.fill();
 c.fillStyle='#ffd45e';c.textAlign='center';c.textBaseline='middle';c.fillText(text,cx,sy+h*.54,wd-h*1.6);
 for(const q of [-1,1]){c.fillStyle='#cf1f2b';c.beginPath();c.arc(cx+q*(wd/2-h*.45),sy+h/2,h*.14,0,TAU);c.fill()}}
