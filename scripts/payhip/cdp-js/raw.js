const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const list=await (await fetch('http://127.0.0.1:9222/json/list')).json();
 const t=list.find(x=>/builder/.test(x.url))||list.find(x=>x.type==='page');
 console.log('target',t.url);
 const ws=new WebSocket(t.webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 console.log('ws open');
 let id=0;const pend=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id)}};
 const send=(method,params={},to=8000)=>new Promise((res)=>{const i=++id;pend.set(i,res);ws.send(JSON.stringify({id:i,method,params}));setTimeout(()=>{if(pend.has(i)){pend.delete(i);res({error:'timeout '+method})}},to)});
 console.log(await send('Page.handleJavaScriptDialog',{accept:true}));
 console.log(JSON.stringify(await send('Runtime.evaluate',{expression:'document.title',returnByValue:true})));
 process.exit(0);
})();
