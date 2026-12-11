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
 console.log(await w.ev(`(()=>{const r=[...document.querySelectorAll('li.js-color-picker-row')][11];return r.outerHTML.replace(/\\s+/g,' ').slice(0,1000)})()`));
 console.log('POPUP',await w.ev(`(()=>{const el=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>100&&r.width<420&&r.height>100&&r.height<420&&getComputedStyle(e).position==='absolute'&&e.offsetParent&&/input|canvas/.test(e.innerHTML)});return JSON.stringify(el.slice(-3).map(e=>e.className+':'+e.outerHTML.replace(/\\s+/g,' ').slice(0,400)))})()`));
 w.ws.close();})();
