const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/dashboard/);
 await c.send('Page.navigate',{url:'https://payhip.com/settings'});
 await new Promise(r=>setTimeout(r,6000));
 console.log(await evalJs(c,`JSON.stringify({t:document.title,u:location.href,h:document.body.innerText.replace(/\\s+/g,' ').slice(0,400)})`));c.close();})();
