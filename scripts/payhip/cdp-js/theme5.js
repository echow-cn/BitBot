const {get}=require('./cdp.js');
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=l.find(x=>x.type==='page'&&/builder/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});if(r.exceptionDetails)return 'EXC '+r.exceptionDetails.text; return r.result&&r.result.value};
 // find sidebar node with Color Scheme
 console.log(await ev(`(()=>{const els=[...document.querySelectorAll('*')].filter(e=>e.offsetParent&&e.children.length===0&&/Color Scheme/i.test(e.innerText||''));return JSON.stringify(els.map(e=>{const r=e.getBoundingClientRect();return [e.innerText.trim(),Math.round(r.x),Math.round(r.y)]}))})()`));
 // click it
 console.log(await ev(`(()=>{const els=[...document.querySelectorAll('*')].filter(e=>e.offsetParent&&e.children.length===0&&/Color Scheme/i.test(e.innerText||''));if(!els.length)return 'nf';els[0].click();return 'ok'})()`));
 await new Promise(r=>setTimeout(r,2500));
 console.log(await ev(`(()=>{const imgs=[...document.querySelectorAll('img')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return [e.src,Math.round(r.x),Math.round(r.y)]});return JSON.stringify(imgs.filter(i=>i[0].includes('palette')||i[0].includes('scheme')||i[0].includes('theme')).slice(0,20))})()`));
 console.log(await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,700)`));
 ws.close();})();
