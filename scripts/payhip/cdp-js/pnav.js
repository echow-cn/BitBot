const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('PNT '+await ev(`JSON.stringify(payhipBuilder.pageNavigationTypes).slice(0,600)`));
 console.log('LNK '+await ev(`JSON.stringify([...document.querySelectorAll('a[href*="builder"]')].slice(0,10).map(a=>[a.innerText.trim().slice(0,18),a.getAttribute('href')]))`));
 console.log('BTN '+await ev(`JSON.stringify([...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0).map(b=>b.innerText.trim().slice(0,22)))`));
 ws.close();process.exit(0)})();
