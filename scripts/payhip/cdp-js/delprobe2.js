const {get}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC '+JSON.stringify(r.exceptionDetails).slice(0,300);return r.result&&r.result.value};
 res({ws,send,ev});});}
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=l.find(x=>x.type==='page');const w=await conn(t.webSocketDebuggerUrl);
 await w.send('Page.navigate',{url:'https://payhip.com/product/edit/AXECD'});await sleep(9000);
 console.log('N', await w.ev(`document.querySelectorAll('a.js-uploaddelete').length`));
 console.log('CLICK', await w.ev(`(()=>{const a=[...document.querySelectorAll('a.js-uploaddelete')].filter(e=>e.offsetParent!==null);if(!a.length)return 'none';a[0].click();return 'clicked'})()`));
 await sleep(2000);
 console.log('ROWS1', await w.ev(`(()=>{const r=[...document.querySelectorAll('div,li')].filter(e=>/\\.zip|\\.pdf/i.test(e.innerText||'')&&(e.innerText||'').length<250);return r[0]?r[0].innerText.replace(/\\s+/g,' ').slice(0,200):'none'})()`));
 console.log('CLICK2', await w.ev(`(()=>{const a=[...document.querySelectorAll('a.js-uploaddelete')].filter(e=>e.offsetParent!==null);if(!a.length)return 'none';a[0].click();return 'clicked'})()`));
 await sleep(2000);
 console.log('ROWS2', await w.ev(`(()=>{const r=[...document.querySelectorAll('div,li')].filter(e=>/\\.zip|\\.pdf/i.test(e.innerText||'')&&(e.innerText||'').length<250);return r[0]?r[0].innerText.replace(/\\s+/g,' ').slice(0,200):'none'})()`));
 w.ws.close();})();
