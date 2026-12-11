const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const o=[];document.querySelectorAll('*').forEach(el=>{if(el.children.length===0&&/^(Hero|About|Gallery|FAQ|Products|Text|Image|Video|Heading|Footer|Navigation|Contact|Links|Social)/i.test(el.innerText.trim())&&el.innerText.trim().length<30)o.push(el.tagName+':'+el.innerText.trim()+':'+(el.className||'').slice(0,40))});return JSON.stringify([...new Set(o)].slice(0,60))})()`));c.close();})();
