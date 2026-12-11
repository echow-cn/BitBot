const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`document.body.innerText.replace(/\\n{2,}/g,'\\n').slice(0,1500)`));c.close();})();
