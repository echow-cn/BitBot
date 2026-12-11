const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('CAND '+await ev(`JSON.stringify([...document.querySelectorAll('*')].filter(e=>e.children.length===0&&/Edit all collection/i.test(e.innerText||'')).map(e=>{const r=e.getBoundingClientRect();return [e.tagName,e.className.slice(0,30),Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}))`));
 console.log('LNK '+await ev(`JSON.stringify([...document.querySelectorAll('a')].filter(a=>/collection/i.test(a.href)).slice(0,6).map(a=>[a.innerText.trim().slice(0,20),a.getAttribute('href')]))`));
 ws.close();process.exit(0)})();
