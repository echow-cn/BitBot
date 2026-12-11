const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?https://payhip.com/product/edit/joFw8',{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 await sleep(9000);
 console.log('URL '+await ev('location.href'));
 console.log('T '+await ev('document.title'));
 console.log('F '+await ev(`JSON.stringify([...document.querySelectorAll('input,textarea,select')].filter(i=>i.getBoundingClientRect().width>0).map(i=>[i.tagName,i.type||'',i.name||i.id||i.className.slice(0,26),(i.value||'').slice(0,40),Math.round(i.getBoundingClientRect().top)]).slice(0,25))`));
 console.log('IF '+await ev(`JSON.stringify([...document.querySelectorAll('iframe')].map(f=>[f.className.slice(0,30),f.id,f.src.slice(0,60)]))`));
 ws.close();process.exit(0)})();
