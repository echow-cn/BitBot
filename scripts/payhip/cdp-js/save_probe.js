const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Add section');await sleep(3000);
 await p.ev(`(()=>{document.querySelector('.section-picker-iframe').contentDocument.querySelectorAll('.builder-section-picker-modal-preview-item')[0].click();return 1})()`);
 await sleep(5000);
 const info=await p.ev(`(()=>{const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]};
  return JSON.stringify({btns:[...document.querySelectorAll('button,a')].filter(e=>/Save|Discard|Publish|Undo/i.test((e.innerText||'').trim())).map(e=>({t:(e.innerText||'').trim(),cls:(e.className||'').toString().slice(0,50),r:r(e),vis:e.offsetParent!==null})),
  secs:[...document.querySelectorAll('.js-section')].map(e=>(e.innerText||'').replace(/\\s+/g,' ').slice(0,30))})})()`);
 p.save('savep',info);console.log(info.slice(0,2500));process.exit(0);
})();
