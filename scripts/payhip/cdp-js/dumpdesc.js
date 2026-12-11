const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const codes=['AXECD','joFw8','ay7KG','oMmHk'];
 for(const c of codes){
  const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+c),{method:'PUT'})).json();
  await sleep(8000);
  const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0;const pend={};
  ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}};
  await new Promise(r=>ws.onopen=r);
  const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
  const n=await ev(`(document.querySelector('[name=p_name]')||{}).value`);
  const d=await ev(`((document.querySelector('[name=p_desc]')||{}).value||'')`);
  require('fs').writeFileSync('desc_'+c+'.txt', (n||'')+'\n----\n'+(d||''));
  console.log('WROTE',c,(d||'').length);
  await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();
 }
})();
