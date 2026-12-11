const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 console.log('VAL '+await ev(`[...document.querySelectorAll('.url-picker-input')].map(i=>i.value).join('|')`));
 console.log('M '+await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/js-submit-button/.test(x.className)&&x.getBoundingClientRect().width>0);let e=b;for(let i=0;i<5&&e;i++){e=e.parentElement;if(e&&e.innerText.includes('Name'))break;}return e?e.outerHTML.replace(/\\s+/g,' ').slice(0,2500):'NO'})()`));
 ws.close();process.exit(0)})();
