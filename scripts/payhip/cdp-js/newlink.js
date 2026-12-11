const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/products'),{method:'PUT'})).json();
 await sleep(11000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('LINKS '+await ev(`JSON.stringify([...document.querySelectorAll('a,button')].map(a=>({t:(a.innerText||'').trim().slice(0,30),h:a.getAttribute('href')||''})).filter(x=>/new|add|create|product/i.test(x.t+x.h)).slice(0,12))`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
