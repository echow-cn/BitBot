const {get}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 ws.onerror=e=>console.log('WSERR');
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC '+JSON.stringify(r.exceptionDetails).slice(0,200);return r.result&&r.result.value};
 res({ws,send,ev});});}
(async()=>{
 const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 console.log('TABS', l.length);
 const t=l.find(x=>x.type==='page');
 console.log('TAB', t.url.slice(0,60));
 const w=await conn(t.webSocketDebuggerUrl);
 console.log('CONNECTED');
 await w.send('Page.enable');
 const n=await w.send('Page.navigate',{url:'https://payhip.com/product/edit/UxyYv'});
 console.log('NAV', JSON.stringify(n).slice(0,120));
 await sleep(9000);
 console.log('URL', await w.ev('location.href'));
 console.log('NAME', await w.ev(`(document.querySelector('[name=p_name]')||{}).value`));
 console.log('DESC', await w.ev(`((document.querySelector('[name=p_desc]')||{}).value||'').slice(0,600)`));
 console.log('STATUS', await w.ev(`JSON.stringify([...document.querySelectorAll('input[name=product_status]')].map(x=>x.value+':'+x.checked))`));
 w.ws.close();})();
