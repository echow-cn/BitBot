const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 const pos=await evalJs(c,`(()=>{const el=[...document.querySelectorAll('*')].find(e=>e.children.length===0&&(e.innerText||'').trim().startsWith('Wee Store · Digital'));if(!el)return 'no';el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()`);
 console.log(pos);const p=JSON.parse(pos);
 await c.send('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',clickCount:1});
 await c.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',clickCount:1});
 await new Promise(r=>setTimeout(r,2500));
 console.log(await evalJs(c,`document.body.innerText.replace(/\\n{2,}/g,'\\n').slice(0,400)`));c.close();})();
