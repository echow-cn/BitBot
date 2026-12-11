const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/payhip\.com/);
 await new Promise(r=>setTimeout(r,8000));
 console.log(await evalJs(c,`JSON.stringify({t:document.title,u:location.href.slice(0,80),h:document.body.innerText.replace(/\\s+/g,' ').slice(0,300)})`));c.close();})();
