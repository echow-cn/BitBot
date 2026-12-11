const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 for(const c of ['JzTcD','AXECD']){
  await ev(`location.href='https://payhip.com/product/edit/${c}'`);await sleep(9000);
  let info=await ev(`(()=>{const r=[...document.querySelectorAll('input[name=product_status]')];return (document.title+'|st='+r.length+'|'+r.map(x=>x.value+(x.checked?'*':'')).join(','))})()`);
  let st=await ev(`(()=>{const r=[...document.querySelectorAll('input[name=product_status]')];const inv=r.find(x=>x.value==='invisible');if(!inv)return 'NOINV';inv.click();inv.checked=true;return 'set'})()`);
  let cur=await ev(`(()=>{const r=[...document.querySelectorAll('input[name=product_status]')];const c=r.find(x=>x.checked);return c?c.value:'none'})()`);
  let sub=await ev(`(()=>{const b=document.querySelector("input[type=submit][name=edit]");if(!b)return 'NOSUB';b.click();return 'ok'})()`);
  await sleep(8000);
  console.log('H2 '+c+' |'+info+'|'+st+'|cur='+cur+'|'+sub+'|'+(await ev('location.href')));
 }
 ws.close();process.exit(0)})();
