// Every save any version has written must still load when the page opens, and lose nothing on the way.
// When the save gains or changes a field, add a file from the version before to tests/saves/.
const {fs,ROOT,chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
const DROPPED=['plan','pace','sponsor']; // weekly calendar, rival pace setting, single sponsor (now sponsors) // fields a newer version replaced on purpose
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
