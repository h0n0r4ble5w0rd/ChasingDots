// Each path opens one discipline at a time: win in the one before, and have the proficiency.
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']}),save=Object.fromEntries(fixtures())['before-sighter-balance-201d659'];
 const {context,page,errors}=await device(browser,{save,setup:signedIn});
 await page.click('#tband [data-a=cont]');await page.waitForTimeout(900);
 const r=await page.evaluate(()=>{shut();
  const open=()=>Object.keys(CLASSES).filter(id=>classOpen(id)).join(),reset=()=>{C.wins={};C.life.tally={};C.home=null;for(const k in C.stats)C.stats[k]=300};
  const out={};reset();out.strong=open();
  C.wins={ar10:2};out.two=classOpen('p3');C.wins={ar10:3};out.three=open();
  C.wins={ar10:3,p3:3};out.chain=classOpen('rapid');C.wins={ar10:3,p3:2};out.short=classOpen('rapid');
  C.wins={ar10:40};out.skip=classOpen('rapid');
  reset();C.wins={ar10:3,pr50:3,ft:3,rt:3};out.second=open();
  C.stats.b=needFor('p3')-1;out.stat=classOpen('p3');C.home='indoor';out.home=classOpen('p3');
  reset();C.stats.b=0;C.life.tally={rapid:{n:1}};out.kept=[classOpen('rapid'),classOpen('p3')];
  reset();C.wins={ar10:1};classDlg();out.text=$('dlg').textContent;return out});
 check(r.strong==='ar10,pr50,ft,rt','stats alone open only the first step of each path',r.strong);
 check(!r.two&&r.three==='ar10,p3,pr50,ft,rt','three wins in 10 m open 3P',r.three);
 check(r.chain&&!r.short&&!r.skip,'rapid fire follows 3P, never 10 m straight',JSON.stringify([r.chain,r.short,r.skip]));
 check(r.second==='ar10,p3,pr50,r50,ft,hft,rt,sb','every path steps the same way',r.second);
 check(!r.stat&&r.home,'the proficiency still counts, and home ground still helps',JSON.stringify([r.stat,r.home]));
 check(r.kept[0]&&!r.kept[1],'one you have competed in stays open',JSON.stringify(r.kept));
 check(/Next: 10 m three positions, with 3 wins in 10 m air rifle and Breathing \d+\. You have 1 win and Breathing 300\./.test(r.text),'the screen says what the next step takes',(r.text.match(/Next: 10 m three[^.]*\.[^.]*\./)||[''])[0]);
 check(!errors.length,'no errors',errors.join(' | '));
 await context.close();await browser.close();finish('paths')})();
