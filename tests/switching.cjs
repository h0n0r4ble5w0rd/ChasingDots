// Changing clubs part way through a team championship: you carry on only if the club you move to was still in it,
// and a player club never takes you into one. Also: the inner count on a whole-ring team table is kept
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']}),saves=Object.fromEntries(fixtures());
 const {page,errors}=await device(browser,{save:saves['before-club-rules-86f5036'],setup:signedIn});
 const run=(f,a)=>page.evaluate(f,a);
 check(await run(()=>C.champs.length===2&&C.teamQ===2&&!C.teamOut&&C.champs[1].L[0].length===3),'a championship from before the rule loads as it was',await run(()=>JSON.stringify([C.teamQ,C.teamOut,C.champs.map(c=>c.t)])));

 await run(()=>{
  window.byName=n=>ALLLANDS().flatMap(clubsIn).find(c=>c.name===n);
  // start the season's championship afresh, shooting for the first home club
  window.fresh=(day=2)=>{shut();hub();shut();C.off=null;C.day=day;C.champs=[];C.teamQ=0;C.teamOut=false;C.done={};C.cal=C.cal.filter(e=>!(e.k>20&&e.k<25));
   C.team='';joinTeam(clubOf('home'))};
  // shoot team round s with the clubs finishing in the order given
  window.round=(s,day,names)=>{C.day=day;const e=C.cal.find(e=>e.k===21+s&&!(e.d in C.done));if(e)e.d=day;else C.cal.push({d:day,k:21+s});C.done[day]=1;
   return teamStage({stage:s,kind:'team',day,field:TEAMROUNDS[s].field},names.map((n,i)=>({n,v:300-i,ins:30-i,me:n===C.club})),false)};
  window.home=()=>landClubs(homeLand()).map(c=>c.name);
  window.booked=()=>C.cal.filter(e=>e.k>20&&e.k<25&&!(e.d in C.done)).map(e=>e.k-21);
  window.wholeSeries=order=>{for(const d of [8,26,35])round(0,d,order)}});

 // your club goes out in the series; one that came through takes you on
 let got=await run(()=>{fresh();const h=home();wholeSeries([...h.slice(1,5),h[0],...h.slice(5,8)]);const out=C.teamOut;
  joinTeam(byName(h[1]));return {out,now:C.teamOut,q:C.teamQ,booked:booked()}});
 check(got.out&&!got.now&&got.q===1&&got.booked[0]===1,'a club that came through the series takes you to the regionals',JSON.stringify(got));
 got=await run(()=>{fresh();const h=home();wholeSeries([...h.slice(1,5),h[0],...h.slice(5,8)]);joinTeam(byName(h[6]));return {out:C.teamOut,booked:booked(),warn:switchWarn(byName(h[6]))}});
 check(got.out&&!got.booked.length&&/yours ends here/.test(got.warn),'a club that didn’t come through can’t',JSON.stringify(got));
 got=await run(()=>{fresh();const h=home();wholeSeries([...h.slice(1,5),h[0],...h.slice(5,8)]);C.day=60;joinTeam(byName(h[1]));return {out:C.teamOut}});
 check(got.out,'a round that has gone by while you were out stays gone',JSON.stringify(got));
 got=await run(()=>{fresh();const h=home();wholeSeries([...h.slice(1,5),h[0],...h.slice(5,8)]);joinTeam(clubsIn(ALLLANDS().filter(l=>l!==homeLand()&&!clubsIn(l).some(c=>CLUBS.includes(c.name))).at(-1))[7]);return {out:C.teamOut}});
 check(got.out,'nor can a club that was never in your championship',JSON.stringify(got));

 // you came through, then moved: your place stays behind with your old club
 got=await run(()=>{fresh();const h=home();wholeSeries(h.slice(0,8));round(1,55,[h[0],h[1],h[2],h[3]]);const was=C.teamQ;
  joinTeam(byName(h[2]));const a={q:C.teamQ,out:C.teamOut,booked:booked()};joinTeam(byName(h[3]));return {was,a,b:{out:C.teamOut,booked:booked()}}});
 check(got.was===2&&got.a.q===2&&!got.a.out&&got.a.booked.join()==='2','moving to another qualifier keeps the nationals',JSON.stringify(got));
 check(got.b.out&&!got.b.booked.length,'moving to a club that missed out loses them, though you had qualified',JSON.stringify(got));
 got=await run(()=>{fresh();const h=home();wholeSeries(h.slice(0,8));round(1,55,h.slice(0,4));
  const warn=switchWarn({id:'mp'});C.team='mp';C.mp={...C.mp,name:'Friends',id:'x',list:[],perks:{},col:0};joinTeam({id:'mp',name:'Friends',mates:[],note:'',rate:1,dues:0,need:1});return {warn,out:C.teamOut,booked:booked()}});
 check(got.out&&!got.booked.length&&/player club can’t take you/.test(got.warn),'a player club never takes you into a championship part way',JSON.stringify(got));
 check(await run(()=>{fresh();C.team='';joinTeam(byName(home()[3]));return !C.teamOut&&C.teamQ===0}),'before any team round, moving costs nothing');

 // the series is still going
 got=await run(()=>{fresh();const h=home();round(0,8,h.slice(0,8));const left=C.champs[0].left,rounds=booked().length;joinTeam(byName(h[2]));
  const out=C.teamOut,after=booked().length,field=rivalClubs({stage:0,kind:'team'}).filter(n=>n!==C.club).slice(0,7),first=C.champs[0].L.find(q=>q[0]===h[2])[1];
  return {left,rounds,out,after,first,same:[...field,C.club].sort().join()===C.champs[0].L.map(q=>q[0]).sort().join()}});
 check(got.left===2&&!got.out&&got.after===got.rounds&&got.same,'mid-series, a club in reach carries on, against the same field',JSON.stringify(got));
 got=await run(()=>{const h=home();round(0,26,[h[2],h[0],h[1],h[3],h[4],h[5],h[6],h[7]]);return {pts:C.champs[0].L.find(q=>q[0]===h[2])[1],me:C.champs[0].L.find(q=>q[2])[0]===h[2]}});
 check(got.pts===6+10&&got.me,'and its points carry on adding up',JSON.stringify(got));
 // two rounds in with the same four on top, the last club can't catch fourth place with one to shoot
 await run(()=>{window.twoRounds=()=>{fresh();const h=home();round(0,8,h.slice(0,8));round(0,26,[h[3],h[2],h[1],h[0],...h.slice(4,8)]);C.day=27}});
 got=await run(()=>{twoRounds();const h=home(),had=booked().filter(k=>k===0).length;joinTeam(byName(h[7]));return {had,out:C.teamOut,booked:booked()}});
 check(got.had===1&&got.out&&!got.booked.length,'mid-series, a club that can’t make the places ends it',JSON.stringify(got));
 got=await run(()=>{const h=home();joinTeam(byName(h[1]));return {out:C.teamOut,back:booked(),days:C.cal.filter(e=>e.k===21&&!(e.d in C.done)).map(e=>e.d)}});
 check(!got.out&&got.back.filter(k=>k===0).length===1&&got.days[0]>27,'moving back into reach books the round that is left',JSON.stringify(got));

 // a club that has gone out doesn't turn up again
 got=await run(()=>{fresh();const h=home();wholeSeries(h.slice(0,8));const reg=rivalClubs({stage:1,kind:'team'});round(1,55,[h[0],h[1],h[2],h[3]]);
  const nat=rivalClubs({stage:2,kind:'team'});return {reg:reg.slice(0,4).join()===h.slice(0,4).join(),regOut:h.slice(4,8).some(n=>reg.includes(n)),natOut:[h[3],...h.slice(4,8)].some(n=>nat.includes(n)),n:nat.length}});
 check(got.reg&&!got.regOut&&!got.natOut&&got.n>=12,'later rounds are against qualifiers, and never a club already out',JSON.stringify(got));

 // the inner count stays beside a whole-ring table, through the save
 got=await run(()=>{fresh();const keep=[C.tier,C.step,C.champ];Object.assign(C,{tier:0,step:0,champ:0});const h=home();wholeSeries(h.slice(0,8));round(1,55,h.slice(0,4));saveC();
  const row=tidy(JSON.parse(localStorage.getItem('innerten.career'))).champs[1].L[0],html=championshipHTML();[C.tier,C.step,C.champ]=keep;return {row,shown:html.includes('300-30')}});
 check(got.row.length===4&&got.row[3]===30&&got.shown,'team tables keep their inner tens',JSON.stringify(got));

 check(errors.length===0,'no errors',errors.join(' | '));
 await browser.close();finish('switching clubs')})();
