(async()=>{
 const v=await (await fetch('http://127.0.0.1:9222/json/version')).json();
 const ws=new WebSocket(v.webSocketDebuggerUrl);
 await new Promise(r=>ws.onopen=r);
 let id=0;const pend=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id)}};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
 const list=await (await fetch('http://127.0.0.1:9222/json/list')).json();
 for(const t of list) if(t.type==='page'){console.log('close',t.url,JSON.stringify(await send('Target.closeTarget',{targetId:t.id})));}
 await new Promise(r=>setTimeout(r,2500));
 const n=await send('Target.createTarget',{url:'https://payhip.com/builder/public'});
 console.log('new',JSON.stringify(n));
 process.exit(0);
})();
