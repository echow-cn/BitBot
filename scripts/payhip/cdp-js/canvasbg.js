const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{
  const d=document.querySelector('iframe').contentDocument;
  const s=[...d.querySelectorAll('[data-section-key]')].find(e=>e.getAttribute('data-section-key')==='headline');
  const all=[...s.querySelectorAll('*')].map(e=>getComputedStyle(e).backgroundImage).filter(x=>x&&x!=='none').map(x=>x.slice(-55));
  const imgs=[...s.querySelectorAll('img')].map(e=>e.src.slice(-45)+' '+e.naturalWidth+'x'+e.naturalHeight);
  return JSON.stringify({bgs:[...new Set(all)],imgs});
 })()`));
 c.close();
})();
