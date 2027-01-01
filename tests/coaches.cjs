// Coaches kept for good can be upgraded and never leave; extremes give three sighters after a set-up; techniques pair.
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']}),save=Object.fromEntries(fixtures())['before-coach-upgrades-238c977'];
 const {context,page,errors}=await device(browser,{save,setup:signedIn});
 await page.click('#tband [data-a=cont]');await page.waitForTimeout(900);
 const r=await page.evaluate(()=>{shut();
  const lin=COACHES.find(q=>q.id==='lin'),start={lv:C.coachLv,unpaid:C.unpaid,staff:C.staff.length,coaches:COACHES.length,pairs:SYN.every(p=>p.slice(0,2).every(id=>COACHES.some(q=>q.id===id)))};
  C.money=1e6;const before={lift:coachLift('s'),room:coachRoom('s'),money:C.money};
  for(let i=0;i<8;i++)upgradeCoach('lin');
  const after={lv:coachLv(lin),lift:coachLift('s'),room:coachRoom('s'),paid:before.money-C.money,limit:limitFor('s',3)/limitFor('s',3,1)};
  upgradeCoach('walt');const fresh=perkLv('fresh');
  // a week with no money: everyone stays, at half strength and without their perks
  const full={lift:coachLift('s'),zero:perk('zero'),fresh:weekFresh(),room:coachRoom('s')};C.money=0;const lines=[];payKept(lines);
  const short={n:C.unpaid.length,staff:C.staff.length,lift:coachLift('s'),zero:perk('zero'),room:coachRoom('s'),lines:lines.length,money:C.money};
  C.money=1e6;const back=[];payKept(back);
  const again={n:C.unpaid.length,lift:coachLift('s'),zero:perk('zero'),lines:back.length};
  // only as far as the money goes, the biggest bonus first
  C.money=coachFee(lin);payKept([]);const some={lin:unpaid(lin),n:C.unpaid.length};
  const kept=tidy({...C,coachLv:{lin:99,walt:2,nobody:3},unpaid:['walt','nobody']});
  // technique pairs
  C.stats.c=90;C.skill.trg=90;C.tech=['bone'];const one=feel().held;C.tech=['bone','follow'];const two={held:feel().held,n:pairsOn().length};
  return {start,before,after,fresh,full,short,again,some,kept:[kept.coachLv,kept.unpaid],one,two}});
 check(r.start.staff===6&&!Object.keys(r.start.lv).length&&!r.start.unpaid.length,'an older save keeps its coaches, at level 0 and paid',JSON.stringify(r.start));
 check(r.start.coaches===10&&r.start.pairs,'ten coaches, and every pair names two of them',JSON.stringify(r.start));
 check(r.after.lv===5&&r.after.paid===180*(30+60+120+220+360),'five levels and no more, each paid for',JSON.stringify(r.after));
 check(r.after.lift>r.before.lift&&r.before.room===1&&Math.abs(r.after.room-1.2)<1e-9,'a level raises the bonus and the session limit',JSON.stringify([r.before,r.after]));
 check(r.fresh===1,'and the perk with a number in it',r.fresh);
 check(r.short.n===6&&r.short.staff===6&&r.short.money===0&&r.short.lines===1,'unpaid coaches stay',JSON.stringify(r.short));
 check(r.short.lift<r.full.lift&&r.short.lift>1&&r.full.zero&&!r.short.zero&&r.short.room<r.full.room&&r.short.room>1,'at half strength, without perks',JSON.stringify([r.full,r.short]));
 check(r.again.n===0&&r.again.lift===r.full.lift&&r.again.zero&&r.again.lines===1,'and are whole again once paid',JSON.stringify(r.again));
 check(!r.some.lin&&r.some.n===5,'the biggest bonus is paid first',JSON.stringify(r.some));
 check(r.kept[0].lin===5&&r.kept[0].walt===2&&!('nobody' in r.kept[0])&&r.kept[1].join()==='walt','levels and pay survive a save, junk doesn’t',JSON.stringify(r.kept));
 check(r.two.n===1&&Math.abs(r.two.held/r.one-.92)<1e-6,'a pair adds its bonus',JSON.stringify([r.one,r.two]));

 // the coach screen
 await page.evaluate(()=>{C.money=1e6;C.unpaid=['walt'];for(const k in C.stats)C.stats[k]=COACHES.at(-1).need;coachDlg()});await page.waitForTimeout(300);
 const cards=await page.$$eval('#dlg [data-piece^=coach_]',L=>L.length),ups=await page.$$('#dlg [data-up]');
 check(cards===10&&ups.length===5,'ten cards, with an upgrade on each kept coach below the top',cards+' '+ups.length);
 check(/Unpaid: half strength/.test(await page.textContent('#dlg')),'an unpaid coach says so');
 const lv=await page.evaluate(()=>C.coachLv.benno|0);await page.click('#dlg [data-up=benno]');await page.waitForTimeout(200);
 check(await page.evaluate(()=>C.coachLv.benno)===lv+1,'the button upgrades');

 // an extreme match: three sighters, and the rifle set up first
 const x=await page.evaluate(()=>{shut();C.unpaid=[];C.cls='ar10';C.belts=['ar10'];C.crowns={...C.crowns,ar10:1};C.hwins={...C.hwins,ar10:3};C.auto=true;C.tune={trig:1};firstMatch=(a,b)=>b();
  const v={hard:hardLv(),rig:rigOn(),sg:sighters(12),low:sighters(0)};enter({...tier().ev[3],kind:'open',day:C.day,fee:0});return v});
 check(x.hard===2&&!x.rig&&x.sg===3&&x.low===3,'three sighters at extreme, whatever the match asks for',JSON.stringify(x));
 const press=async()=>{for(let i=0;i<8;i++){const t=await page.textContent('#dlg').catch(()=>'');if(/Set up for today/.test(t))return true;const b=await page.$('#dlg #go')||await page.$('#dlg [data-a]');if(!b)return false;await b.click();await page.waitForTimeout(250)}return false};
 check(await press(),'the set-up comes before the line');
 const d=await page.evaluate(()=>({d:JSON.parse(JSON.stringify(M.tuneDay)),off:{...M.off},pressed:[...$('dlg').querySelectorAll('[data-day][aria-pressed=true]')].map(b=>[b.dataset.day,+b.dataset.v])}));
 check(d.d.say.length===3&&Object.keys(d.d.call).length===3,'the day upsets three dials',JSON.stringify(d.d));
 check(d.pressed.every(([id,v])=>v===(d.d.known.includes(id)?d.d.call[id]:0))&&d.pressed.length===5,'every time starts from standard, but for what Intel noted',JSON.stringify(d.pressed));
 for(const [id,v] of Object.entries(d.d.call))await page.click(`#dlg [data-day=${id}][data-v="${v}"]`);
 const fit=await page.evaluate(()=>{const day=M.tuneDay,right=matchFeel().wobble,keep={...day.set};day.set={};const none=matchFeel().wobble;day.set=keep;return {right,none,bench:C.tune.trig}});
 check(fit.right<fit.none&&fit.bench===1,'answering the day steadies the hold, and the bench is left alone',JSON.stringify(fit));
 await page.click('#dlg #go');await page.waitForTimeout(500);
 const on=await page.evaluate(()=>({scr,sight:stage.sight,tuned:M.tuned}));
 check(on.scr==='play'&&on.sight===3&&on.tuned===1,'then three sighters on the line',JSON.stringify(on));
 check(!errors.length,'no errors',errors.join(' | '));
 await context.close();await browser.close();finish('coaches')})();
