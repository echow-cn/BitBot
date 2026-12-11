const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('F '+await ev(`(()=>{const f=document.querySelector('.navigation-menu-panel form')||[...document.querySelectorAll('form')].find(f=>f.querySelector('.js-navigation-menu-item-name-input'));if(!f)return 'NO';const r=f.getBoundingClientRect();const btns=[...f.querySelectorAll('button,a,input')].map(e=>e.tagName+':'+(e.innerText||e.value||'').trim().slice(0,20)+'|'+e.className.slice(0,26));return JSON.stringify({rect:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],btns,html:f.outerHTML.replace(/\\s+/g,' ').slice(-900)})})()`));
 ws.close();process.exit(0)})();
