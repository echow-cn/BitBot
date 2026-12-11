const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const f=document.querySelectorAll('iframe')[0];const w=f.contentWindow,d=f.contentDocument;const s=d.querySelectorAll('.section-wrapper')[2];s.scrollIntoView({block:'center'});const t=s.querySelector('.about-me-text-wrapper')||s;const r=t.getBoundingClientRect();['mousedown','mouseup','click'].forEach(ty=>t.dispatchEvent(new MouseEvent(ty,{bubbles:true,clientX:r.left+20,clientY:r.top+20})));return 'clicked'})()`));
 await new Promise(r=>setTimeout(r,2500));
 console.log(await evalJs(c,`document.body.innerText.replace(/\\n{2,}/g,'\\n').slice(0,700)`));c.close();})();
