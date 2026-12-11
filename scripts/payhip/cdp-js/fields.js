const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+process.argv[2]),{method:'PUT'})).json();
 await sleep(8500);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('F '+await ev(`JSON.stringify([...document.querySelectorAll('input,textarea')].filter(i=>/imag|photo|thumb/i.test((i.name||'')+(i.id||'')+(i.className||''))).map(i=>({n:i.name,id:i.id,t:i.type,v:(i.value||'').slice(0,80)})))`));
 console.log('FORM '+await ev(`JSON.stringify([...new FormData(document.querySelector('form')).entries()].filter(([k])=>/imag|photo/i.test(k)).map(([k,v])=>k+'='+String(v).slice(0,60)))`));
 console.log('ZONE '+await ev(`document.querySelectorAll('.js-preview-image').length`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
