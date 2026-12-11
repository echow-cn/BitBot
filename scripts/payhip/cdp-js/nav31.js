const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('ST '+await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,120)'));
 console.log('TABS '+await ev(`JSON.stringify([...document.querySelectorAll('.js-horizontal-tab-link')].map(e=>({id:e.getAttribute('data-horizontal-tab-id'),t:e.innerText.trim(),w:Math.round(e.getBoundingClientRect().width)})))`));
 console.log('ALLBTN '+await ev(`JSON.stringify([...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0).map(b=>b.innerText.trim().slice(0,22)+'@'+Math.round(b.getBoundingClientRect().left)+','+Math.round(b.getBoundingClientRect().top)))`));
 ws.close();process.exit(0)})();
