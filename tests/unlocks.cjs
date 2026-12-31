// Nothing shows until it's earned, and everything that opens can be walked to: the guided steps are followed
// with real clicks, for every page and every piece, on a computer and on a phone.
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
// a career with everything open: maxed numbers, full kit, a team, a title, an invitation
const everything=()=>{Object.assign(C,{coach:null,staff:COACHES.map(q=>q.id),tier:3,step:0,money:500000,inv:1,offer:null,challenge:null,deals:[],story:'chose',trait:'lungs'});
 for(const g of [C.stats,C.skill])for(const k in g)g[k]=200;C.skill.intel=100;C.skill.charm=100;
 for(const q of KIT)C.gear[q.id]=q.ups.length;C.wins={ar10:40,p3:3,pr50:3,r50:3,ft:3,hft:3,rt:3,sb:3};C.medals=[20,5,5];C.belts=[{id:'world',cls:'ar10',def:0,since:1,club:''}];
 C.tut={on:0,hub:1,range:1,ref:1,six:1,first:1};C.secs=36000;C.picked=C.season;if(!onTeam())joinTeam(clubOf('home'));C.news=[];C.brk=false;
 // every team branch built out, so each one's last upgrade is on offer
 C.tup={[C.team]:Object.fromEntries(TUP.filter(u=>!u.final).map(u=>[u.id,maxOf(u)]))};saveC()};
async function walk(page){
 const seen=[];
 for(let i=0;i<30;i++){
  await page.waitForTimeout(260);
  const s=await page.evaluate(()=>{if(!guided)return null;const p=tourPart(),at=tourVal(p.at),t=tourTarget();
   return {title:p.title,free:!!p.free,note:!!document.querySelector('.tnote #tnext'),shown:!$('tour').hidden,at,
    press:p.press===true?true:p.press||null,self:!!(t&&typeof p.press==='string'&&t.matches(p.press))}});
  if(!s)return seen;
  seen.push(s.title);
  if(s.free){if(s.note)await page.click('.tnote #tnext',{timeout:8000});continue}
  if(!s.shown)continue;
  if(!s.press){await page.click('#tnext',{timeout:8000});continue}
  await page.locator(s.press===true||s.self?s.at:`${s.at} ${s.press}`).first().click({timeout:8000})}
 throw new Error('the walk never ended: '+seen.slice(-4).join(' > '))}
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 const [,save]=fixtures().find(([n])=>n==='late-game');
 for(const [kind,width,height] of [['computer',1200,850],['phone',375,740]]){
  const {context,page,errors}=await device(browser,{save,width,height,setup:signedIn});
  await page.click('#tband [data-a=cont]');await page.waitForTimeout(400);
  await page.evaluate(everything);
  const {locks,parts}=await page.evaluate(()=>({locks:Object.keys(LOCKS),parts:pieces().map(p=>[p.id,p.open(),p.name])}));
  const shut=parts.filter(p=>!p[1]).map(p=>p[0]);check(!shut.length,`${kind}: a maxed career opens every piece`,shut.join());
  const all=[...locks,...parts.filter(p=>p[1]).map(p=>p[0])];
  for(const id of all){
   await page.evaluate(([id,all])=>{if(guided)tourDrop();C.intro=Object.fromEntries([...all,'_p'].filter(k=>k!==id).map(k=>[k,1]));saveC();shut();hub()},[id,all]);
   const popup=await page.isVisible('#dlg #alt1'),title=popup?await page.textContent('#dlg #dt'):await page.evaluate(()=>scr+' '+$('dlg').textContent.slice(0,60));
   if(!popup){check(false,`${kind}: ${id} is announced`,title);continue}
   await page.click('#dlg #go');
   try{const steps=await walk(page);
    const lit=steps.length>=2;check(lit,`${kind}: ${id} is walked to`,steps.join(' > '))}
   catch(e){check(false,`${kind}: ${id} walk`,e.message.split('\n')[0]+' | '+await page.evaluate(()=>guided&&JSON.stringify([tourPart().title,tourVal(tourPart().at),$('dlg').dataset.page])));await page.evaluate(()=>tourDrop())}
  }
  // skipping is one press, and it isn't offered again
  await page.evaluate(all=>{C.intro=Object.fromEntries([...all,'_p'].filter(k=>k!=='tu_trig').map(k=>[k,1]));saveC();shut();hub()},all);
  await page.click('#dlg #alt1');await page.waitForTimeout(200);
  check(await page.evaluate(()=>!guided&&$('veil').hidden&&C.intro.tu_trig===1),`${kind}: an announcement can be skipped`);
  check(!errors.length,`${kind}: no errors`,errors.slice(0,3).join(' | '));
  await context.close()}
 // a career from before these walks isn't told about what it already had
 {const [,old]=fixtures().find(([n])=>n==='before-six-tabs-680947d'),{context,page,errors}=await device(browser,{save:old,setup:signedIn});
  await page.click('#tband [data-a=cont]');await page.waitForTimeout(500);
  // Double Duty came after this save was made, so it is news. Nothing it already had is
  if(await page.evaluate(()=>!$('veil').hidden&&$('dlg').textContent.startsWith('Now open: Double Duty'))){await page.click('#dlg #alt1');await page.waitForTimeout(500)}
  const q=await page.evaluate(()=>({dlg:$('veil').hidden?'':$('dlg').textContent.slice(0,80),p:C.intro._p,trig:C.intro.tu_trig}));
  check(!/Now open|New in/.test(q.dlg)&&q.p===1&&q.trig===1,'an older career is not flooded with announcements',JSON.stringify(q));
  check(!errors.length,'older career: no errors',errors.join(' | '));await context.close()}
 // nothing locked is on show to a new shooter
 {const [,save]=fixtures().find(([n])=>n==='late-game'),{context,page,errors}=await device(browser,{save,setup:signedIn});
  await page.click('#tband [data-a=cont]');await page.waitForTimeout(400);
  await page.evaluate(()=>{Object.assign(C,{tier:0,step:0,team:null,club:'',squad:[],story:'chose',trait:'lungs',medals:[0,0,0],belts:[],wins:{},inv:0,offer:null,challenge:null,deals:[],sponsors:[],coach:null,staff:[],money:40,news:[],brk:false});
   for(const g of [C.stats,C.skill])for(const k in g)g[k]=20;C.skill.intel=10;C.skill.charm=10;C.life={...C.life,tally:{},best:{}};for(const q of KIT)C.gear[q.id]=0;C.cls='ar10';C.home='indoor';
   C.intro={_p:1};C.tut={on:0,hub:1,range:1,ref:1,six:1,first:1};C.picked=C.season;saveC();hub()});
  const tabs=await page.$$eval('#hnav [data-g]',L=>L.map(b=>b.dataset.g));
  check(tabs.join()==='gear,shooter,people,world,multi','a new shooter has no Team tab',tabs.join());
  check(/Next unlock: .*Rivals.*county place/.test(await page.textContent('#hnav .nextlock')),'and one line says what comes next',await page.textContent('#hnav .nextlock'));
  const open=async g=>{await page.click(`#hnav [data-g=${g}]`);await page.waitForTimeout(150)},close=async()=>{await page.keyboard.press('Escape');await page.waitForTimeout(150)};
  await open('people');check(!(await page.locator('#dlg [data-sec=rivals], #dlg [data-sec=sponsors]').count()),'no rivals or sponsors yet');
  check(await page.locator('#dlg [data-piece^=coach_]').count()===1&&/Next coach: /.test(await page.textContent('#dlg')),'only coaches who will take them, and who is next');await close();
  await open('gear');await page.click('#dlg [data-sec=setup]');await page.waitForTimeout(150);
  check(!(await page.locator('#dlg [data-piece]').count())&&/Next: trigger weight at Intel 20/.test(await page.textContent('#dlg')),'the Setup bench is bare, with what comes first');
  await page.click('#dlg [data-sec=kit]');await page.waitForTimeout(150);
  check(!/Locked|Last level/.test(await page.textContent('#dlg')),'the shop shows nothing that can’t be had');
  const shelves=await page.$$eval('#dlg [data-tab]',L=>L.map(b=>b.textContent.split(' ')[0]));
  check(!shelves.includes('Team')&&!shelves.includes('Skiing'),'no team or skiing shelves yet',shelves.join());await close();
  await open('shooter');check(await page.locator('#dlg [data-piece^=te_]').count()===0&&/Next: /.test(await page.textContent('#dlg')),'no techniques until they are learned');
  await page.click('#dlg [data-sec=class]');await page.waitForTimeout(150);
  check(await page.locator('#dlg [data-piece^=cls_].locked').count()===0,'no locked disciplines');await close();
  await page.click('#hrec');await page.waitForTimeout(150);check(await page.isVisible('#dlg [data-sec=board]'),'records open from the top bar');
  await page.click('#dlg [data-sec=stand]');await page.waitForTimeout(150);
  const tables=await page.$$eval('#dlg [data-tab]',L=>L.map(b=>b.textContent));
  check(tables.join()==='Season tour,Results','no team tables yet',tables.join());await close();
  check(!errors.length,'new shooter: no errors',errors.slice(0,3).join(' | '));await context.close()}
 await browser.close();finish('unlocks')})();
