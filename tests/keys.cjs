// Keys and mouse buttons chosen by the player: the usual ones, changing them in a match, and what the screens then say
const {chromium,fixtures,device,signedIn,check,finish}=require('./lib.cjs');
(async()=>{const browser=await chromium.launch({args:['--no-sandbox']});
 const [,save]=fixtures().find(([n])=>n==='late-game');
 const play=page=>page.evaluate(()=>{C.tut={...C.tut,on:0,range:1,hub:1,first:1};shut();hub();shut();C.fresh=100;
  enter({...tier().ev[3],kind:'tour',bouts:2,day:C.day,sight:undefined});for(let i=0;i<30&&scr!=='play';i++){const b=$('go')||$('dlg').querySelector('button');b?.click()}});
 const {page,errors}=await device(browser,{save,setup:signedIn});
 await play(page);await page.waitForTimeout(600);
 const state=()=>page.evaluate(()=>({fire:inp.fire,hold:inp.hold,nudge:!!inp.keys.right,e:run.e,dt:$('veil').hidden?'':$('dt').textContent}));
 const during=async(down,up)=>{await down();await page.waitForTimeout(60);const a=await state();await up();await page.waitForTimeout(60);return [a,await state()]};
 const key=k=>during(()=>page.keyboard.down(k),()=>page.keyboard.up(k));
 const at=await page.evaluate(()=>({x:scope.x,y:scope.y}));
 const click=button=>during(async()=>{await page.mouse.move(at.x,at.y);await page.mouse.down({button})},()=>page.mouse.up({button}));
 const is=(r,f)=>r[0][f]===true&&r[1][f]===false;

 check(is(await key('Space'),'fire')&&is(await click('left'),'fire'),'Space and the left button squeeze');
 check(is(await key('f'),'hold')&&is(await key('Shift'),'hold')&&is(await click('right'),'hold'),'F, Shift and the right button hold the breath');
 check(is(await key('d'),'nudge'),'D nudges the aim');
 const e0=(await state()).e;await page.keyboard.press('ArrowUp');
 check((await state()).e===e0+1,'the up arrow dials elevation');
 // outdoors, a rifle that shoots high at the zero distance needs the dial below zero
 const low=await page.evaluate(()=>{const was=run.e,{air,venue}=stage;Object.assign(stage,{air:0,venue:undefined});run.e=0;for(let i=0;i<3;i++)turn('e',-1);
  const q={e:run.e,words:$('ev').textContent};Object.assign(stage,{air,venue});run.e=was;dials();return q});
 check(low.e===-3&&low.words==='3 down','and it goes below zero',JSON.stringify(low));

 // change them from the pause menu
 const slot=(id,n)=>`[data-bind="${id}"][data-slot="${n}"]`;
 const text=s=>page.textContent(s);
 await page.keyboard.press('Escape');await page.click('#ckeys');
 check((await state()).dt==='Controls'&&await text(slot('fire',0))==='Left click'&&await text(slot('fire',1))==='Space','the pause menu opens the controls');
 await page.click(slot('fire',1));await page.keyboard.press('k');
 check(await text(slot('fire',1))==='K','a new key is taken');
 await page.click(slot('breath',0));await page.waitForTimeout(500);
 const box=await page.locator(slot('breath',0)).boundingBox(); // by hand: the box is redrawn under the press
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.up();
 check(await text(slot('breath',0))==='Left click'&&await text(slot('fire',0))==='Right click','a mouse button in use swaps places',await text('.binds'));
 await page.click(slot('eup',0));await page.keyboard.press('i');
 await page.click(slot('focus',0));await page.keyboard.press('Delete');
 check(await text(slot('focus',0))==='Not set','Delete removes a key');
 await page.click(slot('fire',0));await page.keyboard.press('Delete');await page.click(slot('fire',0));await page.keyboard.press('Delete');
 check(await text(slot('fire',0))==='K'&&/needs at least one/.test(await text('.bindsay')),'the trigger always keeps a key',await text('.binds'));
 await page.click(slot('rest',0));await page.keyboard.press('Escape');
 check(await text(slot('rest',0))==='R'&&(await state()).dt==='Controls','Esc cancels and stays');
 check(await page.getAttribute('#focusb','title')==='Focus'&&await page.getAttribute('#rest','title')==='Rest your arms (R)','the match buttons’ tips follow');
 await page.click('#no');
 check((await state()).dt==='Paused'&&/The left mouse button, F or Shift/.test(await text('#dlg dl'))&&/I and the down arrow for elevation/.test(await text('#dlg dl')),'the pause menu names the new keys',await text('#dlg dl'));
 await page.keyboard.press('Escape');
 const space=await key('Space'),k=await key('k');
 check(!space[0].fire&&is(k,'fire'),'K squeezes now and Space does nothing');
 check(is(await click('left'),'hold'),'the left button holds the breath now');
 const e1=(await state()).e;await page.keyboard.press('i');
 check((await state()).e===e1+1,'I dials elevation');

 // kept on this computer, and on the screen in Gear
 await page.reload();await page.waitForTimeout(500);
 check(await page.evaluate(()=>binds.fire.join()==='k'&&binds.eup.join()==='i'&&!binds.focus.length),'still set after a reload',await page.evaluate(()=>JSON.stringify(binds)));
 check(await page.getAttribute('#focusb','title')==='Focus','and the tips still match');
 await page.evaluate(()=>{shut();hub();shut();lookDlg(5)});
 check(await page.locator('[data-bind]').count()>12,'Gear, Look has a Controls tab');
 await page.click('#bindreset');
 check(await page.evaluate(()=>JSON.stringify(binds)===JSON.stringify(usualKeys())),'the usual keys come back');
 check(!errors.length,'no errors',errors.join('; '));

 // anything odd in storage falls back to something playable
 const tidy=await page.evaluate(()=>[tidyKeys(null),tidyKeys({fire:[],breath:'x'}),tidyKeys({fire:['f','Escape',7,'F5'],rest:['f']})]);
 check(tidy[0].fire.join()==='Mouse0, '&&tidy[1].fire.join()==='Mouse0, '&&tidy[1].breath.join()==='Mouse2,f,Shift'&&tidy[2].fire.join()==='f'&&!tidy[2].breath.includes('f'),'bad stored keys are ignored',JSON.stringify(tidy));

 // a touch screen has nothing to choose
 const phone=await device(browser,{save,setup:signedIn,width:390,height:780});
 await phone.page.evaluate(()=>{document.body.classList.add('touch');shut();hub();shut();lookDlg(0)});
 check(!await phone.page.locator('[data-tab="5"]').count(),'no Controls tab on a phone');
 await play(phone.page);await phone.page.evaluate(()=>pause());
 check(!await phone.page.locator('#ckeys').count()&&!phone.errors.length,'nor in the pause menu',phone.errors.join('; '));
 await browser.close();finish('keys')})();
