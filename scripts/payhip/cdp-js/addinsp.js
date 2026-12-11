const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/add/digital'),{method:'PUT'})).json();
 await sleep(12000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('URL '+await ev('location.href'));
 console.log('FIELDS '+await ev(`JSON.stringify([...document.querySelectorAll('input,select,textarea')].filter(e=>e.type!=='hidden').map(e=>({tag:e.tagName,n:e.name,id:e.id,t:e.type,ph:e.placeholder||'',lab:(e.labels&&e.labels[0]?e.labels[0].innerText:'').slice(0,30)})).slice(0,40))`));
 console.log('BTNS '+await ev(`JSON.stringify([...document.querySelectorAll('button,input[type=submit],a.btn')].map(b=>(b.innerText||b.value||'').trim()).filter(t=>t).slice(0,15))`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
