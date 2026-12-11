const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const o=[];document.querySelectorAll('*').forEach(el=>{const a=(el.getAttribute&&el.getAttribute('data-section-unique-id'))||'';const b=(el.getAttribute&&el.getAttribute('data-section-key'))||'';if(a||b)o.push(el.tagName+'.'+((el.className||'')+'').slice(0,40)+' key='+b+' id='+a)});return JSON.stringify([...new Set(o)].slice(0,20))})()`));c.close();})();
