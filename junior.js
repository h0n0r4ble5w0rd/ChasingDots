// The junior years: ages 16 and 17, two short seasons of 14 weeks before the adult career. One thing a week,
// four meets a season, pocket money instead of wages, and most of the club house still shut.
const JR={weeks:14,meets:{4:'Autumn junior shoot',8:'Winter indoor meet',11:'County junior cup',14:'Junior championship'},
 field:[[8.5,8.7,8.9,9.1],[8.9,9.1,9.25,9.45]],shots:6,prize:[40,25,15], // set against real playtests: a tidy junior shoots about 9.5
 // the first level of a few things, priced in credits
 kit:['ears','glasses','cap','pellets','sling','glove','mat','stand','boots','trigger','sights','jacket']};
// the three meets before the championship go by a different name each year
const JRNAMES={4:['Autumn junior shoot','Conker junior shoot','Half term junior shoot','Apple day junior shoot'],8:['Winter indoor meet','Frost junior meet','Lamplighter junior meet','Midwinter junior meet'],11:['County junior cup','Valley junior cup','Young guns cup','First colors cup']};
const jrName=w=>{const L=JRNAMES[w];return L?L[Math.floor(seeded(worldSeed(),'jrmeet',C.jr.y,w)()*L.length)]:JR.meets[w]||null};
const jrMeet=()=>jrName(C.jr.w);
const jrNextMeet=()=>{for(let w=C.jr.w;w<=JR.weeks;w++)if(JR.meets[w])return {w,name:jrName(w)};return null};
const jrFirst=()=>({y:1,w:1,cr:0,recent:[],log:[]});
const jrPrice=q=>q.ups[0][1];

/* ---------- One thing a week ---------- */
const jrGain=(k,m)=>2.6*(.45+.55*m)*Math.max(0,1-C.stats[k]/85)*traitTrain(k)*(C.fresh<30?.6:1);
const jrSkillGain=(k,m)=>2.4*(.45+.55*m)*Math.max(0,1-C.skill[k]/85)*(C.fresh<30?.6:1);
// the same pairs as an adult's tasks: a proficiency and a skill each week, with the exercise changing week about
function jrActs(){
 return [...ORDER.map(k=>{const sk=TASKS[k].skill,x=exercise(taskPlay(k));return {id:k,name:STAT[k],icon:k,group:'Drill',tire:14,value:`${Math.round(C.stats[k])}, and ${SKILL[sk]} ${Math.round(C.skill[sk])}`,text:`Builds ${STAT[k]} and ${SKILL[sk]}. This time: ${x.name.toLowerCase()}. ${x.text}`,keys:{nofire:x.nofire},
   play:()=>{const p=x.play();p.st.venue='hall';p.opt.pressure=0;return p},mark:x.mark,
   run:m=>{const g=jrGain(k,m),h=jrSkillGain(sk,m)*.8;C.stats[k]=clamp(C.stats[k]+g,1,statCap());trainSkill(sk,h);taskDone(k);return `${STAT[k]} +${g.toFixed(1)}, ${SKILL[sk]} +${h.toFixed(1)}`}}}),
  {id:'intel',name:'Read up',icon:'intel',group:'Other',tire:4,value:`Intel ${Math.floor(soc('intel'))}`,text:'Old rulebooks, shooting magazines and other people’s diaries.',run:()=>{const g=jrSkillGain('adp',.5)*.5;trainSkill('adp',g);return `Intel +${gainSoc('intel',2.6).toFixed(1)}, Adaptability +${g.toFixed(1)}`}},
  {id:'charm',name:'Help at the club',icon:'charm',group:'Other',tire:6,value:`Charm ${Math.floor(soc('charm'))}`,text:'Hang targets, sweep up and get to know people.',run:()=>{const g=jrSkillGain('adp',.5)*.5;trainSkill('adp',g);return `Charm +${gainSoc('charm',2.6).toFixed(1)}, Adaptability +${g.toFixed(1)}`}},
  {id:'rest',name:'A week off',icon:'rest',group:'Other',tire:-35,value:'+35 freshness',text:'School, friends and sleep. Your arms will thank you.',run:()=>{C.conf=clamp(C.conf+Math.sign(50-C.conf)*Math.min(4,Math.abs(50-C.conf)),0,100);return 'Rested'}}]}
function jrSpend(a,m){const got=a.run(m);C.fresh=clamp(C.fresh-a.tire,0,100);return got}

// the week turns over: pocket money comes in, and after week 14 so does a birthday
function jrAdvance(news){
 const j=C.jr,allow=storyOf()?.allow||20;C.fresh=clamp(C.fresh+8,0,100);
 if(j.w>=JR.weeks){
  if(j.y>=2){jrGraduate(news);return}
  j.y=2;j.w=1;j.cr+=allow;C.age=17;C.fresh=100;C.news=`${news} You’re 17. One more junior season, and the fields are a little sharper.`;saveC();jrHub();return}
 j.w++;j.cr+=allow;C.news=`${news} ${cash(allow).replace('$','')} credits of pocket money came in.`;saveC();jrHub()}
function jrGraduate(news){
 const left=C.jr.cr,gift=C.heir?headStart():null,money=120+Math.min(300,left)+(gift?.money||0),h=C.jh;
 if(gift)ORDER.forEach(k=>{C.stats[k]=clamp(C.stats[k]+gift.stats,1,Math.max(statCap(),C.stats[k]))});
 Object.assign(C,{jr:null,age:18,season:1,week:1,day:1,cal:baseCal(),done:{},tier:0,money,fresh:100,
  news:'You’re 18. Your first grown-up meet is on day 18: go and see what it feels like.'});saveC();shut();go('hub');
 openDlg(`<h2 id="dt">Junior years, done</h2><p>${news}</p><p>Two seasons: ${h.n} ${h.n===1?'meet':'meets'}, ${h.m[0]} gold, ${h.m[1]} silver and ${h.m[2]} bronze${h.best?`, best ${h.best.toFixed(2)} a shot`:''}.</p><p>From here the season is 100 days, money is in dollars, and you have <b>${cash(money)}</b> to start. Teams, coaches, sponsors and the rest open as you earn them.</p>${gift?`<p class="aim"><b>Your Legacy head start:</b> ${giftWords(gift)}, already added.</p>`:''}${acts([['go','Start my first adult season']])}`,'go');on('go',hub)}

function jrSession(id){
 const a=jrActs().find(q=>q.id===id);if(!a||jrMeet())return;
 openDlg(`<h2 id="dt">${a.name}</h2><p>${a.text}</p><p class="take"><b>One week.</b> ${a.tire>0?`${a.tire} freshness, leaving ${Math.max(0,C.fresh-a.tire)}.`:`You have ${C.fresh} freshness.`}</p>${C.fresh<30&&a.tire>0?'<p class="lock">You’re tired, so you’ll learn less. A week off would help.</p>':''}
  <div class="acts">${a.play?`<button class="go" id="go">Do the drill</button><button class="alt" id="auto">Routine practice</button>`:`<button class="go" id="go">${a.id==='rest'?'Take the week off':'Spend the week'}</button>`}<button class="alt" id="no" data-esc="1">Back</button></div>`,'go');
 on('no',jrHub);
 const finish=m=>jrAdvance(`${jrSpend(a,m)}.`);
 on('auto',()=>finish(.25));
 on('go',()=>{if(!a.play){finish();return}const {st,opt}=a.play();Object.assign(st,{quit:jrHub,quitText:'Back to the week',done:r=>{const m=clamp(a.mark(r),0,1);shut();finish(m)}});st.opt=opt;begin(st,opt);shut()})}
// let the weeks run up to the next meet: your weakest first, and a week off when tired
function jrRoutine(){
 const L=[];while(C.jr&&!jrMeet()&&L.length<JR.weeks){const all=jrActs(),a=C.fresh<45?all.find(q=>q.id==='rest'):all.find(q=>q.id===(nextDrill()||weakest(1)[0]));L.push(jrSpend(a,.25));
  if(C.jr.w>=JR.weeks)break;C.jr.w++;C.jr.cr+=storyOf()?.allow||20;C.fresh=clamp(C.fresh+8,0,100)}
 C.news=L.length?`${plural(L.length,'week')} of routine: ${L.join(', ')}.`:'';saveC();jrHub()}

/* ---------- Meets ---------- */
function jrEnter(){
 if(newTo(C.cls))return firstMatch(C.cls,jrEnter);
 const j=C.jr,n=JR.shots,i=Object.keys(JR.meets).indexOf(String(j.w)),champ=j.w===JR.weeks,name=jrMeet();
 const avg=JR.field[j.y-1][i]+((cls().shift||0)+(EVEN[C.cls]||0))*.6,field=pickShooters(homeLand(),7,new Set(),0,seeded(worldSeed(),'jr',j.y,j.w)).map(q=>{const own=clamp(avg+gauss()*.3,5,10.4);return {n:NAMES[q],...oppCard(n,()=>own)}});
 const board=()=>{const k=run.shots.filter(s=>!s.sighter&&s.landed).length,L=order([...field.map(o=>sofar(o,run.t)),{n:C.name,v:r3(total()),x:r3(exactTotal()),ins:myIns(),k,me:1}]);
  paintBoard(L.some(q=>q.k)?`<ol>${around(L)}</ol><p class="key">Small figure: shots fired.</p>`:`<p>${name}. ${L.length} juniors on the line. Standings fill in as everyone fires.</p>`)};
 timeField(field,n,n*36);
 M=null;
 const line=lineFor({name,day:j.w},[],field,[],1),start=()=>{const st=lineStage({venue:'hall',name,line,n,sight:3,time:n*36,board,onLand:board,tick:board,quit:jrHub,quitText:'Leave the meet',done:()=>{shut();jrResult(field,name,champ)}});
  st.opt={F:classFeel(),pressure:champ?.2:.08};begin(st,st.opt);shut()};
 openDlg(`<h2 id="dt">${name}</h2>${lineCardHTML()}<p class="linewords">${lineWords(line)}</p><p>${field.length+1} juniors at ${esc(rangeFor())}, ${n} shots each.</p>${acts([['go','Walk out'],['no','Not yet']])}`,'go');
 drawLineCard(line,name);on('go',start);on('no',jrHub)}
function jrResult(field,name,champ){
 const n=JR.shots,mine=r3(total()),ins=myIns(),avg=mine/n,L=order([...field.map(o=>({n:o.n,v:o.v,x:o.x,ins:o.ins})),{n:C.name,v:mine,x:r3(exactTotal()),ins,me:1}]);
 const place=L.findIndex(q=>q.me)+1,prize=(JR.prize[place-1]||0)*(champ?2:1),h=C.jh,j=C.jr;
 const moved=confAfter({avg,place,field:L.length,gentle:true,past:j.recent});
 j.recent=[...j.recent,avg].slice(-4);j.log=[...j.log,{y:j.y,w:j.w,a:Math.round(avg*100)/100,p:place}].slice(-8);j.cr+=prize;
 h.n++;h.best=Math.max(h.best,Math.round(avg*100)/100);if(place<=3)h.m[place-1]++;if(champ&&place===1)h.champ++;
 for(const k of ORDER)C.stats[k]=clamp(C.stats[k]+(k==='s'?1:.6)*traitTrain(k)*Math.max(0,1-C.stats[k]/85),1,statCap());
 C.fresh=clamp(C.fresh-14,0,100);if(place<=3)playSound('cheer');
 const news=`${name}: ${ordinal(place)} of ${L.length} with ${fmt(mine,ins)}.`;post('Meet',`${news}${prize?` ${prize} credits.`:''}`);saveC();
 openDlg(`<h2 id="dt">${champ&&place===1?'Junior champion':`${ordinal(place)} of ${L.length}`}</h2><p>${name}: <b>${fmt(mine,ins)}</b>, ${avg.toFixed(2)} a shot.</p><ol class="miniboard">${around(L)}</ol>${prize?`<p>${prize} credits for ${champ?'the championship podium':'a podium'}.</p>`:''}<p>${confNote(moved)}</p>${acts([['go','Continue']])}`,'go');on('go',()=>jrAdvance(news))}
function jrSitOut(){C.fresh=clamp(C.fresh+20,0,100);jrAdvance(`You sat out the ${jrMeet().toLowerCase()}.`)}

/* ---------- The junior shop: one level of the basics ---------- */
function jrShop(){
 const list=JR.kit.map(id=>KIT.find(q=>q.id===id)).filter(Boolean);
 openDlg(`<h2 id="dt">Junior kit</h2><p class="purse">You have <b>${C.jr.cr} credits</b></p><p>Hand-sized versions of the real shop. What you buy here stays with you as an adult, and leftover credits (up to 300) become dollars.</p><div class="cards">${list.map(q=>{const has=C.gear[q.id]>0,can=!has&&C.jr.cr>=jrPrice(q);
  return `<article class="card item${has?' mine':''}"><div class="who"><h3>${q.ups[0][0]}</h3><span>${q.name}</span></div><div class="swap">${gearPic(q.id,1,C.gear)}</div><p class="nums">${itemFx(q,1)}</p><footer><span>${has?'Yours':`${jrPrice(q)} credits`}</span>${has?'':`<button class="${can?'go':'alt'}" data-j="${q.id}" aria-label="Buy ${q.ups[0][0]} for ${jrPrice(q)} credits"${can?'':' disabled'}>Buy</button>`}</footer></article>`}).join('')}</div>${acts([['no','Back to the week']])}`,'no',true);
 $('no').dataset.esc=1;on('no',jrHub);
 $('dlg').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{audio();const q=KIT.find(x=>x.id===b.dataset.j);if(C.gear[q.id]||C.jr.cr<jrPrice(q))return;C.jr.cr-=jrPrice(q);C.gear[q.id]=1;playSound('bolt');saveC();keepScroll(jrShop)})}

/* ---------- The junior club house ---------- */
const JRLOCKS=[['coach','Coaches','team'],['team','Team','team'],['sponsors','Sponsors','charm'],['world','World','world']];
function jrLocked(name){openDlg(`<h2 id="dt">${name}</h2><div class="lockbox"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON.lock}"/></svg><div><p><b>Locked while you’re a junior.</b> It opens in your adult career, from age 18.</p><p>For now, practice, learn and enjoy your meets.</p></div></div>${acts([['no','Back to the week']])}`,'no',true);$('no').dataset.esc=1;on('no',jrHub)}
function jrHub(){
 shut();stage=null;run=null;mood='morning';go('hub');
 const j=C.jr,m=jrMeet(),n=jrNextMeet(),score=Math.round(rating()),allow=storyOf()?.allow||20;
 $('hbar').innerHTML=`${MARK}${crest([TOP[C.look.top][0],TOP[C.look.top][1]])}<div><b>${esc(C.name)}</b><span>Age ${C.age}, junior</span></div><div><b>${j.cr} credits</b><span>${allow} a week</span></div>${inboxButton()}<button id="hmenu">Menu</button>`;
 $('hnav').innerHTML=`<div class="navdo"><button data-j="shop">${ic('shop')}<span>Junior kit</span></button><button data-j="look">${ic('person')}<span>Look</span></button>${JRLOCKS.map(([id,name,icon])=>`<button class="locked" data-lock="${name}">${ic(icon)}<span>${name}<small>From age 18</small></span></button>`).join('')}</div><button class="view" data-j="records">${ic('stats')}<span>Records<small>Look only</small></span></button>`;
 $('hday').innerHTML=`<div class="daynum"><h2>Week <b>${j.w}</b></h2><p>of ${JR.weeks}, junior season ${j.y} of 2</p></div><ol class="weeks" aria-label="Weeks of the season">${Array.from({length:JR.weeks},(_,i)=>`<li class="${i+1<j.w?'done':i+1===j.w?'now':''}${JR.meets[i+1]?' meet':''}"${JR.meets[i+1]?` title="${JR.meets[i+1]}"`:''}>${i+1}</li>`).join('')}</ol><p class="goal">Learn the sport. The marked weeks are meets, and nothing rides on them but your confidence and some pocket money.</p>${C.heir?`<p class="goal">Waiting for you at 18: your Legacy head start of ${giftWords(headStart())}.</p>`:''}`;
 $('halerts').innerHTML=C.news?`<p class="news">${esc(C.news)}</p>`:'';
 $('hswitch').innerHTML=`<button type="button" data-v="plan">Plan my week</button><button type="button" data-v="stats">My stats, ${score}</button>`;
 $('hnext').innerHTML=m?`<div class="event hall"><p class="when">This week: junior meet</p><h2>${m}</h2><p>At ${esc(rangeFor())}. ${JR.shots} shots of ${cls().name} against seven other juniors, with three sighters. Cards count ${SCALES[scoreDp()][1]}, and dead center is 11. No entry fee. A podium pays ${JR.prize.join(', ')} credits${j.w===JR.weeks?', doubled for the championship':''}.</p><div class="eacts"><button class="go" id="jgo">Shoot the meet</button><button class="alt" id="jskip">Sit it out</button></div></div>`
  :`<div class="event soon"><p class="when">Next meet, in ${plural(n.w-j.w,'week')}</p><h2>${n.name}</h2><p>Week ${n.w}. You have until then to practice.</p></div>`;
 // one gentle pointer for someone who doesn't know what to pick: rest if worn out, else the weakest proficiency
 const tip=C.fresh<45?'rest':nextDrill();
 const tile=a=>`<button data-a="${a.id}"${ORDER.includes(a.id)?` data-k="${a.id}"`:''}>${a.id===tip?'<small class="tag">Suggested</small>':''}${ic(a.icon)}<b>${a.name}</b><span>${a.value}</span><i class="do">${a.group==='Drill'?'Train':'Go'}</i></button>`;
 $('htime').innerHTML=m?`<h2>Meet week</h2><p>Shoot the meet, or sit it out, to move on.</p>${jrFresh()}`:`<div class="freehead"><h2>This week</h2><p>Pick one thing.</p></div>${jrFresh()}<div class="quick"><button class="alt" id="jrun">Practice on routine up to the next meet</button></div><div class="grid">${jrActs().map(tile).join('')}</div>`;
 const s=storyOf(),t=traitOf(C);
 $('hstats').innerHTML=`<div class="rating"><i>${score}</i><div><b>Overall</b><span>Junior${C.jh.m.some(Boolean)?`<em>${C.jh.m.map((v,i)=>v?`<i class="medal m${3-i}"></i>${v}`:'').join(' ')}</em>`:''}</span></div></div>${confBar()}<div class="wheels"><section><h3>Proficiencies</h3>${radar()}</section><section><h3>Skills</h3>${skillWheel()}</section></div>${t?`<p class="who-you"><b>${t.name}.</b> ${traitText(t)}${s?` ${s.name}.`:''}</p>`:''}`;
 $('hswitch').querySelectorAll('button').forEach(b=>b.onclick=()=>{audio();playSound('click');showView(b.dataset.v)});showView(hubView);
 on('hinbox',()=>{audio();playSound('click');inboxDlg()});on('hmenu',title);on('jgo',jrEnter);on('jskip',jrSitOut);on('jrun',jrRoutine);
 $('htime').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{audio();jrSession(b.dataset.a)});
 $('hnav').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{audio();const k=b.dataset.j;k==='shop'?jrShop():k==='look'?lookDlg():openGroup('records')});
 $('hnav').querySelectorAll('[data-lock]').forEach(b=>b.onclick=()=>{audio();jrLocked(b.dataset.lock)});
 layout();$('hub').scrollTop=0;
 if(C.tut.on&&!C.tut.jr&&!m)hubTour()}
const jrFresh=()=>`<div class="freshline${C.fresh<30?' tired':''}"><b>Freshness ${C.fresh}</b><span><u style="width:${C.fresh}%"></u></span><small>${C.fresh<30?'Tired: you’ll learn less. A week off helps.':'A little comes back every week.'}</small></div>`;

/* ---------- What the save keeps ---------- */
function juniorOf(o){
 const j=o.jr,h=o.jh,int=(v,a,b)=>Math.round(num(v,a,b));
 return {jr:j&&typeof j==='object'?{y:int(j.y,1,2),w:int(j.w,1,JR.weeks),cr:int(j.cr,0,5000),recent:(Array.isArray(j.recent)?j.recent:[]).slice(-4).map(v=>num(v,0,11)),
   log:(Array.isArray(j.log)?j.log:[]).slice(-8).map(q=>({y:int(q?.y,1,2),w:int(q?.w,1,JR.weeks),a:num(q?.a,0,11),p:int(q?.p,0,99)}))}:null,
  jh:{n:int(h?.n,0,20),best:num(h?.best,0,11,0),m:[0,1,2].map(i=>int(h?.m?.[i],0,20)),champ:int(h?.champ,0,2)}}}
