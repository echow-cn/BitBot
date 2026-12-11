const {get}=require('./cdp.js');
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC '+JSON.stringify(r.exceptionDetails).slice(0,150);return r.result&&r.result.value};
 res({ws,send,ev});});}
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const tabs=l.filter(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const w=await conn(tabs[tabs.length-1].webSocketDebuggerUrl);
 console.log('IFRAMES',await w.ev(`JSON.stringify([...document.querySelectorAll('iframe')].map(f=>f.src.slice(0,60)+'|'+f.id+'|'+f.className))`));
 console.log('FIND',await w.ev(`(()=>{const els=[...document.querySelectorAll('label,div,span,h4,h5,p')].filter(e=>/primary button/i.test(e.textContent||'')&&(e.textContent||'').length<120);return JSON.stringify(els.map(e=>e.tagName+':'+(e.textContent||'').trim().replace(/\\s+/g,' ').slice(0,40)+':'+(e.className||'').slice(0,30)))})()`));
 w.ws.close();})();
