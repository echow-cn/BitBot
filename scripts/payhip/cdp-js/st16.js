const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const it=[...document.querySelectorAll('.sidebar-menu [data-section-key], .sidebar-menu *')].filter(e=>e.getAttribute&&(e.getAttribute('data-section-key')||e.getAttribute('data-section-unique-id')));return JSON.stringify(it.map(e=>({t:e.tagName,c:(e.className+'').slice(0,40),k:e.getAttribute('data-section-key'),id:e.getAttribute('data-section-unique-id'),vis:e.offsetParent!==null})))})()`));c.close();})();
