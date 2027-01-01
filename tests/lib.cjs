// shared by the browser tests: serves the game over HTTP, as GitHub Pages does, and opens it as a returning player would
const fs=require('fs'),path=require('path'),http=require('http');
let pw;try{pw=require('playwright')}catch{pw=require('/opt/npm-tools/node_modules/playwright')}
const ROOT=path.resolve(__dirname,'..'),TYPES={'.html':'text/html','.js':'text/javascript','.json':'application/json','.mp3':'audio/mpeg'};
let server=null;
const serve=()=>server||(server=new Promise(ok=>{const s=http.createServer((q,r)=>{const f=path.join(ROOT,path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/,'/index.html'));
 fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':(TYPES[path.extname(f)]||'application/octet-stream')+';charset=utf-8','cache-control':'no-store'});r.end(e?'':d)})});
 s.listen(0,'127.0.0.1',()=>{s.unref();ok(`http://127.0.0.1:${s.address().port}/`)})}));
const fixtures=()=>fs.readdirSync(__dirname+'/saves').filter(f=>f.endsWith('.json')).map(f=>[f.slice(0,-5),fs.readFileSync(__dirname+'/saves/'+f,'utf8').trim()]);
// a device: its own storage, optionally already holding a save before the game's first script runs
// Saves from before 2.0 retire to Legacy when the page opens (tests/legacy.cjs). The other tests are about careers
// that carry on, so unless `asIs` is set the save is marked as one of those
const carriesOn=raw=>{try{return JSON.stringify({...JSON.parse(raw),legend:false})}catch{return raw}};
async function device(browser,{save,width=1200,height=850,setup,asIs}={}){
 if(save&&!asIs)save=carriesOn(save);
 const context=await browser.newContext({viewport:{width,height}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load/.test(m.text()))errors.push(m.text().slice(0,300))});
 const home=await serve();
 await page.route(u=>/^https?:$/.test(u.protocol)&&u.hostname!=='127.0.0.1',r=>r.abort()); // nothing outside this machine
 await page.route('**/notice.json*',r=>r.fulfill({contentType:'application/json',body:'{}'})); // tests don't depend on whether a release is being built
 await page.route('**/maintenance.json*',r=>r.fulfill({contentType:'application/json',body:'{}'})); // or on the clock
 if(setup)await setup(page);
 if(save)await context.addInitScript(s=>{if(!localStorage.getItem('test.seeded')){localStorage.setItem('test.seeded','1');localStorage.setItem('innerten.career',s)}},save);
 await page.goto(home);await page.waitForTimeout(300);
 return {context,page,errors}}
let failed=0;
// a device whose player has an account but no connection: the game opens their own career without asking
const signedIn=page=>page.addInitScript(()=>{if(!localStorage.getItem('chasingdots.cloud'))localStorage.setItem('chasingdots.cloud',JSON.stringify({user:'tester',had:true}))});
const check=(ok,what,detail='')=>{if(!ok){failed++;console.log('FAIL',what,detail)}else if(process.env.VERBOSE)console.log('ok  ',what)};
const finish=name=>{console.log(`${name}: ${failed?failed+' failed':'all passed'}`);process.exit(failed?1:0)};
module.exports={fs,ROOT,chromium:pw.chromium,fixtures,device,signedIn,check,finish};
