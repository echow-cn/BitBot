const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR:'+(r&&r.exceptionDetails&&r.exceptionDetails.text)};
 for(const c of ['JzTcD','AXECD','oMmHk','ay7KG','joFw8','UxyYv']){
  await ev(`location.href='https://payhip.com/product/edit/${c}'`);await sleep(7000);
  const st=await ev(`(()=>{const r=[...document.querySelectorAll('input[name=product_status]')];if(!r.length)return 'NO';const cur=r.find(x=>x.checked);const inv=r.find(x=>x.value==='invisible');if(!inv)return 'NOINV';inv.checked=true;inv.click();return (cur?cur.value:'?')+'->invisible'})()`);
  await sleep(600);
  const sub=await ev(`(()=>{const b=document.querySelector("input[type=submit][name=edit]");if(!b)return 'NOSUB';b.click();return 'ok'})()`);
  await sleep(7000);
  console.log('HIDE '+c+' '+st+' '+sub+' '+(await ev('location.href')));
 }
 ws.close();process.exit(0)})();
