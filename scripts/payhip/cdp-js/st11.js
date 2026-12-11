const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const t=document.body.innerText.replace(/\\n{2,}/g,'\\n').split('\\n');return JSON.stringify({n:t.length,head:t.slice(0,60)})})()`));c.close();})();
