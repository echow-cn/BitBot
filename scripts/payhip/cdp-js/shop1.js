const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?https://payhip.com/WeeStore/collection/all',{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR_'+(r&&r.exceptionDetails?r.exceptionDetails.text:'')};
 await sleep(11000);
 console.log('URL '+await ev('location.href'));
 console.log('T '+await ev('document.title'));
 const data=await ev(`JSON.stringify([...document.querySelectorAll('a[href*="/b/"]')].map(a=>{
   const c=a.closest('div');
   const t=(a.innerText||'').replace(/\\s+/g,' ').trim();
   return {href:a.href,txt:t.slice(0,120)};
 }).slice(0,30))`);
 console.log('CARDS '+data);
 const prices=await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,900)`);
 console.log('BODY '+prices);
 ws.close();process.exit(0)})().catch(e=>{console.log('E '+e.message);process.exit(1)});
