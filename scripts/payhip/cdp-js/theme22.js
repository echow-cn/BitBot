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
 console.log(await w.ev(`(()=>{const rows=[...document.querySelectorAll('li.js-color-picker-row')];const r=rows[11];const t=r.querySelector('.color-picker-trigger');t.click();return 'clicked '+t.getAttribute('data-color')})()`));
 await new Promise(r=>setTimeout(r,1500));
 console.log('POP',await w.ev(`(()=>{const p=[...document.querySelectorAll('[class*=picker],[class*=spectrum],[class*=minicolors]')].filter(e=>e.offsetParent&&e.querySelector('input'));if(!p.length)return 'none';return p[p.length-1].outerHTML.replace(/\\s+/g,' ').slice(0,900)})()`));
 console.log('INP',await w.ev(`JSON.stringify([...document.querySelectorAll('input')].filter(e=>e.offsetParent).map(e=>e.type+'|'+e.className.slice(0,25)+'|'+e.value).slice(0,15))`));
 w.ws.close();})();
