const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 const t=list.find(z=>z.type==='page'&&/product\/edit/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 const out={};
 for(const c of ['JzTcD','joFw8','ay7KG','oMmHk','AXECD','UxyYv']){
  await ev(`location.href='https://payhip.com/product/edit/${c}'`);await sleep(7000);
  const d=await ev(`(()=>{const e=document.querySelector('.ql-editor');const n=document.querySelector('input[name=p_name]');const pr=document.querySelector('input[name=p_price]');return JSON.stringify({name:n?n.value:'',price:pr?pr.value:'',desc:e?e.innerHTML:''})})()`);
  out[c]=JSON.parse(d);
  console.log('=== '+c+' '+out[c].name+' @'+out[c].price);
  console.log(out[c].desc.replace(/<\/(p|li|h\d)>/g,'\n').replace(/<[^>]+>/g,'').trim().slice(0,700));
 }
 fs.writeFileSync('descs.json',JSON.stringify(out,null,1));
 ws.close();process.exit(0)})();
