const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const o=[];document.querySelectorAll('.modal,.modal-wrapper,[class*=modal],[class*=popup],[class*=overlay]').forEach(e=>{const r=e.getBoundingClientRect();const st=getComputedStyle(e);if(r.width>100&&st.display!=='none'&&st.visibility!=='hidden'&&st.opacity!=='0')o.push(e.className+' '+Math.round(r.width)+'x'+Math.round(r.height)+' z'+st.zIndex)});return JSON.stringify([...new Set(o)].slice(0,10))})()`));c.close();})();
