const {get}=require('./cdp.js');
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC '+JSON.stringify(r.exceptionDetails).slice(0,200);return r.result&&r.result.value};
 res({ws,send,ev});});}
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=l.find(x=>x.type==='page');
 const w=await conn(t.webSocketDebuggerUrl);
 await w.send('Page.navigate',{url:'https://payhip.com/product/edit/AXECD'});
 await new Promise(r=>setTimeout(r,11000));
 console.log('URL', await w.ev('location.href'));
 console.log('INPUTS', await w.ev(`JSON.stringify([...document.querySelectorAll('input[type=file],input[name],textarea')].map(e=>e.tagName+'['+(e.type||'')+']'+(e.name||'')+' cls='+(e.className||'').slice(0,30)+' hid='+(e.offsetParent===null)).slice(0,40))`));
 console.log('FILEUI', await w.ev(`JSON.stringify([...document.querySelectorAll('*')].filter(e=>e.offsetParent!==null&&/digital|file|upload|download/i.test((e.innerText||''))&&(e.innerText||'').length<120).map(e=>e.tagName+':'+(e.innerText||'').trim().replace(/\\s+/g,' ').slice(0,90)).slice(0,25))`));
 console.log('BODY', await w.ev('document.body.innerText.slice(0,900)'));
 w.ws.close();})();
