const {get}=require('./cdp.js');
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=l.find(x=>x.type==='page'&&/product\/edit/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});if(r.exceptionDetails)return 'EXC '+r.exceptionDetails.text; return r.result&&r.result.value};
 const click=async(label)=>{const p=await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(x=>(x.innerText||'').trim()==='${label}'&&x.offsetParent);if(!b.length)return '';const r=b[b.length-1].getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()`);
  if(!p){console.log(label,'nf');return;}
  const q=JSON.parse(p);for(const ty of ['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type:ty,x:q.x,y:q.y,button:'left',clickCount:1});console.log(label,'click',p);};
 console.log('cancel',await ev(`(()=>{const c=document.querySelectorAll('.js-image-cancel')[0];if(!c)return 'no';c.click();return 'clicked'})()`));
 await new Promise(r=>setTimeout(r,2500));
 console.log('zones',await ev(`JSON.stringify([...document.querySelectorAll('.image-zone img')].map(i=>(i.src||'').slice(-25)))`));
 console.log('buttons',await ev(`JSON.stringify([...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>(b.innerText||'').trim()).filter(Boolean).slice(0,12))`));
 ws.close();})();
