const {get}=require('./cdp.js');
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';return r.result&&r.result.value};
 res({ws,send,ev});});}
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const tabs=l.filter(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const w=await conn(tabs[tabs.length-1].webSocketDebuggerUrl);
 console.log(await w.ev(`(()=>{const b=[...document.querySelectorAll('a,button,span')].filter(e=>e.offsetParent&&/Start Editing/i.test(e.innerText||''));if(!b.length)return 'nf';b[0].click();return 'ok'})()`));
 await new Promise(r=>setTimeout(r,3500));
 console.log('TXT',await w.ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,1200)`));
 console.log('FIELDS',await w.ev(`JSON.stringify([...document.querySelectorAll('input')].filter(e=>e.offsetParent).map(e=>({t:e.type,n:e.name||e.id,v:(e.value||'').slice(0,16),cl:(e.className||'').slice(0,30)})).slice(0,50))`));
 w.ws.close();})();
