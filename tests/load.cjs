// Every save any version has written must still load when the page opens, and lose nothing on the way.
// When the save gains or changes a field, add a file from the version before to tests/saves/.
const {fs,ROOT,chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
const DROPPED=['plan','pace','sponsor','adv','soc']; // weekly calendar, rival pace setting, single sponsor (now sponsors), and Hold, Position, Skiing, Intel and Charm (now proficiencies and skills) // fields a newer version replaced on purpose
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 for(const [name,save] of fixtures()){
  const was=JSON.parse(save),{context,page,errors}=await device(browser,{save});
  const got=await page.evaluate(()=>C&&{name:C.name,season:C.season,keys:Object.keys(C),cid:C.cid});
  check(got,`${name} loads when the page opens`);
  if(got){
   check(got.name===was.name&&got.season===was.season,`${name} is the same career`);
   const lost=Object.keys(was).filter(k=>!got.keys.includes(k)&&!DROPPED.includes(k));
   check(!lost.length,`${name} keeps every field`,lost.join());
   // continue into the game, save, and open the page again: it must read back exactly
   await page.click('#tband [data-a=cont]');await page.waitForTimeout(300);
   const one=await page.evaluate(()=>{saveC();return JSON.stringify({...C,secs:0})});
   await page.reload();await page.waitForTimeout(300);
   const two=await page.evaluate(()=>C&&JSON.stringify({...C,secs:0}));
   const A=JSON.parse(one),B=two?JSON.parse(two):{},differ=Object.keys({...A,...B}).filter(k=>JSON.stringify(A[k])!==JSON.stringify(B[k]));
   check(!differ.length,`${name} reads back as saved`,differ.map(k=>`${k}: ${JSON.stringify(A[k]).slice(0,160)} -> ${JSON.stringify(B[k]).slice(0,160)}`).join('\n   '));
   check(await page.evaluate(c=>C.cid===c,got.cid),`${name} keeps its career id`);
  }
  check(!errors.length,`${name} has no errors`,errors.slice(0,2).join(' | '));
  await context.close()}

 // a save from before the career map: its stops are worked out from the match log
 {const [,save]=fixtures().find(([n])=>n==='before-overhaul-d7dd84c'),{context,page,errors}=await device(browser,{save});
  const road=await page.evaluate(()=>C.road.map(q=>q&&[q.n,q.w]));
  check(JSON.stringify(road)==='[[3,3],[2,2],null,null,null,null]','the career map picks up matches already shot',JSON.stringify(road));
  check(!errors.length,'and has no errors',errors.join(' | '));await context.close()}

 // the eight-point wheel: a career from before it keeps its Overall, Hold, Position and Skiing carry over where they
 // were ahead of the core four, and Intel and Charm become skills
 {const [,save]=fixtures().find(([n])=>n==='before-eight-point-ed27fa6'),was=JSON.parse(save),{context,page,errors}=await device(browser,{save});
  const got=await page.evaluate(raw=>{const q=JSON.parse(raw);q.adv={hold:150,position:31,ski:47};const up=tidy(q);
   return {stats:C.stats,skill:C.skill,mark:C.mark,ovr:Math.floor(rating()),up:up.stats,again:tidy(JSON.parse(JSON.stringify(up))).stats}},save);
  const core=['b','c','s','e'],avg=core.reduce((a,k)=>a+was.stats[k],0)/4;
  check(['prone','kneel','stand','move'].every(k=>got.stats[k]===avg)&&got.ovr===Math.floor(avg),'each position starts level with the core four, so Overall holds',JSON.stringify(got.stats));
  check(got.up.stand===150&&got.up.kneel===avg&&got.up.move===avg,'a trained Hold carries over to Standing',JSON.stringify(got.up));
  check(JSON.stringify(got.again)===JSON.stringify(got.up),'and converting happens once');
  check(got.skill.intel===was.soc.intel&&got.skill.charm===was.soc.charm&&got.skill.adp===was.skill.adp,'Intel and Charm are skills now',JSON.stringify(got.skill));
  check(got.mark.stats.stand>0&&got.mark.skill.intel>0,'what was gained this season still counts from the right place',JSON.stringify(got.mark));
  check(!errors.length,'and has no errors',errors.join(' | '));await context.close()}

 // replacing a career keeps the old one, and a save that can't be read is left alone
 {const [,save]=fixtures().find(([n])=>n==='profiles-720b1f4'),{context,page,errors}=await device(browser,{save,width:390,height:760,setup:signedIn});
  await page.click('#tband [data-a=new]');await page.click('#yes');await page.fill('#mname','Second');await page.click('#mform .go');await page.waitForTimeout(200);
  await page.click('#dlg [data-s="0"]');await page.waitForTimeout(200);await page.reload();await page.waitForTimeout(300);
  check(await page.evaluate(()=>!document.querySelector('#tband [data-a=code]')),'there is no save code button');
  await page.click('#tband [data-a=acct]');await page.click('[data-back]');await page.waitForTimeout(200);
  check(await page.evaluate(n=>C.name===n,JSON.parse(save).name),'a replaced career can be brought back');
  check(!errors.length,'bringing one back has no errors',errors.join(' | '));await context.close()}
 {const junk='{"name":"Broken",',{context,page}=await device(browser,{save:junk});
  await page.click('#tband [data-a=how]');await page.evaluate(()=>{for(let i=0;i<8;i++)if(!$('veil').hidden)$('go')?.click();saveC()});
  check(await page.evaluate(j=>localStorage.getItem('innerten.career')===j,junk),'an unreadable save is never overwritten or removed');
  await page.evaluate(()=>{shut();title()});await page.click('#tband [data-a=acct]');
  check(await page.evaluate(j=>atob($('cbad')?.value||'')===j,junk),'and can still be copied out');
  await context.close()}

 // a rich career keeps every dollar
 {const rich=JSON.parse(fixtures().find(([n])=>n==='late-game')[1]);rich.money=2500000;
  const {context,page}=await device(browser,{save:JSON.stringify(rich)});
  await page.evaluate(()=>saveC());await page.reload();await page.waitForTimeout(300);
  check(await page.evaluate(()=>C.money)===2500000,'a balance over a million survives reopening',await page.evaluate(()=>C.money));
  await context.close()}

 // longer name lists must not rename anyone an existing career already knows
 {const [,save]=fixtures().find(([n])=>n==='before-naming-587c67e'),{context,page,errors}=await device(browser,{save});
  const [people,clubs,mine,squad]=await page.evaluate(()=>[NAMES.slice(0,12),CLUBS.slice(0,4),landClubs(homeLand()).map(c=>c.name),C.squad.map(m=>m.n)]);
  check(people.join()==='Bruna Oliveira,Rafaela Sampaio,Felipe Barbosa,Larissa Lima,Raí Cavalcanti,Geovana Pires,Letícia Duarte,Cassiano Silva,Lucas Tavares,Ana Pacheco,Isadora Mendes,Vinícius Ferreira','an existing career keeps its opponents',people.join());
  check(clubs.join()==='Sorocaba Gun Club,Niterói Lynx,Pelotas Sports School,Goiânia Polytechnic'&&mine.join()===clubs.join()+',Joinville Shooting Center,Uberaba Engineering works team,Londrina Sports Institute,Campinas Racing Rifle Team','and its clubs',mine.join());
  check(squad.join()==='Larissa Lima,Raí Cavalcanti,Geovana Pires','and its squad',squad.join());
  const fresh=await page.evaluate(()=>{const nm={...C.nm,g:3};namesOf({nm});return {n:NAMES.length,bad:NAMES.filter(x=>!/^\S+ \S/.test(x)).length,clubs:landClubs(homeLand()).map(c=>c.name)}});
  check(fresh.n>0&&!fresh.bad&&new Set(fresh.clubs).size===fresh.clubs.length,'a new career gets full names and no club twice',JSON.stringify(fresh));
  check(!errors.length,'no errors from either',errors.join(' | '));await context.close()}

 // the figures beside you are people in the match, and fire when their own shot goes in
 {const [,save]=fixtures().find(([n])=>n==='late-game'),{context,page,errors}=await device(browser,{save,setup:signedIn});
  const got=await page.evaluate(()=>{C.cls='ar10';C.hard=C.extreme=false;const e=tier().ev[3];M=setup({...e,kind:'open',day:C.day,fee:0});M.sg=0;M.off={x:0,y:0};M.sab={};shootLine();
   const all=[...M.field,...M.mates,...M.clubs],L=stage.line,who=L.who.map(q=>{const o=all.find(p=>p.n===q.name);return o&&[q.state(o.at[0]-.01).k,q.state(o.at[0]+.01).k,q.state(o.at[0]+.01).v===(q.club?'':o.q[0].toFixed(M.dp))]});
   return {who,lanes:L.who.map(q=>q.lane-L.lane),again:JSON.stringify(lineFor(M.ev,M.mates,M.field,M.clubs).who.map(q=>q.name))===JSON.stringify(L.who.map(q=>q.name)),say:$('call').textContent}});
  check(got.who.length===4&&got.who.every(q=>q&&q[0]===0&&q[1]===1&&q[2]),'the shooters on the line are in the match and fire on their own shots',JSON.stringify(got.who));
  check(got.lanes.join()==='-1,1,-2,2'&&got.again,'in their own lanes, the same ones every time',got.lanes.join());
  check(/^Lane \d+\. Load and start\./.test(got.say),'and the range officer calls your lane',got.say);
  check(!errors.length,'a match opens with no errors',errors.join(' | '));await context.close()}

 // the number painted under your target is the lane you were given, not always 3
 {const [,save]=fixtures().find(([n])=>n==='late-game'),{context,page,errors}=await device(browser,{save,setup:signedIn});
  const got=await page.evaluate(async()=>{C.cls='pr50';C.hard=C.extreme=false;const e=tier().ev[3];M=setup({...e,kind:'open',day:C.day,fee:0});M.sg=0;M.off={x:0,y:0};M.sab={};
   if(M.line.lane===3)M.line={...M.line,lane:6,total:Math.max(8,M.line.total)};shootLine();
   const was=CanvasRenderingContext2D.prototype.fillText,seen=[];
   CanvasRenderingContext2D.prototype.fillText=function(t,x){if(typeof t==='number'&&this.font.startsWith('800'))seen.push([t,Math.abs(x-scope.x)]);return was.apply(this,arguments)};
   await new Promise(ok=>setTimeout(ok,900));CanvasRenderingContext2D.prototype.fillText=was;
   return {painted:seen.sort((a,b)=>a[1]-b[1])[0]?.[0],lane:stage.line.lane}});
  check(got.lane>3&&got.painted===got.lane,'your target carries your lane number',JSON.stringify(got));
  check(!errors.length,'no errors on an outdoor line',errors.join(' | '));await context.close()}

 // ranges are named for their region, and each world seed picks its own
 {const [,save]=fixtures().find(([n])=>n==='late-game'),{context,page,errors}=await device(browser,{save,setup:signedIn});
  const got=await page.evaluate(()=>{const slots=['hall','club','arena','world','open','race'],all=()=>allLands().map(l=>slots.map(s=>rangeName(l,s))),was=C.nm.s;
   const a=all(),again=JSON.stringify(all())===JSON.stringify(a);C.nm.s=was+1;const b=all();C.nm.s=was;
   const flat=a.flat(),owner=new Map();let shared=0;a.forEach((L,i)=>L.forEach(n=>{if(owner.has(n)&&owner.get(n)!==i)shared++;owner.set(n,i)}));
   C.cls='ar10';M=setup({...tier().ev[3],kind:'open',day:C.day,fee:0});const name=rangeFor();enter({...tier().ev[3],kind:'open',day:C.day,fee:0});
   return {lands:a.length,again,shared,empty:flat.filter(n=>!n||n.includes('%')).length,within:a.filter(L=>new Set(L).size!==6).length,moved:a.filter((L,i)=>L.join()!==b[i].join()).length,shown:$('dlg').textContent.includes(' at '+name)}});
  check(got.lands===20&&!got.shared&&!got.empty&&!got.within,'every region names its ranges, and no two regions share one',JSON.stringify(got));
  check(got.again&&got.moved>=18,'the names stay with a career and change with the seed',JSON.stringify(got));
  check(got.shown,'and a match says where it is',JSON.stringify(got));
  check(!errors.length,'no errors naming ranges',errors.join(' | '));await context.close()}

 // the socials, and confidence: a low finish costs nothing unless you also shot below your usual
 {const {context,page}=await device(browser),links=await page.$$eval('#tfollow a',L=>L.map(a=>a.href));
  check(links.join(' ')==='https://www.instagram.com/official_chasing.s/ https://www.youtube.com/channel/UCshRKRPPHc9J-WGBucEGh2Q https://www.tiktok.com/@chasing.dots','the main menu links to Instagram, YouTube and TikTok',links.join(' '));
  const moves=await page.evaluate(()=>{C=tidy({name:'T',look:{},kid:null});C.cls='ar10';C.life.recent.ar10=[9.5,9.5,9.5];
   return [9.5,8.8,9.8].map(avg=>{C.conf=50;confAfter({avg,place:14,field:14});return C.conf})});
  check(moves[0]===50&&moves[1]<42&&moves[2]>50,'finishing last only hurts confidence after a poor shoot',moves.join(', '));
  await context.close()}

 const {context,page}=await device(browser),v=JSON.parse(fs.readFileSync(ROOT+'/version.json','utf8')).v;
 const [build,domain,patch]=await page.evaluate(()=>[BUILD,ACCOUNT_DOMAIN,PATCH]),m=/^(\d{4})-(\d\d)-(\d\d)\.(\d+)$/.exec(v);
 check(m&&build===+`${m[1]}${m[2]}${m[3]}${m[4].padStart(2,'0')}`,'BUILD in cloud.js matches version.json',`${build} and ${v}`);
 check(patch===v,'the newest patch note matches version.json',`${patch} and ${v}`);
 check(domain==='h0n0r4ble5w0rd.github.io','ACCOUNT_DOMAIN is unchanged, or every account stops working');
 await context.close();await browser.close();finish('old saves')})().catch(e=>{console.log(e);process.exit(1)});
