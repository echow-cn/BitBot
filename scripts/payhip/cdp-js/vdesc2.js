const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 for(const c of ['JzTcD','ay7KG','oMmHk']){
  const nt=await (await fetch(BASE+'/json/new?https://payhip.com/b/'+c,{method:'PUT'})).json();
  const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
  await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
  const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
  await sleep(8000);
  console.log('V '+c+' glance='+await ev(`document.body.innerText.includes('At a glance')`)+' use='+await ev(`document.body.innerText.includes('Use it for')`));
  await send('Page.close');ws.close();
 }
 process.exit(0)})();
