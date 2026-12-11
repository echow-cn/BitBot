const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const d=document.querySelectorAll('iframe')[0].contentDocument;const s=d.querySelectorAll('.section-wrapper')[2];return (s.outerHTML||'').replace(/\\s+/g,' ').slice(0,1800)})()`));c.close();})();
