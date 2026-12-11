const {get}=require('./cdp.js');
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
for(const t of l)if(t.type==='page'){
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,pa={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:pa}))});
 const r=await send('Runtime.evaluate',{expression:`document.body.innerText.replace(/\\s+/g,' ').slice(0,120)`,returnByValue:true});
 console.log(t.id.slice(0,8),t.title,'|',(r.result&&r.result.value)||'');
 ws.close();}
})();
