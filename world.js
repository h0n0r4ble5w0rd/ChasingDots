// The wider game: score mastery, coaches who work together, the scene you compete in, club upgrades and title defences

/* ---------- Mastery you earn by scoring, not only by winning ---------- */
const PEAK={ar10:[9.2,9.7,10.1,10.35,10.55],r50:[8.6,9.1,9.5,9.8,10.05],r300:[8.1,8.6,9,9.35,9.65],p3:[8.6,9.1,9.5,9.8,10.05],bia:[245,225,208,195,185],rt:[8.3,8.8,9.25,9.6,9.85],ft:[8.3,8.8,9.25,9.6,9.85],rapid:[8.3,8.8,9.25,9.6,9.85],pr50:[9.1,9.55,9.9,10.15,10.4],hft:[8,8.5,8.95,9.3,9.6],lr:[7.8,8.3,8.7,9.05,9.35],sb:[245,225,208,195,185]}; // best match, points a shot (biathlon: seconds a loop)
const FORM={ar10:[9,9.5,9.9,10.2,10.4],r50:[8.4,8.9,9.3,9.65,9.9],r300:[7.9,8.4,8.8,9.2,9.5],p3:[8.4,8.9,9.3,9.65,9.9],bia:[260,236,218,204,192],rt:[8.1,8.6,9.05,9.4,9.65],ft:[8.1,8.6,9.05,9.4,9.65],rapid:[8.1,8.6,9.05,9.4,9.65],pr50:[8.9,9.35,9.7,9.95,10.2],hft:[7.8,8.3,8.75,9.1,9.4],lr:[7.6,8.1,8.5,8.85,9.15],sb:[260,236,218,204,192]}; // average of your last ten
const FORM_N=10,FORM_MIN=5;
const reached=(id,v,L)=>v?L[id].filter(n=>isRace(id)?v<=n:v>=n-1e-9).length:0;
const peakRank=(id,q=C)=>reached(id,q.life?.best?.[id],PEAK),formRank=(id,q=C)=>reached(id,q.life?.top?.[id],FORM);
const scoreRanks=(q=C)=>Object.keys(CLASSES).reduce((a,id)=>a+peakRank(id,q)+formRank(id,q),0);
const scoreText=(id,v)=>isRace(id)?`${raceTime(v)} a loop`:v.toFixed(Math.max(2,scoreDp()));
function recordScore(id,a){const R=C.life.recent[id]=[...(C.life.recent[id]||[]),a].slice(-FORM_N);
 if(R.length>=FORM_MIN){const m=R.reduce((s,v)=>s+v,0)/R.length,t=C.life.top[id];C.life.top[id]=t?(isRace(id)?Math.min:Math.max)(t,m):m}}
function tracks(id){const R=C.life.recent[id]||[],next=(v,L,rank)=>L[id][rank]==null?'Complete':`${v?scoreText(id,v)+', next at ':'Next at '}${scoreText(id,L[id][rank])}`;
 return [['Wins',rankOf(id),MASTERY[rankOf(id)]?`${C.wins[id]} of ${MASTERY[rankOf(id)]} match wins`:'Complete'],
  ['Best match',peakRank(id),next(C.life.best[id],PEAK,peakRank(id))],
  ['Form',formRank(id),R.length<FORM_MIN&&!C.life.top[id]?`${R.length} of ${FORM_MIN} matches shot`:next(C.life.top[id],FORM,formRank(id))]]}
const trackHTML=id=>`<div class="tracks">${tracks(id).map(([n,r,t])=>`<div><b>${n}</b>${dots(r,5)}<span>${t}</span></div>`).join('')}</div>`;

/* ---------- Coaches who work together ---------- */
const SYN=[ // pair, name, what they add at strength one
 ['walt','odile','Back to basics',{fresh:2,train:3}],['walt','benno','Village grit',{drain:.05}],['walt','sunniva','Tea and therapy',{fresh:3,calm:.06}],
 ['walt','imre','Old hands',{window:.03,calm:.05}],['walt','lin','Full circle',{fresh:3,nerve:.03}],['odile','benno','Clean sheet',{train:6}],
 ['odile','sunniva','Study group',{train:4,nerve:.03}],['odile','imre','Shot by shot',{sway:.025,settle:.05}],['odile','lin','Notes and numbers',{train:8}],
 ['benno','sunniva','Unshakeable',{nerve:.06}],['benno','imre','Iron routine',{sway:.035,drain:.04}],['benno','lin','Factory prep',{sighter:1,settle:.05}],
 ['sunniva','imre','Ice and fire',{window:.05,sighter:1}],['sunniva','lin','Mind of a champion',{nerve:.08,train:4}],['imre','lin','The world method',{sway:.05,sighter:1}],
 ['walt','ansa','Slow mornings',{fresh:3}],['benno','ansa','Built to last',{drain:.04}],['odile','teo','Metronome',{settle:.04,train:3}],['imre','teo','Clockwork',{window:.03}],
 ['ansa','teo','Body clock',{drain:.03,settle:.03}],['benno','dagny','Read the day',{sway:.02}],['lin','dagny','Nothing left to chance',{sway:.02,settle:.04}],
 ['sunniva','bram','Quiet mind',{nerve:.05,calm:.06}],['walt','bram','Why you started',{fresh:2,nerve:.02}],['dagny','bram','Unhurried',{calm:.06,window:.02}]];
const SYNSAY={fresh:v=>`+${Math.round(v)} freshness a week`,train:v=>`${Math.round(v)}% better drills`,window:v=>`${Math.round(v*100)}% longer steady breath`,sighter:v=>`${v} more sighter`,
 sway:v=>`${Math.round(v*100)}% less sway`,nerve:v=>`${Math.round(v*100)}% less pressure`,drain:v=>`${Math.round(v*100)}% less arm fatigue`,calm:v=>`${Math.round(v*100)}% quicker to calm`,settle:v=>`${Math.round(v*100)}% quicker to settle`};
const SHRINKS=['sway','nerve','drain','calm','settle'];
const synKey=p=>p[0]+'+'+p[1],coachName=id=>COACHES.find(c=>c.id===id).name;
const synText=(fx,k=1)=>Object.entries(fx).map(([key,v])=>SYNSAY[key](key==='sighter'?v:v*k)).join(', ');
function synergies(q=C){const S=staffOf(q).map(x=>x.id),A=q.alumni||[];
 return SYN.map(p=>{const [a,b]=p,x=S.includes(a),y=S.includes(b),w=q.together?.[synKey(p)]|0;
  return {p,w,str:x&&y?(w>=10?2:w>=4?1.5:1):x&&A.includes(b)||y&&A.includes(a)?.5:0}}).filter(o=>o.str)}
function synFx(key,q=C){const L=synergies(q).filter(o=>o.p[3][key]);
 if(SHRINKS.includes(key))return Math.max(.6,L.reduce((v,o)=>v*(1-o.p[3][key]*o.str),1));
 if(key==='sighter')return L.filter(o=>o.str>=1).reduce((v,o)=>v+o.p[3][key],0);
 return L.reduce((v,o)=>v+o.p[3][key]*o.str,0)}
function synergyTick(){ // a week together deepens a pair, and six weeks with a coach leaves their method with you
 for(const o of synergies())if(o.str>=1)C.together[synKey(o.p)]=(o.w||0)+1;
 if(C.coach&&C.bond>=6&&!C.alumni.includes(C.coach))C.alumni.push(C.coach)}
function synergyHTML(){const L=synergies(),have=staffOf().map(x=>x.id),known=[...new Set([...have,...C.alumni])];
 const hint=COACHES.filter(c=>!have.includes(c.id)).map(c=>({c,L:SYN.filter(p=>p.includes(c.id)&&known.includes(p[0]===c.id?p[1]:p[0]))})).filter(o=>o.L.length).slice(0,3);
 return `<h3>Synergies</h3><p>Coaches you’ve worked with pair up with the one you hire.</p>
 ${L.length?`<div class="syn">${L.map(o=>`<div class="${o.str>=1?'full':''}"><b>${o.p[2]}</b><span>${coachName(o.p[0])} and ${coachName(o.p[1])}</span><span>${synText(o.p[3],o.str)}</span>${o.str>=1?dots(o.str===2?3:o.str>1?2:1,3):'<em>Half strength</em>'}</div>`).join('')}</div>`:'<p>No pairs yet. Work six weeks with one coach, then hire another.</p>'}
 ${hint.length?`<ul class="fxlist">${hint.map(o=>`<li class="off">Hire ${o.c.name} for ${o.L.map(p=>p[2]).join(', ')}</li>`).join('')}</ul>`:''}`}

/* ---------- The scene you compete in ---------- */
const CIRCUIT=[
 {name:'Home scene',tier:0,need:0,grant:0,about:'The ordinary fields around you.'},
 {name:'Continental scene',tier:1,need:47,grant:20,about:'Travelling shooters fill out every field.'},
 {name:'International scene',tier:2,need:64,grant:60,about:'National teams treat these matches as selection shoots.'},
 {name:'Elite scene',tier:3,need:77,grant:150,about:'The hardest matches there are, every week.'}];
const circuitOpen=i=>C.tier>=CIRCUIT[i].tier&&rating()>=CIRCUIT[i].need;
const circuitPerks=i=>[`Club upgrades up to level ${i+1}`,i&&`${cash(CIRCUIT[i].grant)} a week from your club`,i&&`Chemistry builds ${10*i}% faster`,i&&`Team prizes ${25*i}% bigger`,i>1&&'One more sighter from the team analyst',i&&'Stronger opponents, with bigger prizes and buy-ins'].filter(Boolean);
const grant=()=>onTeam()?CIRCUIT[C.scene].grant:0;
for(const q of CIRCUIT)q.grant=paid(q.grant);
const MOVE_COST=()=>[0,150,400,900][C.tier];
const settled=()=>C.day===1&&!C.cal.some(e=>!optional(e)&&e.d in C.done); // nothing shot yet, so a move can happen at once
function applyMove(){const m=C.move;if(!m)return'';C.move=null;const moved=m.reg!==C.reg||m.sub!==C.sub,was=C.scene;C.scene=m.scene;C.reg=m.reg;C.sub=m.sub;
 if(moved&&C.team==='home'){C.club=clubOf('home').name.slice(0,40);newSquad(clubOf('home'));C.chem=40}
 return [moved&&`You now shoot out of ${homeSub().name}.`,was!==m.scene&&`You have joined the ${CIRCUIT[m.scene].name.toLowerCase()}.`].filter(Boolean).join(' ')}
function book(m){
 if(C.dd)return; // out there on Double Duty, home can't be moved: it would take you with it
 const cur=C.move||{scene:C.scene,reg:C.reg,sub:C.sub},next={...cur,...m},away=q=>q.reg!==C.reg||q.sub!==C.sub;
 const due=(away(next)?MOVE_COST():0)-(C.move&&away(C.move)?MOVE_COST():0);if(C.money<due)return;
 C.money-=due;C.move=next.scene===C.scene&&!away(next)?null:next;
 if(C.move&&settled()){note(applyMove());ensureClub()}
 playSound('bolt');saveC()}
let worldTab=0,pickReg=null;
function worldDlg(tab=worldTab){
 if(isLocked('world'))return lockedDlg('world');
 worldTab=tab;const plan=C.move||{scene:C.scene,reg:C.reg,sub:C.sub};let body='';
 if(!tab){const r=pickReg??plan.reg,when=settled()?'at once':'when next season starts';
  body=`${C.move?`<p class="news">Booked for next season: ${CIRCUIT[C.move.scene].name}, ${REGIONS[C.move.reg].subs[C.move.sub].name}. <button class="alt small" id="unbook">Cancel the move</button></p>`:''}
  <p>Harder, pays more, better club upgrades. ${C.dd?'Your scene and home region can be changed once you’re home.':`Changes ${when}.`}</p>
  ${(()=>{const i=CIRCUIT.findIndex((c,i)=>i>C.scene&&!circuitOpen(i)),c=CIRCUIT[i];return c?`<p class="nextlock">Next: the ${c.name.toLowerCase()}, with your ${LADDER[[0,2,3,5][c.tier]].place} and an average of ${c.need}.</p>`:''})()}
  <div class="cards">${CIRCUIT.map((c,i)=>{const now=i===C.scene,booked=i===plan.scene;if(!(i<=C.scene||circuitOpen(i)))return'';return `<article class="card circuit${now?' mine':''}">${dots(i+1,4)}<div class="who"><h3>${c.name}</h3><span>${c.about}</span></div><ul class="fxlist">${circuitPerks(i).map(t=>`<li>${t}</li>`).join('')}</ul><footer><span>${booked&&!now?'Booked':now?'You are here':'Open to you'}</span>${booked||C.dd?'':`<button class="${open?'go':'alt'}" data-sc="${i}"${open?'':' disabled'} aria-label="Move to the ${c.name}">Move</button>`}</footer></article>`}).join('')}</div>
  ${C.tier<1||C.dd?'':`<h3>Home region</h3><p>Moving costs ${cash(MOVE_COST())}. ${C.team==='home'?'Your home club goes with the region, so a move means new teammates.':'You keep your club.'}</p><fieldset aria-label="Region">${REGIONS.map((q,i)=>`<button type="button" class="word" data-rg="${i}" aria-pressed="${i===r}">${q.name}</button>`).join('')}</fieldset><div class="kit">${REGIONS[r].subs.map((q,i)=>{const here=r===plan.reg&&i===plan.sub;return `<div><div><b>${q.name}</b><span>${q.where}</span></div><div><b>${LEVEL[q.lv]} field, ${q.lv} of 5</b><span>${q.note}</span></div>${here?'<b>Home</b>':`<button class="${C.money<MOVE_COST()?'alt':'go'}" data-mv="${r}:${i}"${C.money<MOVE_COST()?' disabled':''} aria-label="Move to ${q.name}">Move</button>`}</div>`}).join('')}</div>`}`}
 else body=titlesHTML();
 const held=heldBelts().length||C.challenge||C.defences;
 openDlg(`<h2 id="dt">World</h2><p class="purse">You have <b>${cash(C.money)}</b></p>${held?tabsHTML(['Scene','Titles'],tab):''}${body}${acts([['no','Back to the season']])}`,'no',true);$('no').dataset.esc=1;secBar('world');
 on('no',hub);bindTabs(worldDlg);on('unbook',()=>{book({scene:C.scene,reg:C.reg,sub:C.sub});keepScroll(worldDlg)});on('dnow',startDefence);
 const each=(sel,f)=>$('dlg').querySelectorAll(sel).forEach(b=>b.onclick=()=>{audio();f(b);keepScroll(worldDlg)});
 each('[data-sc]',b=>book({scene:+b.dataset.sc}));each('[data-rg]',b=>pickReg=+b.dataset.rg);each('[data-mv]',b=>{const [r,s]=b.dataset.mv.split(':').map(Number);book({reg:r,sub:s})})}

/* ---------- Club upgrades: they stay with the club you buy them for ---------- */
const BRANCH=['Squad','Money','Training','Depth'],PSHOP=paidAll([0,25,70,160,340,600,950]),PLAN=[0,.6,1,1.2,1.5,1.8,2.1],TUPCOST=[400,1500,5000,15000,40000,90000],
 // club points are earned by pitching in: each level past the first asks for some, as well as the money
 TUPPTS=[0,3,5,8,12,16],TUPMAX=6,TRAVELCUT=[0,.2,.4,.6,.8,.85,.9],PHYSIOCARE=[1,.8,.6,.4,.3,.2];
const maxOf=u=>u.max||TUPMAX;
const TUP=[
 {id:'scoach',br:0,icon:'coach',name:'Squad coach',fx:l=>`Teammates gain ${(.25*l).toFixed(2)} of a level each week`},
 {id:'trange',br:0,icon:'sights',name:'Team range',fx:l=>`Teammates shoot ${(.04*l).toFixed(2)} a shot better`},
 {id:'troom',br:0,icon:'team',name:'Team room',fx:l=>`Chemistry builds ${10*l}% faster${l>2?', and slips a point less each week':''}`},
 {id:'social',br:0,icon:'charm',name:'Clubhouse',fx:l=>`Chemistry slips ${l>=4?'two points':'a point'} less each week, and team nights are worth ${10*l}% more`},
 {id:'pshop',br:1,icon:'shop',name:'Pro shop',fx:l=>`Your cut is ${cash(PSHOP[l])} a week`},
 {id:'desk',br:1,icon:'star',name:'Sponsor desk',fx:l=>`Prizes pay ${8*l}% more`},
 {id:'travel',br:1,icon:'van',name:'Travel office',fx:l=>`Entry fees and dues ${Math.round(TRAVELCUT[l]*100)}% lower`},
 {id:'press',br:1,icon:'book',name:'Press office',fx:l=>`Sponsors pay you ${6*l}% more`},
 {id:'lab',br:2,icon:'board',name:'Performance lab',fx:l=>`Drills teach ${6*l}% more${l>2?', and one more sighter':''}`},
 {id:'suite',br:2,icon:'rest',name:'Recovery suite',fx:l=>`+${3*l} freshness a week`},
 {id:'planner',br:2,icon:'board',name:'Staff planner',fx:l=>`A weekly focus worth ${PLAN[l]}${l>2?', and training takes a day less':''}`},
 {id:'gym',br:2,icon:'e',name:'Gym and conditioning',fx:l=>`You fall ill or get hurt ${10*l}% less often, and so do your teammates a little`},
 {id:'mind',br:2,icon:'s',name:'Sport psychologist',fx:l=>`Bad results cost ${10*l}% less confidence, and Back to basics wins ${l} more`},
 // deeper upgrades, for the world's own clubs. Each level asks for something first
 {id:'physio',br:3,icon:'care',name:'Team physio',max:5,fx:l=>`Teammates are ill or hurt ${Math.round((1-PHYSIOCARE[l])*100)}% less often and heal sooner${l>2?', with no rust after':''}`,
  needs:l=>[[`Recovery suite level ${l}`,tu('suite')>=l]]},
 {id:'academy',br:3,icon:'team',name:'Youth academy',max:5,fx:l=>`Junior stand-ins shoot ${4*l} points better${l>1?', and the roster has one more place':''}`,
  needs:l=>[[`Squad coach level ${l}`,tu('scoach')>=l],[`Chemistry ${40+10*l}`,C.chem>=40+10*l]]},
 {id:'bench',br:3,icon:'brush',name:'Armorer’s bench',max:5,fx:l=>`Your whole lineup shoots ${(.03*l).toFixed(2)} a shot better`,
  needs:l=>[[`Team range level ${l}`,tu('trange')>=l],...(l>1?[[['','A local series title','A regional title','A national title','A Continental Cup'][l-1],C.teamTitles[['','postal','regional','national','continental'][l-1]]>0]]:[])]},
 {id:'analyst',br:3,icon:'stats',name:'Match analyst',max:5,fx:l=>`Specialists get a further +${2*l} in their own discipline`,
  needs:l=>[[`Performance lab level ${l}`,tu('lab')>=l],['Team room level 1',tu('troom')>=1]]},
 // the world's own clubs go further than a player club can
 {id:'trials',br:0,icon:'team',name:'Selection trials',world:true,fx:l=>`Teammates can improve ${l} ${l>1?'points':'point'} further`},
 {id:'kitdeal',br:1,icon:'shop',name:'Kit deal',world:true,fx:l=>`Your shop prices are ${3*l}% lower`},
 {id:'altitude',br:2,icon:'peak',name:'Altitude camp',world:true,fx:l=>`The end of season takes ${10*l}% less out of you`},
 // and one last thing for each branch, once everything else in it is built
 {id:'dynasty',br:0,icon:'star',name:'Dynasty',final:true,max:3,fx:l=>`Teammates shoot a further ${(.05*l).toFixed(2)} a shot better`},
 {id:'foundation',br:1,icon:'star',name:'Club foundation',final:true,max:3,fx:l=>`Prizes pay a further ${10*l}% more`},
 {id:'institute',br:2,icon:'star',name:'National institute',final:true,max:3,fx:l=>`Drills teach a further ${8*l}% more`},
 {id:'wall',br:3,icon:'star',name:'Legends wall',final:true,max:3,fx:l=>`Confidence and chemistry never drop below ${10+10*l}`}];
const FINALCOST=[60000,100000,150000],FINALPTS=[16,20,25];
const upCost=(u,lv,c=C)=>Math.round((u.final?FINALCOST:TUPCOST)[lv]*priceUp(c)/5)*5,upPts=(u,lv)=>(u.final?FINALPTS:TUPPTS)[lv]|0;
const floorOf=()=>{const l=tu('wall');return l?10+10*l:0};
// A player club's perks are shared: anyone in it can buy one for everybody. How much of it you get grows with your
// own stage, so a veteran's purchases don't carry a newcomer to the top
const perkCap=(q=C)=>[1,1,2,3,4,6][clamp(stageOf(q),0,5)];
const tu=(id,q=C)=>!q?.team?0:q.team==='mp'?Math.min(q.mp?.perks?.[id]|0,perkCap(q)):q.tup?.[q.team]?.[id]|0;
const duesOf=t=>t.dues>0&&t.id===C.team?Math.round(t.dues*(1-TRAVELCUT[tu('travel')])):t.dues;
const chemUp=()=>(1+.1*tu('troom'))*(1+.1*(C.scene||0));
// the scene sets the ceiling for most of it; the last two levels come with the club's biggest titles
const buildCap=()=>Math.min(TUPMAX,C.scene+1+(C.teamTitles.national>0?1:0)+(C.teamTitles.continental>0?1:0));
const capWhy=()=>[C.scene<3&&'Move up a scene under World',!C.teamTitles.national&&'win the national team title',!C.teamTitles.continental&&'win the Continental Cup'].filter(Boolean).join(', or ')+' to go further';
// one section a branch, so a phone isn't a mile of cards. What's open stays open as you buy
const upOpen=new Set([0]);
// a deeper upgrade shows once its first level is within reach, and a branch's last one once the rest of it is built
const inSight=u=>{if((u.world||u.final)&&C.team==='mp')return false;
 if(u.final)return tu(u.id)>0||TUP.filter(x=>x.br===u.br&&!x.final).every(x=>tu(x.id)>=maxOf(x));
 return !u.needs||tu(u.id)>0||u.needs(1).every(n=>n[1])};
const branchHTML=(i,levelOf,maxFor,intro,cards)=>{const L=TUP.filter(u=>u.br===i&&inSight(u));if(!L.length)return'';return `<details data-br="${i}"${upOpen.has(i)?' open':''}><summary><b>${BRANCH[i]}</b><span>${L.reduce((a,u)=>a+levelOf(u),0)} of ${L.reduce((a,u)=>a+maxFor(u),0)} levels built</span></summary>${intro}<div class="cards">${cards}</div></details>`};
function upgradesHTML(){
 if(!onTeam())return'<p>Join a club first. Upgrades are bought for your club.</p>';
 if(C.team==='mp')return sharedPerksHTML();
 const cap=buildCap(),deeper=TUP.find(u=>!inSight(u)&&!((u.world||u.final)&&C.team==='mp'));
 return `<p>You pay, and they stay with ${esc(C.club)}. Limit now: level ${cap}${cap<TUPMAX?`. ${capWhy()}`:''}.</p>
 <p class="take"><b>${plural(C.tpts|0,'club point')}.</b> Earn them from team practice and team matches.</p>${BRANCH.map((b,i)=>branchHTML(i,u=>tu(u.id),maxOf,i===3?'<p>These build on the others and on what your club has done.</p>':'',TUP.filter(u=>u.br===i&&inSight(u)).map(u=>{const lv=tu(u.id),max=maxOf(u),cost=lv<max?upCost(u,lv):0,pts=upPts(u,lv),locked=lv>=cap,needs=lv<max&&u.needs?u.needs(lv+1):[],can=lv<max&&!locked&&C.money>=cost&&(C.tpts|0)>=pts&&needs.every(n=>n[1]);
  return `<article class="card up${lv>=max?' mine':''}${u.final?' sig':''}">${ic(u.icon)}<div class="who"><h3>${u.name}</h3>${dots(lv,max)}</div><p class="nums">${lv?`Now: ${u.fx(lv)}`:'Not built yet'}</p>${lv<max?`<p class="perk">${u.fx(lv+1)}</p>${needs.length?`<ul class="needs">${needs.map(([t,ok])=>`<li class="${ok?'met':''}">${ok?'Done':'Needs'}: ${t.toLowerCase()}</li>`).join('')}</ul>`:''}<footer><span>${locked?`Level ${lv+1} is out of reach for now`:`${cash(cost)}${pts?`, ${pts} club points`:''}`}</span><button class="${can?'go':'alt'}" data-up="${u.id}"${can?'':' disabled'} aria-label="Build ${u.name} level ${lv+1} for ${cash(cost)}">${locked?'Locked':'Build'}</button></footer>`:'<p class="perk">Fully built.</p>'}</article>`}).join(''))).join('')}${deeper?`<p class="nextlock">Next: ${deeper.name}, after ${deeper.needs?deeper.needs(1).filter(n=>!n[1]).map(n=>n[0].toLowerCase()).join(' and '):`everything else under ${BRANCH[deeper.br]} is fully built`}.</p>`:''}`}
function sharedPerksHTML(){
 const ready=MP.state==='ok'&&!!mpMine()&&!MP.noPerks;
 return `<p>These belong to ${esc(C.club)}. Anyone can pay for a level and everyone gets it. Your limit is level ${perkCap()}.</p>
 ${ready?'':`<p class="lock">${MP.noPerks?'Shared perks aren’t switched on for this game yet.':'The club can’t be reached, so nothing can be bought right now.'}</p>`}${MP.perkMsg?`<p class="lock" role="alert">${MP.perkMsg}</p>`:''}
 ${BRANCH.slice(0,3).map((b,i)=>branchHTML(i,u=>C.mp?.perks?.[u.id]|0,()=>TUPMAX,'',TUP.filter(u=>u.br===i&&!u.world&&!u.final).map(u=>{const lv=C.mp?.perks?.[u.id]|0,mine=tu(u.id),max=TUPMAX,cost=TUPCOST[lv],can=ready&&lv<max&&C.money>=cost;
  return `<article class="card up${lv>=max?' mine':''}">${ic(u.icon)}<div class="who"><h3>${u.name}</h3>${dots(lv,max)}</div><p class="nums">${lv?`Now: ${u.fx(mine)}${mine<lv?` (the club has level ${lv})`:''}`:'Nobody has bought it yet'}</p>${lv<max?`<p class="perk">Next: ${u.fx(lv+1)}</p><footer><span>${cash(cost)}</span><button class="${can?'go':'alt'}" data-share="${u.id}"${can?'':' disabled'} aria-label="Buy ${u.name} level ${lv+1} for the club for ${cash(cost)}">Buy</button></footer>`:'<p class="perk">Fully built.</p>'}</article>`}).join(''))).join('')}`}
function bindUpgrades(again){$('dlg').querySelectorAll('details[data-br]').forEach(d=>d.ontoggle=()=>upOpen[d.open?'add':'delete'](+d.dataset.br));
 $('dlg').querySelectorAll('[data-share]').forEach(b=>b.onclick=async()=>{audio();b.disabled=true;await mpBuyPerk(b.dataset.share);if(!$('veil').hidden)keepScroll(again)});
 $('dlg').querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{audio();const id=b.dataset.up,lv=tu(id),u=TUP.find(q=>q.id===id),cost=upCost(u,lv),pts=upPts(u,lv);if(lv>=maxOf(u)||lv>=buildCap()||C.money<cost||(C.tpts|0)<pts||u.needs&&C.team==='mp'||u.needs&&!u.needs(lv+1).every(n=>n[1]))return;
 C.money-=cost;C.tpts-=pts;(C.tup[C.team]||={})[id]=lv+1;C.conf=Math.max(C.conf,floorOf());C.chem=Math.max(C.chem,floorOf());fillSquad();playSound('cheer');saveC();keepScroll(again)})}
const FOCUS=()=>[...ORDER.map(k=>[k,STAT[k]]),['rest','Recovery'],['squad','Squad']];
const focusHTML=()=>!tu('planner')?'':`<div class="focus"><b>Staff focus this week</b><fieldset aria-label="Staff focus">${FOCUS().map(([k,n])=>`<button type="button" class="word" data-fo="${k}" aria-pressed="${C.focus===k}">${n}</button>`).join('')}</fieldset></div>`;
function weeklyClub(){ // what the club does for you between matches
 if(!onTeam())return;const p=tu('planner'),c=tu('scoach');
 if(c)C.squad.forEach(m=>growMate(m,.25*c));
 if(p&&C.focus){if(C.focus in STAT)bump(C.focus,PLAN[p]);else if(C.focus==='rest')C.fresh=clamp(C.fresh+3*p,0,100);else C.chem=clamp(C.chem+p,0,100)}}
const NIGHTCOST=[20,40,90,200],clubPoints=n=>C.tpts=Math.min(99,(C.tpts|0)+n);
/* ---------- Titles, and the people who want them ---------- */
const BELTS={world:{name:'World champion'},tour:{name:'Season tour champion'},league:{name:'Private league champion'},
 club:{name:'Club league champions',team:1},postal:{name:'Local series champions',team:1},regional:{name:'Regional team champions',team:1},national:{name:'National team champions',team:1},continental:{name:'Continental Cup winners',team:1}};
function award(id,cls=C.cls){if(cls===C.cls&&hardLv()===2)C.xtitles[cls]=true;const b=C.belts.find(b=>b.id===id);if(b){b.cls=cls;if(BELTS[id].team&&b.club!==C.club){b.club=C.club;b.def=0}return}C.belts.push({id,cls,def:0,since:C.season,club:BELTS[id].team?C.club:''})}
const heldBelts=()=>C.belts.filter(b=>!BELTS[b.id].team||onTeam()&&b.club===C.club);
const beltOf=ch=>heldBelts().find(b=>b.id===ch?.id);
function challengeTick(){ // returns a line for the week's news
 if(C.challenge){const b=beltOf(C.challenge);if(!b){C.challenge=null;return''}
  if(--C.challenge.left<=0){C.challenge=null;C.belts=C.belts.filter(x=>x!==b);return `You never answered the challenge, so the ${BELTS[b.id].name.toLowerCase()} title has gone.`}return''}
 const L=heldBelts();if(!L.length||C.week<2||Math.random()>.18)return'';
 const b=anyOf(L),host=anyOf(anyOf(REGIONS.filter((_,i)=>i!==C.reg)).subs),from=host.name;
 C.challenge={id:b.id,from,n:BELTS[b.id].team?`${from} team`:NAMES[anyOf(blockOf(landOf(host)))],left:3};
 return `A challenge for your title has arrived from ${from}.`}
const challengeHTML=()=>{const ch=C.challenge,b=beltOf(ch);if(!b)return'';
 return `<div class="challenge">${trophy()}<div><b>${esc(ch.n)}${BELTS[b.id].team?'':` of ${esc(ch.from)}`} wants your title</b><span>${BELTS[b.id].name}, ${CLASSES[BELTS[b.id].team?C.cls:b.cls].short}. ${ch.left===1?'This is your last week to answer.':`Answer within ${ch.left} weeks or lose it.`}</span></div><button class="go" id="dnow"${freeDays()<2?' disabled':''}>${freeDays()<2?'Needs 2 free days':'Defend, 2 days'}</button></div>`};
function titlesHTML(){
 const L=heldBelts();
 return `<p>Others will come for your titles. ${C.defences?`${plural(C.defences,'defence')} won.`:''}</p>${challengeHTML()}${L.length?`<div class="cards">${L.map(b=>`<article class="card belt">${trophy()}<div class="who"><h3>${BELTS[b.id].name}</h3><span>${BELTS[b.id].team?esc(b.club):CLASSES[b.cls].name}</span></div><p class="nums">Held since season ${b.since}. Defended ${plural(b.def,'time')}.</p></article>`).join('')}</div>`:'<p>No titles yet. Win a tour, league or championship.</p>'}`}
function startDefence(){
 const b=beltOf(C.challenge);if(!b){C.challenge=null;saveC();hub();return}
 const team=BELTS[b.id].team,was={cls:C.cls,hard:C.hard,extreme:C.extreme};C.cls=!team&&classOpen(b.cls)?b.cls:C.cls;C.hard=C.extreme=false; // nothing is saved until the class is put back
 const ev={kind:'defence',name:'Title defence',n:Math.max(10,tier().ev[3].n),bouts:1,avg:tier().ev[9].avg+.04*Math.min(b.def,5),press:Math.min(1,.7+.04*b.def),venue:C.tier>1?'world':'arena'};
 const merge=together,one=()=>simulate(ev.avg+gauss()*.1,ev);
 M={ev,field:[],mates:[],clubs:[],hits:0,off:{x:0,y:0}};
 M.duel={name:C.challenge.n,title:`${BELTS[b.id].name} defence`,side:team?C.club:C.name,was,cls:C.cls,belt:b,stake:0,
  o:team?merge(Array.from({length:lineupSize()},one)):one(),ally:team?merge(teamLineup().map(m=>simulate(tmAvg(m.e),ev,1))):null};
 const who=M.duel.name,go=()=>isBia()?duelBia():duelLine();
 openDlg(`<h2 id="dt">${BELTS[b.id].name}</h2>${versus(M.duel.side,who,team)}<p>${isBia()?'One ski loop and five targets prone, fastest side wins.':`${shotsFor(ev)} shots, ${team?'team total':'shot for shot'}.`} ${isBia()?'A tie keeps the title with you.':`${scoreDp()?'Level cards go on countback':'Level cards go on inner tens'}, and a dead heat keeps the title with you.`}</p>${acts([['go','Walk out'],['no','Not yet']])}`,'go');$('no').dataset.esc=1;
 on('go',go);on('no',()=>{C.cls=was.cls;C.hard=was.hard;C.extreme=was.extreme;M=null;hub()})}
function endDefence(mine,exact,ins){
 const D=M.duel,b=D.belt,bia=isBia(),theirs=bia?D.theirs:D.o.v,whole=wholeCard(),back=((whole?ins-D.o.ins:0)||exact-D.o.x)<0,won=mine!=null&&(bia?mine<=theirs:mine>theirs||mine===theirs&&!back),before=snap(),team=BELTS[b.id].team;
 const dp=scoreDp(),show=(v,t)=>v==null?'conceded':bia?raceTime(v):v.toFixed(dp)+(whole&&t!=null?`-${t}`:'');
 C.cls=D.was.cls;C.hard=D.was.hard;C.extreme=D.was.extreme;C.fresh=clamp(C.fresh-tire(10),0,100);C.challenge=null;let after;
 if(won){b.def++;C.defences++;const v=pays([60,150,400,1000][C.tier]*PAYCUT*(1+.2*Math.min(b.def-1,5)));C.money+=v;C.life.prize+=v;gainSoc('charm',2);if(team)bond(8);after=`The title stays with you, and the organisers pay ${cash(v)}.`}
 else{C.belts=C.belts.filter(x=>x!==b);gainSoc('charm',.5);after=`${esc(D.name)} takes the title home. Win it again to get it back.`}
 saveC();M=null;
 openDlg(`<h2 id="dt">${won?'Title defended':'Title lost'}</h2><div class="res"><div><div class="big">${show(mine,ins)}</div><div>${esc(D.side)}</div></div><div><div class="big">${show(theirs,D.o.ins)}</div><div>${esc(D.name)}</div></div></div><p>${after}</p>${changesHTML(changes(before))}${acts([['go','Done']])}`,'go');on('go',()=>passDays(2,won?'You kept your title.':'You lost a title.'))}

/* ---------- Saves ---------- */
function worldOf(o){
 const int=(v,a,b,d=a)=>Math.round(num(v,a,b,d)),ids=Object.keys(CLASSES);
 const move=o.move&&REGIONS[o.move.reg]?{scene:int(o.move.scene,0,3),reg:int(o.move.reg,0,4),sub:int(o.move.sub,0,3)}:null;
 const staff=Array.isArray(o.staff)?o.staff:[],alumni=Array.isArray(o.alumni)?o.alumni:staff;
 const team=o.teamTitles||{},had={world:o.champ,tour:o.tourTitles,league:o.titles,club:o.clubTitles,postal:team.postal,regional:team.regional,national:team.national,continental:team.continental};
 const belts=Array.isArray(o.belts)?o.belts:Object.keys(BELTS).filter(id=>had[id]>0).map(id=>({id,cls:o.cls,def:0,since:o.season,club:BELTS[id].team?o.club:''}));
 return {scene:int(o.scene,0,3),move,
  tup:Object.fromEntries(Object.entries(o.tup||{}).filter(([id,v])=>v&&(id==='mp'||validClub(id,o))).slice(0,40).map(([id,v])=>[id,Object.fromEntries(TUP.map(u=>[u.id,int(v[u.id],0,maxOf(u))]))])),
  focus:['b','c','s','e','rest','squad'].includes(o.focus)?o.focus:null,extra:int(o.extra,0,1e6),
  alumni:COACHES.map(q=>q.id).filter(id=>alumni.includes(id)),coachLv:Object.fromEntries(COACHES.map(q=>[q.id,int(o.coachLv?.[q.id],0,COACHMAX)]).filter(q=>q[1])),unpaid:COACHES.map(q=>q.id).filter(id=>Array.isArray(o.unpaid)&&o.unpaid.includes(id)),
  together:Object.fromEntries(SYN.map(p=>[synKey(p),int(o.together?.[synKey(p)],0,999)]).filter(q=>q[1])),
  belts:Object.keys(BELTS).map(id=>belts.find(b=>b?.id===id)).filter(Boolean).map(b=>({id:b.id,cls:ids.includes(b.cls)?b.cls:'ar10',def:int(b.def,0,999),since:int(b.since,1,9999),club:String(b.club||'').slice(0,40)})),
  challenge:o.challenge&&BELTS[o.challenge.id]?{id:o.challenge.id,n:String(o.challenge.n).slice(0,40),from:String(o.challenge.from).slice(0,40),left:int(o.challenge.left,1,3)}:null,
  defences:int(o.defences,0,9999),series:int(o.series,0,9999)}}
