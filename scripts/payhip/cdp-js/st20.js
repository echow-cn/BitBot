const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const d=document.querySelectorAll('iframe')[0].contentDocument;const s=d.querySelectorAll('.section-wrapper')[2];const img=s.querySelector('img');const r=img.getBoundingClientRect();const opt={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerType:'mouse',isPrimary:true,button:0};['pointerdown','pointerup','mousedown','mouseup','click'].forEach(t=>{img.dispatchEvent(t.startsWith('pointer')?new PointerEvent(t,opt):new MouseEvent(t,opt))});return 'ok '+Math.round(r.width)})()`));
 await new Promise(r=>setTimeout(r,2500));
 console.log(await evalJs(c,`document.body.innerText.replace(/\\n{2,}/g,'\\n').split('\\n').slice(4,12).join(' | ')`));c.close();})();
