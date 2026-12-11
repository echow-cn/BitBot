const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('BODY '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,120)`));
 console.log('H '+await ev(`(()=>{const p=document.querySelector('[data-horizontal-tab-id="horizontal-tab-navigation-menu"]');return p?p.outerHTML.length+'||'+p.outerHTML.slice(0,700):'NO'})()`));
 console.log('BT '+await ev(`JSON.stringify([...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0).map(b=>[b.className.slice(0,40),b.innerText.trim().slice(0,25),Math.round(b.getBoundingClientRect().left),Math.round(b.getBoundingClientRect().top)]))`));
 ws.close();process.exit(0)})();
