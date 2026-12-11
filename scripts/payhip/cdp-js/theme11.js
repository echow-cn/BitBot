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
 console.log(await w.ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>e.offsetParent&&/Change store style/i.test(e.innerText||''));if(!b[0])return 'nf';b[0].click();return 'clicked'})()`));
 await new Promise(r=>setTimeout(r,3000));
 console.log('TXT',await w.ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,700)`));
 console.log('SWATCH',await w.ev(`JSON.stringify([...document.querySelectorAll('input')].filter(e=>e.offsetParent).map(e=>e.type+':'+(e.name||e.id)+':'+e.value).slice(0,30))`));
 w.ws.close();})();
