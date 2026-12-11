const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 for(const c of process.argv[2].split(',')){
  const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+c),{method:'PUT'})).json();
  await sleep(8000);
  const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
  ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
  await new Promise(r=>ws.onopen=r);
  const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
  const imgs=await ev(`JSON.stringify([...document.images].filter(i=>i.width>150).map(i=>i.src.slice(-70)+' '+i.width+'x'+i.height))`);
  console.log('IMGS '+c+' '+imgs);
  await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();
 }
})();
