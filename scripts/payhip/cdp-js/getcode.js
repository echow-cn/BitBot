const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 console.log('LINKS '+await ev(`[...document.querySelectorAll('a,input')].map(a=>(a.href||a.value||'')).filter(s=>/payhip\\.com\\/b\\//.test(s)).slice(0,5).join(' | ')`));
 await ev(`location.href='https://payhip.com/products'`);await sleep(8000);
 console.log('LIST '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,900)`));
 console.log('IDS '+await ev(`[...document.querySelectorAll('a')].map(a=>a.href).filter(h=>/product\\/edit\\//.test(h)).join(' ')`));
 ws.close();process.exit(0)})();
