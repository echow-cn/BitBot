const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const d=document.querySelectorAll('iframe')[0].contentDocument;const secs=[...d.querySelectorAll('.section-wrapper')];return JSON.stringify(secs.map((s,i)=>({i,txt:(s.innerText||'').trim().replace(/\\s+/g,' ').slice(0,50),imgs:[...s.querySelectorAll('img')].map(im=>(im.currentSrc||im.src||'').slice(-40)+' '+im.naturalWidth+'x'+im.naturalHeight).slice(0,6)})))})()`));c.close();})();
