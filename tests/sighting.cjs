// The zero is a little out every match; everyone gets sighters; extreme cuts them until a discipline is finished;
// each season offers one to five private leagues.
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']}),save=Object.fromEntries(fixtures())['before-sighter-balance-201d659'];
 const {context,page,errors}=await device(browser,{save,setup:signedIn});
 await page.click('#tband [data-a=cont]');await page.waitForTimeout(900);
 const r=await page.evaluate(()=>{shut();
  const loaded={joined:C.leagues.map(g=>g.id).join(),rounds:C.cal.filter(e=>e.k<0).length,xt:JSON.stringify(C.xtitles),shown:leaguesShown().map(d=>d.id)};
  const keep=JSON.stringify(C),as=(set,fn)=>{Object.assign(C,set);const v=fn();C=JSON.parse(keep);return v};
  const bare={tier:0,step:0,coach:null,staff:[],bump:0,auto:true,crowns:{},hwins:{},gear:Object.fromEntries(Object.keys(C.gear).map(k=>[k,0]))};
  const size=()=>Array.from({length:80},()=>{const z=dayZero();return Math.hypot(z.x,z.y)});
  const newbie=as({...bare,cls:'ar10'},()=>({sg:sighterCount(sightBase()),hay:sighterCount(1),min:Math.min(...size()),max:Math.max(...size())}));
  const kitted=as({...bare,cls:'ar10',gear:{...bare.gear,rifle:4,sights:6}},()=>Math.max(...size()));
  const coached=as({...bare,cls:'ar10',staff:['walt']},()=>sighterCount(sightBase()));
  const hardX={cls:'ar10',crowns:{ar10:true},hwins:{ar10:EXWINS}},all={...C.wins,ar10:MASTERY.at(-1)};
  const extreme=as({...hardX,wins:all,xtitles:{}},()=>({sg:sighterCount(sightBase()),x:atX()}));
  const titled=as({...hardX,wins:{},xtitles:{ar10:true}},()=>atX());
  const back=as({...hardX,wins:all,xtitles:{ar10:true}},()=>({sg:sighterCount(sightBase()),x:atX(),tune:(M={},tuneFirst(()=>{}))}));
  const won=as({...hardX,xtitles:{}},()=>{award('tour');return !!C.xtitles.ar10});
  const plain=as({cls:'ar10',crowns:{},hwins:{},xtitles:{}},()=>{award('tour');return !!C.xtitles.ar10});
  const junk=tidy({...C,xtitles:{ar10:1,nope:1}}).xtitles;
  // the offer: one to five, the same all season, and an invitational only once invited
  const offers=inv=>as({inv},()=>Array.from({length:300},(_,i)=>leagueOffer(i+2).map(d=>d.id)));
  const no=offers(false),yes=offers(true),lengths=[...new Set([...no,...yes].map(L=>L.length))].sort().join();
  const league={lengths,same:leagueOffer(5).join()===leagueOffer(5).join(),noInv:no.every(L=>!L.some(id=>LEAGUES.find(d=>d.id===id).inv)),
   oneInv:yes.every(L=>L.filter(id=>LEAGUES.find(d=>d.id===id).inv).length===1),unique:[...no,...yes].every(L=>new Set(L).size===L.length),vary:new Set(no.map(String)).size};
  // five entries survive a save
  C.money=1e9;C.leagues=[];C.cal=baseCal();C.day=1;for(const id of ['hay','quick','dawn','cup','iron'])join(LEAGUES.find(d=>d.id===id));const five=C.leagues.length,back5=tidy(JSON.parse(JSON.stringify(C))).leagues.length;
  return {loaded,newbie,kitted,coached,extreme,titled,back,won,plain,junk,league,five,back5,auto:AUTOREQ[0][2],coaches:COACHES.map(q=>q.need)}});
 check(r.loaded.joined==='hay,quick,lamp'&&r.loaded.rounds===12&&r.loaded.xt==='{}','an older save keeps its leagues',JSON.stringify(r.loaded));
 check(['hay','quick','lamp'].every(id=>r.loaded.shown.includes(id)),'leagues you’ve joined stay listed',r.loaded.shown.join());
 check(r.newbie.sg===2&&r.newbie.hay===1,'a new shooter gets two sighters without a coach',JSON.stringify(r.newbie));
 check(r.newbie.min>=1&&r.newbie.max<=7,'a new shooter’s zero is always a little out',JSON.stringify(r.newbie));
 check(r.kitted<r.newbie.max&&r.coached>2,'kit narrows it and a coach adds sighters',`${r.kitted} ${r.coached}`);
 check(r.extreme.x&&r.extreme.sg===3&&r.titled===true,'extreme gives three without both a title and every mastery',JSON.stringify([r.extreme,r.titled]));
 check(!r.back.x&&r.back.sg>3&&r.back.tune===false,'a finished discipline sights as usual again, with no set-up',JSON.stringify(r.back));
 check(r.won&&!r.plain&&JSON.stringify(r.junk)==='{"ar10":true}','a title won at extreme is remembered',JSON.stringify([r.won,r.plain,r.junk]));
 check(r.league.lengths==='1,2,3,4,5'&&r.league.same&&r.league.noInv&&r.league.oneInv&&r.league.unique&&r.league.vary>20,'each season offers one to five leagues',JSON.stringify(r.league));
 check(r.five===5&&r.back5===5,'five entries survive a save',`${r.five} ${r.back5}`);
 check(r.auto===4&&r.coaches.every((n,i)=>!i||n>r.coaches[i-1])&&r.coaches.at(-1)>=150,'the rig and the coaches arrive later',r.coaches.join());
 check(!errors.length,'no errors',errors.join(' | '));
 await context.close();await browser.close();finish('sighting')})();
