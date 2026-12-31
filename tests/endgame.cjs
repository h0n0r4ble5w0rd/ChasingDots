// A career played far past the end: prestige up to its limit, hundreds of seasons and very large sums
// all have to survive a reload and stay readable on a phone
const {chromium,fixtures,device,check,finish}=require('./lib.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']}),saves=Object.fromEntries(fixtures());
 const {page,errors}=await device(browser,{save:saves['before-prestige-9c2bc44'],width:360,height:740});
 await page.click('#tband [data-a=cont]');await page.waitForTimeout(400);
 const run_=(f,a)=>page.evaluate(f,a);
 check(await run_(()=>PRESTIGEMAX>=99),'the limit is far beyond reach');

 // one short of the limit, with every shelf full
 await run_(()=>{shut();C.tut={...C.tut,on:0,hub:1,ref:1,first:1,six:1};C.tier=3;if(!onTeam())joinTeam(clubOf('home'));
  C.prestige=PRESTIGEMAX-1;C.season=240;C.age=99;C.money=8e15;C.rested=240;C.offLast=238;C.champ=130;
  for(const k in C.stats)C.stats[k]=statCap()-1;for(const k in C.skill)C.skill[k]=(SOCIAL[k]?socCap():statCap())-1;
  for(const q of ALLKIT)C.gear[q.id]=q.ups.length;for(const k in LOCKS)C.intro[k]=1;C.intro._p=1;for(const p of pieces())C.intro[p.id]=1;saveC();hub()});
 const before=await run_(()=>({p:C.prestige,season:C.season,money:C.money,rested:C.rested,offLast:C.offLast,champ:C.champ,skill:C.skill.charm,stat:C.stats.b}));
 await page.reload();await page.waitForTimeout(500);
 await page.click('#tband [data-a=cont]');await page.waitForTimeout(400);
 const after=await run_(()=>({p:C.prestige,season:C.season,money:C.money,rested:C.rested,offLast:C.offLast,champ:C.champ,skill:C.skill.charm,stat:C.stats.b}));
 check(JSON.stringify(before)===JSON.stringify(after),'a career that far along reloads as it was',JSON.stringify([before,after]));

 // the last prestige
 await run_(()=>{shut();C.tut={...C.tut,on:0};for(const q of ALLKIT)C.gear[q.id]=q.ups.length;kit()});
 check(await run_(()=>prestigeReady()&&!!$('prestige')),'the last prestige is offered');
 const was=await run_(()=>C.stats.b);
 await run_(()=>{$('prestige').click()});await run_(()=>{$('go').click()});await page.waitForTimeout(200);
 check(await run_(w=>C.prestige===PRESTIGEMAX&&C.stats.b===w+PRESTIGEADD&&!prestigeReady(),was),'it adds 3 and there is no more');
 const shop=await run_(()=>({text:$('dlg').textContent,wide:document.documentElement.scrollWidth>innerWidth,
  spill:[...$('dlg').querySelectorAll('button,.card,.prestige,.purse')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length,
  price:Math.max(...openKit().flatMap(q=>q.ups.map(u=>priceOf(u[1]))))}));
 check(!/NaN|Infinity|e\+\d/.test(shop.text)&&!shop.wide&&!shop.spill,'the shop stays readable at those prices',JSON.stringify([shop.wide,shop.spill,shop.text.slice(0,200)]));
 check(await run_(()=>cash(950)==='$950'&&cash(1250000)==='$1,250,000'&&cash(3.94e9)==='$3.94B'&&cash(7.9e15)==='$7900T'),'only billions are shortened');

 // the years keep counting, and a shooter stops ageing at 99
 await run_(()=>{shut();hub();shut();seasonEnd()});await page.waitForTimeout(300);
 check(await run_(()=>C.season===241&&C.age===99),'season 241 follows season 240',await run_(()=>[C.season,C.age].join()));
 await run_(()=>{saveC()});
 check(await run_(()=>tidy(JSON.parse(localStorage.getItem(SAVE))).season===241),'and it is saved');
 // the leaderboard only takes numbers the database accepts
 check(await run_(()=>{const q=myRow().card||myRow();return q.season<=99&&q.age<=99&&q.worlds<=99&&q.ovr<=999}),'the leaderboard card stays inside the database limits',await run_(()=>JSON.stringify(myRow()).slice(0,200)));
 check(!errors.length,'no errors',errors.slice(0,3).join(' | '));
 await browser.close();finish('endgame')})();
