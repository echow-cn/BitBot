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
 console.log(await w.ev(`(()=>{const rows=[...document.querySelectorAll('li.js-color-picker-row')].slice(0,24);return JSON.stringify(rows.map((r,i)=>{const t=r.querySelector('.color-picker-trigger');const lbl=(r.closest('div').previousElementSibling&&0);const grp=r.closest('.js-color-picker-group');const prev=grp&&grp.previousElementSibling?grp.previousElementSibling.textContent.trim().slice(0,28):'';return [i,prev,(r.innerText||'').replace(/\\s+/g,' ').slice(0,18),(t&&t.getAttribute('style'))||'',(t&&t.getAttribute('data-color'))||'']}))})()`));
 w.ws.close();})();
