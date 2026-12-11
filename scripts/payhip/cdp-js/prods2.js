const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 await ev(`location.href='https://payhip.com/products'`);await sleep(9000);
 console.log('LINKS '+await ev(`[...document.querySelectorAll('a')].map(a=>a.innerText.trim().slice(0,20)+'='+a.getAttribute('href')).filter(x=>/product|new|add|create/i.test(x)).slice(0,25).join(' | ')`));
 console.log('BTN '+await ev(`[...document.querySelectorAll('button,a.btn,a[class*=btn]')].map(b=>b.innerText.replace(/\\s+/g,' ').trim().slice(0,25)).filter(Boolean).slice(0,30).join(' | ')`));
 console.log('ROWS '+await ev(`document.body.innerText.replace(/[ \\t]+/g,' ').slice(0,1600)`));
 ws.close();process.exit(0)})();
