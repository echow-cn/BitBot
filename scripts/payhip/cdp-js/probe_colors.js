const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Change store style');await sleep(2000);
 await clickByText(p,'Colors');await sleep(2000);
 await clickByText(p,'Switch default color scheme');await sleep(2500);
 const info=await p.ev(`JSON.stringify([...document.querySelectorAll('*')].filter(e=>e.children.length===0 && /^Aa (White|Light|Dark|Black|Highlight)$/.test((e.innerText||'').trim())).map(e=>{const r=e.getBoundingClientRect();const par=e.closest('[class]');return {t:e.innerText.trim(),cls:e.className,tag:e.tagName,r:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],pcls:(par?par.className:'').slice(0,60)}}))`);
 p.save('probe_colors',info);await p.shot('probe_colors');console.log(info);process.exit(0);
})();
