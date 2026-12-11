const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('ALLBTN '+await ev(`JSON.stringify([...document.querySelectorAll('button,a')].filter(e=>e.offsetParent!==null&&e.getBoundingClientRect().width>0).map(e=>(e.innerText||'').trim().slice(0,18)+'@'+Math.round(e.getBoundingClientRect().left)+','+Math.round(e.getBoundingClientRect().top)+'|'+e.className.slice(0,22)).slice(0,30))`));
 console.log('ROWS '+await ev(`(()=>{const p=document.querySelector('.navigation-menu-panel');return p.innerHTML.replace(/\\s+/g,' ').slice(0,1200)})()`));
 ws.close();process.exit(0)})();
