// Making the shooter yours: the new options draw, survive a save, reach the public card, and leave old careers as they were
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});
 const [,save]=fixtures().find(([n])=>n==='before-customise-c94d2e1'),was=JSON.parse(save);
 const {page,errors}=await device(browser,{save,setup:signedIn});
 const got=await page.evaluate(()=>({look:C.look,title:C.title,fits:C.fits}));
 check(got.look.cut===was.look.cut&&got.look.extra===was.look.extra&&got.look.kit.jacket===was.look.kit.jacket,'an older career keeps its look',JSON.stringify(got.look));
 check(['hat','stripe','decal','num'].every(k=>got.look[k]===0)&&got.title===''&&JSON.stringify(got.fits)==='[null,null,null]','and starts with none of the new extras',JSON.stringify(got));

 // every option draws, on the shooter, in a portrait and on the rifle
 const drawn=await page.evaluate(()=>{const bad=[],draw=(k,g)=>{const s=figure(lookOf(k),g)+bust(lookOf(k),g);if(/undefined|NaN|null/.test(s))bad.push(JSON.stringify(k))};
  const gear={rifle:8,jacket:5,trousers:5,cap:2,visor:0,ears:3};
  CUT.forEach((_,cut)=>draw({cut},gear));BEARD.forEach((_,beard)=>draw({beard},{}));HATS.forEach((_,hat)=>draw({hat,cut:9},gear));
  STRIPES.forEach((_,stripe)=>draw({stripe},gear));DECALS.forEach((_,decal)=>{for(let rifle=0;rifle<9;rifle++)draw({decal},{rifle})});
  draw({num:99,hand:1},gear);
  const paints=DECALS.slice(1).every((_,i)=>rifleFinish(lookOf({decal:i+1}),{rifle:2})[0].startsWith('url(#'));
  return {bad:bad.slice(0,3),paints,once:new Set([...document.querySelectorAll('pattern[id^=dk]')].map(e=>e.id)).size===document.querySelectorAll('pattern[id^=dk]').length}});
 check(!drawn.bad.length,'every option draws',drawn.bad.join());
 check(drawn.paints&&drawn.once,'rifle paints are made once each',JSON.stringify(drawn));

 // chosen through the screen, and still there after a reload
 await page.evaluate(()=>{shut();hub();shut();C.belts=C.belts.length?C.belts:['ar10'];lookDlg(1)});
 for(const [k,i] of [['hat',2],['stripe',3],['decal',4]])await page.click(`#dlg [data-k="${k}"][data-i="${i}"]`);
 await page.fill('#lnum','150');await page.press('#lnum','Tab');await page.waitForTimeout(150);
 check(await page.evaluate(()=>C.look.num===99&&C.look.hat===2&&C.look.stripe===3&&C.look.decal===4),'headwear, stripe, paint and number can be chosen',await page.evaluate(()=>JSON.stringify(C.look)));
 await page.click('#dlg [data-fit="0"]');await page.waitForTimeout(150);
 await page.click('#mixup');await page.waitForTimeout(150);
 await page.evaluate(()=>{C.look.skin=4;saveC();lookDlg(1)});
 await page.click('#dlg [data-wear="0"]');await page.waitForTimeout(150);
 check(await page.evaluate(()=>C.look.hat===2&&C.look.num===99&&C.look.skin===4),'a saved outfit goes back on, and your face stays yours',await page.evaluate(()=>JSON.stringify(C.look)));
 await page.evaluate(()=>lookDlg(0));
 check(await page.$('#dlg [data-title="holder"]')&&!await page.$('#dlg [data-title="triple"]')===(await page.evaluate(()=>C.champ<3)),'only earned titles can be worn');
 await page.click('#dlg [data-title="holder"]');await page.waitForTimeout(150);
 const before=await page.evaluate(()=>JSON.stringify([C.look,C.title,C.fits]));
 await page.reload();await page.waitForTimeout(300);
 check(await page.evaluate(()=>JSON.stringify([C.look,C.title,C.fits]))===before,'it all reads back after a reload');

 // the public card carries it, within its size, and strangers' cards are cleaned
 const card=await page.evaluate(()=>{const r=myRow(),o=outfit(r);return {size:cardSize(r),xl:r.xl,ti:r.ti,look:[o.look.hat,o.look.stripe,o.look.num,o.look.decal],
  junk:(j=>[j.xl,j.ti])(playerClean({...r,xl:[999,-5,1e9,'x'],ti:'<img>'})),old:(j=>[j.xl,j.ti,outfit(j).look.hat|0])(playerClean({...r,xl:undefined,ti:undefined}))}});
 check(card.ti==='holder'&&JSON.stringify(card.look)==='[2,3,99,4]','the card shows the title and the new extras',JSON.stringify(card));
 check(card.size<1000,'and fits the board’s limit',card.size);
 check(JSON.stringify(card.junk)==='[[9,0,99,0],""]'&&JSON.stringify(card.old)==='[null,"",0]','odd or older cards are safe',JSON.stringify(card));
 check(!errors.length,'no errors',errors.slice(0,3).join(' | '));
 await browser.close();finish('looks')})();
