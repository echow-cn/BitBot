const {get,evalJs}=require('./cdp.js');
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const cands=l.filter(t=>t.type==='page'&&t.url.includes('payhip.com')&&!t.url.includes('builder'));
 for(const t of cands){
  const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const pend={};
  ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
  await new Promise(r=>ws.onopen=r);
  const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r.result&&r.result.value};
  try{console.log((await ev(`JSON.stringify({t:document.title,u:location.href.slice(0,70)})`)));}catch(e){console.log('err')}
  ws.close();
 }
})();
