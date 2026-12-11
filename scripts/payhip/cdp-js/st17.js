const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const m=document.querySelector('.sidebar-menu');if(!m)return 'none';return (m.outerHTML||'').replace(/\\s+/g,' ').slice(0,1200)})()`));c.close();})();
