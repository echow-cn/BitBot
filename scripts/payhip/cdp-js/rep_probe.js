const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Add section');await sleep(3000);
 await p.ev(`(()=>{document.querySelector('.section-picker-iframe').contentDocument.querySelectorAll('.builder-section-picker-modal-preview-item')[0].click();return 1})()`);
 await sleep(4500);
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>(e.innerText||'').trim()==='Background'&&e.offsetParent!==null);b[b.length-1].click();return 1})()`);
 await sleep(1500);
 const r=await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>/^Replace$/.test((e.innerText||'').trim())&&e.offsetParent!==null);if(!b.length)return 'norep';b[b.length-1].click();return 'rep clicked'})()`);
 console.log(r);await sleep(2500);
 const info=await p.ev(`(()=>{const vis=e=>e.offsetParent!==null;return JSON.stringify({
  modal:(document.querySelector('.micromodal-slide.is-open')||{}).innerText||'',
  tabs:[...document.querySelectorAll('.js-panel,[class*=panel-]')].map(e=>e.className.slice(0,50)).slice(0,15),
  files:[...document.querySelectorAll('input[type=file]')].map(i=>({vis:vis(i),id:i.id}))})})()`);
 p.save('rep',info);await p.shot('rep');console.log(info.slice(0,1500));process.exit(0);
})();
