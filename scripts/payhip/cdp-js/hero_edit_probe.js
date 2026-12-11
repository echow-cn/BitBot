const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Add section');await sleep(3000);
 await p.ev(`(()=>{document.querySelector('.section-picker-iframe').contentDocument.querySelectorAll('.builder-section-picker-modal-preview-item')[0].click();return 1})()`);
 await sleep(5000);
 const info=await p.ev(`(()=>{
  const vis=e=>e.offsetParent!==null;
  const ce=[...document.querySelectorAll('[contenteditable]')].filter(vis).map(d=>({cls:d.className.slice(0,60),html:d.innerHTML.slice(0,100),tag:d.tagName}));
  const inp=[...document.querySelectorAll('input,textarea')].filter(vis).map(i=>({t:i.type,ph:i.placeholder||'',v:i.value,cls:i.className.slice(0,60)}));
  const btns=[...document.querySelectorAll('button,a')].filter(vis).map(b=>(b.innerText||'').replace(/\\s+/g,' ').trim()).filter(x=>x&&x.length<40).slice(0,60);
  return JSON.stringify({ce,inp,btns})})()`);
 p.save('hep',info);await p.shot('hep');console.log(info.slice(0,3000));process.exit(0);
})();
