// The overhaul preview, not the live game. Wherever a copy of this branch is opened, it keeps its own saves and never
// talks to the live database, so trying it out can't touch anyone's real career.
// Releasing the overhaul means deleting this file and its script tag.
if(!['127.0.0.1','localhost'].includes(location.hostname)){ // the tests use these, with everything outside blocked
 Object.defineProperty(window,'CD_CONFIG',{value:{}}); // read-only and empty, so config.js can't switch accounts on
 const S=Storage.prototype;
 for(const f of ['getItem','setItem','removeItem']){const was=S[f];S[f]=function(k,...rest){return was.call(this,'next:'+k,...rest)}}
 addEventListener('DOMContentLoaded',()=>{const el=document.createElement('div');el.textContent='Overhaul preview';
  el.style.cssText='position:fixed;left:6px;bottom:6px;z-index:99;padding:2px 8px;border-radius:3px;background:#2a1206;color:#ffe7a3;font:700 11px/1.6 system-ui,sans-serif;pointer-events:none';
  document.body.appendChild(el);setInterval(()=>{el.hidden=typeof scr!=='undefined'&&scr==='play'},300)})} // it would sit over the match controls
