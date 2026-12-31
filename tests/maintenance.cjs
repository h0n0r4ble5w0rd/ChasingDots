// Closing for an update: the warning, the closed hour, the wait for the new version, and opening again
const {fixtures,chromium,device,check,finish}=require('./lib.cjs');
const HOUR=36e5;
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']}),[,save]=fixtures().find(([n])=>n==='late-game');
 let release=Date.now()+5*HOUR,version='2099-01-01.1',live=null; // later than any version the game will have
 const {page,errors}=await device(browser,{save,width:390,height:760,setup:async p=>{
  await p.route('**/maintenance.json*',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({release:new Date(release).toISOString(),version})}));
  await p.route('**/version.json*',r=>live?r.fulfill({contentType:'application/json',body:JSON.stringify({v:live})}):r.continue())}});
 // coming back to the tab makes it look again at once
 const at=async ms=>{release=Date.now()+ms;await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await page.waitForTimeout(400)};
 const has=id=>page.evaluate(id=>!!document.getElementById(id),id),text=id=>page.evaluate(id=>document.getElementById(id)?.textContent||'',id);
 check(!await has('maint')&&!await has('maintbar'),'nothing shows more than four hours ahead');
 await at(3.5*HOUR);
 check(/Maintenance in 2 h/.test(await text('maintbar'))&&!await has('maint'),'the warning starts three hours before the game closes',await text('maintbar'));
 await page.click('#maintbar button');check(!await has('maintbar'),'and can be put away');
 await at(1.4*HOUR);check(await has('maintbar'),'it comes back as the close gets nearer');
 await at(.5*HOUR);
 check(/Closed for an update/.test(await text('maint'))&&!await has('maintbar'),'the game closes for the hour before the release');
 check(await page.evaluate(()=>[...document.body.children].every(c=>c.id==='maint'||c.inert)),'and nothing behind it can be used');
 await at(-60e3);
 check(/nearly in/.test(await text('maint')),'past the time, it stays closed until the new version is up',await text('maint'));
 live=version;await page.evaluate(()=>window.stillHere=1);
 await at(-60e3);await page.waitForFunction(()=>!window.stillHere,null,{timeout:8000}).catch(()=>{});await page.waitForTimeout(600);
 check(!await page.evaluate(()=>window.stillHere)&&!await has('maint'),'then the page reloads itself into it');
 version='2099-02-01.1';await at(.5*HOUR);check(await has('maint'),'(closed again for the next check)');
 await page.evaluate(()=>window.stillHere=1);
 await at(-3*HOUR);check(!await has('maint'),'a release that never arrives doesn’t lock anyone out');
 check(await page.evaluate(()=>window.stillHere===1&&![...document.body.children].some(c=>c.inert)),'and everything works again, with no reload');
 check(!errors.length,'no errors',errors.slice(0,2).join(' | '));
 // a match on the line is finished first (the game complains about the made-up one, so errors are counted above)
 await page.evaluate(()=>{window.__scr=scr;scr='play'});await at(.9*HOUR);
 check(!await has('maint')&&!await has('maintbar'),'a match already being shot is not interrupted');
 await page.evaluate(()=>{scr=window.__scr});await at(.9*HOUR);check(await has('maint'),'and the game closes after it');
 await browser.close();finish('maintenance')})();
