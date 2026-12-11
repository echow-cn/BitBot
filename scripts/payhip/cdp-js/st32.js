const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 const pos=await evalJs(c,`(()=>{const f=document.querySelectorAll('iframe')[0];const fr=f.getBoundingClientRect();const d=f.contentDocument;const s=d.querySelectorAll('.section-wrapper')[2];const t=s.querySelector('img');t.scrollIntoView({block:'center'});const r=t.getBoundingClientRect();return JSON.stringify({x:Math.round(fr.left+r.left+r.width/2),y:Math.round(fr.top+r.top+r.height/2),ir:Math.round(r.width)})})()`);
 console.log(pos);const p=JSON.parse(pos);
 await c.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:p.x,y:p.y});
 await c.send('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',clickCount:1});
 await c.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',clickCount:1});
 await new Promise(r=>setTimeout(r,3000));
 console.log(await evalJs(c,`document.body.innerText.replace(/\\n{2,}/g,'\\n').slice(0,300)`));c.close();})();
