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
 console.log('TAGS', await w.ev(`JSON.stringify([...document.querySelectorAll('a,button,span,div')].filter(e=>e.offsetParent!==null&&(e.innerText||'').trim()==='Delete').map(e=>e.tagName+'.'+(e.className||'').slice(0,40)))`));
 console.log('CLICK', await w.ev(`(()=>{const ls=[...document.querySelectorAll('a,button,span,div')].filter(e=>e.offsetParent!==null&&(e.innerText||'').trim()==='Delete');if(!ls.length)return 'none';ls[0].click();return 'clicked '+ls.length})()`));
 await sleep(2500);
 console.log('MODAL', await w.ev(`(()=>{const m=[...document.querySelectorAll('div[class*=modal],div[role=dialog]')].filter(e=>e.offsetParent!==null);return JSON.stringify({n:m.length,txt:m.map(e=>e.innerText.replace(/\\s+/g,' ').slice(0,150)).slice(0,3),btns:[...document.querySelectorAll('button,a')].filter(e=>e.offsetParent!==null).map(e=>(e.innerText||'').trim()).filter(x=>x&&x.length<25).slice(0,15)})})()`));
 w.ws.close();})();
