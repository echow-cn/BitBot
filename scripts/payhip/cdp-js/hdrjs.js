const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('CL '+await ev(`(()=>{const s=[...document.querySelectorAll('.section.js-section')].find(e=>/^\\s*Header/.test(e.innerText));if(!s)return 'NO';const w=s.querySelector('.inner-wrapper')||s;w.click();s.dispatchEvent(new MouseEvent('dblclick',{bubbles:true}));return 'ok'})()`));
 await sleep(5000);
 console.log('ST '+await ev(`JSON.stringify({sb:[...document.querySelectorAll('.js-sidebar-menu')].map(e=>e.dataset.type),hs:document.body.innerText.indexOf('Header Section'),tabs:[...document.querySelectorAll('.js-horizontal-tab-link')].map(x=>x.innerText.trim())})`));
 ws.close();process.exit(0)})();
