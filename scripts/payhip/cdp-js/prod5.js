const {get}=require('./cdp.js');
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=l.find(x=>x.type==='page'&&/product\/edit/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});if(r.exceptionDetails)return 'EXC '+r.exceptionDetails.text; return r.result&&r.result.value};
 console.log(await ev(`JSON.stringify([...document.querySelectorAll('input[type=file]')].map((i,n)=>({n,id:i.id,acc:i.accept,multi:i.multiple,hide:i.offsetParent===null,par:(i.parentElement.className||'').slice(0,50),ctx:(i.closest('[class*=cover],[class*=upload],[class*=image]')||{}).className?String((i.closest('[class*=cover],[class*=upload],[class*=image]')||{}).className).slice(0,60):''})))`));ws.close();})();
