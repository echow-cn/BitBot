const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Make It Happen/i.test(e.innerText||''));if(s)s.click();return 1})()`);
 await sleep(4000);
 const info=await p.ev(`(()=>{const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]};
  return JSON.stringify({btns:[...document.querySelectorAll('button,a')].filter(e=>/save|discard|apply|done|publish/i.test((e.innerText||'').trim())).map(e=>({t:(e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,25),cls:(e.className||'').toString().slice(0,55),r:r(e),vis:e.offsetParent!==null})), body:document.body.innerText.slice(0,200)})})()`);
 p.save('sp2',info);console.log(info.slice(0,2500));process.exit(0);
})();
