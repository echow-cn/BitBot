const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 await ev(`document.querySelector('.js-horizontal-tab-link[data-horizontal-tab-id="horizontal-tab-navigation-menu"]').click()`); await sleep(3000);
 console.log('PANE '+await ev(`(()=>{const p=document.querySelector('[data-horizontal-tab-id="horizontal-tab-navigation-menu"]');return p?(p.innerText||'').replace(/\\s+/g,' ').slice(0,160):'NOPANE'})()`));
 console.log('BTNS '+await ev(`JSON.stringify([...document.querySelectorAll('button,a')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>15&&r.left<340&&r.top<700}).map(e=>e.tagName+':'+(e.innerText||'').trim().slice(0,20)+'@'+Math.round(e.getBoundingClientRect().left)+','+Math.round(e.getBoundingClientRect().top)+'.'+e.className.slice(0,26)).slice(0,20))`));
 ws.close();process.exit(0)})();
