const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{const a=document.querySelector('.js-go-back-mode');if(!a)return 'noback';const r=a.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`).then(async s=>{console.log(s);if(s&&s[0]==='{'){const p=JSON.parse(s);await c.send('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',clickCount:1});await c.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',clickCount:1});}}));
 await new Promise(r=>setTimeout(r,2000));
 console.log(await evalJs(c,`document.body.innerText.replace(/\\n{2,}/g,'\\n').slice(0,600)`));c.close();})();
