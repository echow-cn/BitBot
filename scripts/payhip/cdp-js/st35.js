const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`JSON.stringify([...document.querySelectorAll('input[type=file]')].map((i,n)=>({n,accept:i.accept,id:i.id,name:i.name,cls:(i.className||'').slice(0,30),p:(i.closest('[class*=panel],[class*=menu],[class*=upload]')||{}).className||'',pp:i.parentElement?i.parentElement.className.slice(0,40):''})))`));c.close();})();
