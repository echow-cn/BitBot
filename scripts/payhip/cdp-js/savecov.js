const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 console.log('SUBS '+await ev(`[...document.querySelectorAll('form')].map(f=>f.action+' :: '+[...f.querySelectorAll('button,input[type=submit]')].map(b=>b.tagName+'['+(b.name||'')+']'+(b.type)+'='+(b.value||b.innerText||'').replace(/\\s+/g,' ').trim().slice(0,20)).join(',')).join(' ~ ')`));
 console.log('COVERNOW '+await ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image img')].map(i=>i.src.slice(-30)))`));
 ws.close();process.exit(0)})();
