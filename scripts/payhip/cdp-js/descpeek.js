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
 const codes=['AXECD','joFw8','ay7KG','oMmHk','UxyYv'];
 for(const c of codes){
  await w.send('Page.navigate',{url:'https://payhip.com/product/edit/'+c});await sleep(8000);
  const d=await w.ev(`(()=>{const p=document.querySelector('[name=p_desc]');const r=[...document.querySelectorAll('input[name=product_status]')].map(x=>({v:x.value,c:x.checked}));const f=[...document.querySelectorAll('div,li')].filter(e=>/\\.zip|\\.pdf/i.test(e.innerText||'')&&(e.innerText||'').length<200)[0];return JSON.stringify({name:document.querySelector('[name=p_name]').value,price:document.querySelector('[name=p_price]').value,status:r,file:f?f.innerText.replace(/\\s+/g,' ').slice(0,80):'none',desc:(p?p.value:'').slice(0,700)})})()`);
  console.log('==='+c, d);
 }
 w.ws.close();})();
