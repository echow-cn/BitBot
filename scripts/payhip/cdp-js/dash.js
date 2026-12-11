const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?https://payhip.com/dashboard/products',{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 await sleep(9000);
 console.log('URL '+await ev('location.href'));
 console.log('T '+await ev('document.title'));
 console.log('B '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,400)`));
 console.log('A '+await ev(`JSON.stringify([...document.querySelectorAll('a')].filter(a=>/edit|product/i.test(a.href)&&a.getBoundingClientRect().width>0).map(a=>[a.innerText.trim().slice(0,20),a.href.slice(0,90)]).slice(0,15))`));
 require('fs').writeFileSync('dashinfo.txt','x');
 ws.close();process.exit(0)})();
