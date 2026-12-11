const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const d=document.querySelectorAll('iframe')[0].contentDocument;const b=d.body;const out=[];b.querySelectorAll('div,section').forEach(el=>{const t=(el.innerText||'').trim().replace(/\\s+/g,' ');if(t&&t.length>10&&el.children.length<40){out.push(el.tagName+'.'+(el.className&&el.className.toString?el.className.toString().slice(0,30):'')+'|'+t.slice(0,60))}});return JSON.stringify([...new Set(out)].slice(0,50))})()`));c.close();})();
