const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 await ev(`location.href='https://payhip.com/product/add/physical'`);await sleep(10000);
 console.log('URL '+await ev('location.href'));
 console.log('F '+await ev(`[...document.querySelectorAll('input,select,textarea')].map(f=>f.tagName+'|'+f.type+'|'+f.name+'|'+(f.id||'')+'|'+(f.placeholder||'')+'|'+(f.value||'').slice(0,18)).slice(0,90).join(' ~ ')`));
 console.log('T '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,3000)`));
 ws.close();process.exit(0)})();
