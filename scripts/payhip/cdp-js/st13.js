const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const b=[...document.querySelectorAll('a,button,div')].find(x=>x.innerText&&x.innerText.trim()==='Back');if(!b)return 'noback';b.click();return 'ok'})()`));
 await new Promise(r=>setTimeout(r,2000));
 console.log(await evalJs(c,`document.body.innerText.replace(/\\n{2,}/g,'\\n').slice(0,900)`));c.close();})();
