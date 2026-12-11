const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 await c.send('Page.navigate',{url:'https://payhip.com/builder/public'});
 await sleep(12000);
 console.log(await evalJs(c,`JSON.stringify({t:document.title,ifr:document.querySelectorAll('iframe').length,b:document.body.innerText.replace(/\\s+/g,' ').slice(0,120)})`));
 c.close();
})();
