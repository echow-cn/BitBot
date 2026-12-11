const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await clickByText(p,'Add section');await sleep(4000);
 const r=await p.ev(`(()=>{const d=document.querySelector('.section-picker-iframe').contentDocument;
  const a=[...d.querySelectorAll('a.js-content-section-family-link')].find(e=>(e.innerText||'').trim()==='FAQs');
  if(!a)return 'no';a.click();return 'clicked'})()`);
 console.log(r);await sleep(3500);
 const info=await p.ev(`(()=>{const d=document.querySelector('.section-picker-iframe').contentDocument;
   const it=[...d.querySelectorAll('.builder-section-picker-modal-preview-item')];
   return JSON.stringify({n:it.length,items:it.map(e=>({t:(e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,40),img:e.querySelector('img')?e.querySelector('img').src.slice(-40):''})),active:(d.querySelector('.js-content-section-family-link.active')||{}).innerText})})()`);
 console.log(info.slice(0,1200));
 p.shot('picker3');process.exit(0);
})();
