const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{
  const d=document.querySelector('iframe').contentDocument;
  const s=[...d.querySelectorAll('[data-section-key]')].find(e=>e.getAttribute('data-section-key')==='gallery');
  const imgs=[...s.querySelectorAll('img')].map(e=>e.src.slice(-45)+' '+e.naturalWidth+'x'+e.naturalHeight);
  const h=(s.querySelector('h1,h2,h3')||{}).innerText||'';
  return JSON.stringify({h,imgs},null,1);
 })()`));
 c.close();
})();
