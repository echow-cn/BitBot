const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('FB '+await ev(`(()=>{const f=document.querySelector('.navigation-menu-panel form');if(!f)return 'NOFORM';return JSON.stringify([...f.querySelectorAll('button,input[type=submit],a')].map(e=>e.tagName+':'+(e.innerText||e.value||e.className).trim().slice(0,26)))})()`));
 console.log('TAIL '+await ev(`(()=>{const f=document.querySelector('.navigation-menu-panel form');return f?f.innerText.replace(/\\s+/g,' ').slice(-200):''})()`));
 ws.close();process.exit(0)})();
