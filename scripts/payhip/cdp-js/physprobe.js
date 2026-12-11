const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 await ev(`location.href='https://payhip.com/products'`);await sleep(7000);
 await ev(`(()=>{const a=[...document.querySelectorAll('a,button,div')].find(x=>/^Add new product$/i.test(x.innerText.trim()));if(a)a.click();return !!a})()`);await sleep(4000);
 await ev(`(()=>{const els=[...document.querySelectorAll('a,button,div,span')].filter(x=>/PHYSICAL PRODUCT/i.test(x.innerText));const e=els[els.length-1];if(e)e.click();return els.length})()`);
 await sleep(8000);
 console.log('PURL '+await ev('location.href'));
 console.log('PFIELDS '+await ev(`[...document.querySelectorAll('input,select,textarea')].map(f=>(f.tagName+'|'+f.type+'|'+f.name+'|'+(f.id||'')+'|'+(f.placeholder||''))).slice(0,80).join(' ~ ')`));
 console.log('PTEXTS '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,3500)`));
 ws.close();process.exit(0)})();
