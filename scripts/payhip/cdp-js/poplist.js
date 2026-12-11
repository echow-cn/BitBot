const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('POP '+await ev(`JSON.stringify([...document.querySelectorAll('.url-picker-popover-list-item,.url-picker-popover a,.url-picker-popover div')].filter(e=>e.getBoundingClientRect().width>0&&e.innerText&&e.innerText.length<30&&e.children.length<3).slice(0,12).map(e=>{const r=e.getBoundingClientRect();return [e.innerText.trim(),Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}))`));
 ws.close();process.exit(0)})();
