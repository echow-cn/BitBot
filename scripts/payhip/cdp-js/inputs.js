const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/AXECD'),{method:'PUT'})).json();
 await sleep(8500);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('FILES '+await ev(`JSON.stringify([...document.querySelectorAll('input[type=file]')].map(i=>({n:i.name,acc:i.accept,id:i.id,cls:i.className,parent:(i.parentElement.className||'').slice(0,40)})))`));
 console.log('BTNS '+await ev(`JSON.stringify([...document.querySelectorAll('button,a').filter(e=>/image|photo|cover|upload/i.test(e.innerText||'')).slice(0,10).map(e=>(e.innerText||'').trim().slice(0,30)))`));
 console.log('SECT '+await ev(`(document.body.innerText.match(/Product image[s]?[\\s\\S]{0,120}/i)||['none'])[0].replace(/\\n/g,' ')`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
