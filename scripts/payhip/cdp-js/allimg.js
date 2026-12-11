const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{
  const d=document.querySelector('iframe').contentDocument;
  const out={};
  d.querySelectorAll('[data-section-key]').forEach(s=>{
   const k=s.getAttribute('data-section-key');
   out[k]=[...s.querySelectorAll('img')].map(e=>e.src.split('/').pop()).slice(0,5);
  });
  return JSON.stringify(out,null,1);
 })()`));
 c.close();
})();
