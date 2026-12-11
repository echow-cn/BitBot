const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 await ev(`location.href='https://payhip.com/products'`);await sleep(7000);
 await ev(`(()=>{const a=[...document.querySelectorAll('a')].find(x=>/Add new product/i.test(x.innerText));a&&a.dispatchEvent(new MouseEvent('click',{bubbles:true}));return 1})()`);await sleep(5000);
 console.log('MODAL '+await ev(`(()=>{const m=[...document.querySelectorAll('div')].filter(d=>/PHYSICAL PRODUCT/i.test(d.innerText)&&d.innerText.length<3000).pop();return m?m.outerHTML.slice(0,1800):'NOMODAL'})()`));
 ws.close();process.exit(0)})();
