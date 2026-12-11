const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 try{
  const res=await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/product/edit/uT2rY'),{method:'PUT'});
  console.log('NEWHTTP='+res.status);
  const nt=await res.json();
  console.log('NEWID='+(nt.id||'none')+' WS='+(nt.webSocketDebuggerUrl?'y':'n'));
  await sleep(15000);
  const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
  ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
  await new Promise(r=>ws.onopen=r);
  console.log('OPEN=1');
  const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
  const r=await send('Runtime.evaluate',{expression:'document.title',returnByValue:true});
  console.log('RES='+JSON.stringify(r).slice(0,200));
  ws.close();
 }catch(e){console.log('EX='+e.message)}
 process.exit(0)})();
