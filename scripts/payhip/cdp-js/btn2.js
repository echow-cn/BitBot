const {get}=require('./cdp.js');const fs=require('fs');
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC '+JSON.stringify(r.exceptionDetails).slice(0,180);return r.result&&r.result.value};
 res({ws,send,ev});});}
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const tabs=l.filter(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const w=await conn(tabs[tabs.length-1].webSocketDebuggerUrl);
 await w.send('Page.navigate',{url:'https://payhip.com/builder/public'});
 await new Promise(r=>setTimeout(r,9000));
 console.log('CLICK',await w.ev(`(()=>{const n=[...document.querySelectorAll('*')].filter(e=>e.offsetParent&&e.children.length===0&&e.innerText.trim()==='Collection'&&e.getBoundingClientRect().x<220);if(!n.length)return 'nf';n[0].click();return 'ok'})()`));
 await new Promise(r=>setTimeout(r,2500));
 console.log('SEL',await w.ev(`JSON.stringify([...document.querySelectorAll('select')].filter(e=>e.offsetParent).map(e=>[...e.options].map(o=>o.value).join('/')+'='+e.value))`));
 console.log('TXT',await w.ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,260)`));
 w.ws.close();})();
