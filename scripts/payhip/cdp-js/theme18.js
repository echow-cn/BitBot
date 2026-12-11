const {get}=require('./cdp.js');
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC '+JSON.stringify(r.exceptionDetails).slice(0,200);return r.result&&r.result.value};
 res({ws,send,ev});});}
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const tabs=l.filter(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const w=await conn(tabs[tabs.length-1].webSocketDebuggerUrl);
 console.log(await w.ev(`(()=>{const h=[...document.querySelectorAll('h4')].filter(e=>/Primary Button \\(Normal/i.test(e.textContent||''));if(!h.length)return 'nf';const box=h[0].parentElement;return box.outerHTML.replace(/\\s+/g,' ').slice(0,1200)})()`));
 console.log('SCH',await w.ev(`(()=>{const s=[...document.querySelectorAll('*')].filter(e=>/Choose color scheme you/i.test(e.textContent||'')&&(e.textContent||'').length<200);return s.length?s[s.length-1].parentElement.outerHTML.replace(/\\s+/g,' ').slice(0,700):'nf'})()`));
 w.ws.close();})();
