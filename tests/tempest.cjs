// the month's colours, the choice to go back to orange, and the cards a player can save
const L=require('./lib.cjs');
(async()=>{const b=await L.chromium.launch({args:['--no-sandbox']}),all=Object.fromEntries(L.fixtures());
 const {page,errors}=await L.device(b,{save:all['before-prestige-9c2bc44'],width:360,height:740,setup:L.signedIn});
 const css=()=>page.evaluate(()=>document.getElementById('tltheme')?.textContent||'');
 L.check((await css()).includes('--lac'),'the front page wears this month');
 const months=await page.evaluate(async()=>{const out=[];for(let m=1;m<=12;m++){tlSet({preview:m});const img=await tlImg(tlScene(tlNow()));out.push([tlNow().name,img.width>0,document.getElementById('tltheme').textContent.includes(tlNow().deep),document.getElementById('tlchip').textContent.includes(tlNow().name)])}tlSet({preview:0});return out});
 L.check(new Set(months.map(q=>q[0])).size===12&&months.every(q=>q[1]&&q[2]&&q[3]),'all twelve months draw and apply',JSON.stringify(months));
 // cards: each shape paints a full-size picture
 const sizes=await page.evaluate(async()=>{const out=[];for(const spec of [{head:'CHAMPION',name:'Robin',big:'1st',line:'of 40',medals:true,rows:[['A','1'],['B','2'],['C','3']]},{head:'NEW TEAM',plate:'Post Office',panel:[['Shooters:','4']]},{head:'CHAMPIONS OF THE WEEK',boxes:[['A','B','1']]}]){const cv=await tlCard(spec);out.push([cv.width,cv.height,cv.toDataURL().length>50000])}return out});
 L.check(sizes.every(([w,h,full])=>w===1080&&h===1620&&full),'cards paint',JSON.stringify(sizes));
 // the viewer opens over the game, keeps the keys to itself and hands the page back
 await page.click('#tband [data-a=cont]');await page.waitForTimeout(400);
 await page.evaluate(()=>{shut();C.tut={...C.tut,on:0,hub:1,range:1,ref:1,first:1,six:1};C.brk=false;C.picked=C.season;for(const p of pieces())C.intro[p.id]=1;saveC();hub();BD.tab="all";bdDlg()});
 await page.click('#tlboard');await page.waitForSelector('#tlview img');
 L.check(await page.evaluate(()=>document.getElementById('veil').inert===true),'nothing behind the card takes a tap');
 const [dl]=await Promise.all([page.waitForEvent('download',{timeout:8000}).catch(()=>null),page.click('#tlsave')]);
 L.check(dl?.suggestedFilename()==='chasing-dots-leaderboard.png','the card saves as a picture',dl?.suggestedFilename());
 await page.keyboard.press('Escape');await page.waitForTimeout(150);
 L.check(await page.evaluate(()=>!document.getElementById('tlview')&&!document.getElementById('veil').inert&&!document.getElementById('veil').hidden),'closing the card leaves the page as it was');
 // back to orange, from Make it yours
 await page.evaluate(()=>{shut();hub();lookDlg(4)});await page.click('[data-tl=classic]');
 L.check(await css()===''&&await page.evaluate(()=>!tlOn()),'classic orange puts the old colours back');
 await page.reload();await page.waitForTimeout(400);
 L.check(await css()==='','and it is remembered');
 L.check(!errors.length,'no page errors',errors.slice(0,3).join(' | '));
 await b.close();L.finish('tempest league')})();
