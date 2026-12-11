const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 const pos=await evalJs(c,`(()=>{const b=[...document.querySelectorAll('button,a,span,div')].filter(x=>(x.innerText||'').trim()==='Replace');const el=b[b.length-1];if(!el)return 'no';const r=el.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),n:b.length})})()`);
 console.log(pos);const p=JSON.parse(pos);
 for(const t of ['mouseMoved','mousePressed','mouseReleased'])await c.send('Input.dispatchMouseEvent',{type:t,x:p.x,y:p.y,button:'left',clickCount:1});
 await new Promise(r=>setTimeout(r,2500));
 console.log(await evalJs(c,`JSON.stringify({files:document.querySelectorAll('input[type=file]').length,dialogs:[...document.querySelectorAll('[class*=modal],[class*=popup]')].filter(e=>e.offsetParent).map(e=>(e.className||'').slice(0,30)).slice(0,5),txt:document.body.innerText.replace(/\\s+/g,' ').slice(0,150)})`));
 c.close();})();
