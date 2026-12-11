const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/products'),{method:'PUT'})).json();
 await sleep(12000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 console.log('OPTS='+await ev(`(()=>{const r=[...document.querySelectorAll('input[name=product_status]')];return r.map(x=>x.value+(x.checked?'*':'')).join(',')||'none'})()`));
 const plan=[['JzTcD','visible'],['AXECD','visible'],['oMmHk','visible'],['ay7KG','visible'],['joFw8','visible'],['UxyYv','visible'],['uT2rY','invisible']];
 for(const [c,v] of plan){
  await ev(`location.href='https://payhip.com/product/edit/${c}'`);await sleep(8000);
  const st=await ev(`(()=>{const r=[...document.querySelectorAll('input[name=product_status]')];if(!r.length)return 'NO';const cur=(r.find(x=>x.checked)||{}).value;const t=r.find(x=>x.value==='${v}')||r.find(x=>x.value==='public');if(!t)return 'NOOPT:'+cur;t.click();t.checked=true;return cur+'->'+t.value})()`);
  await sleep(700);
  const sub=await ev(`(()=>{const b=document.querySelector("input[type=submit][name=edit]");if(!b)return 'NOSUB';b.click();return 'ok'})()`);
  await sleep(7000);
  console.log('SET '+c+' '+st+' '+sub);
 }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
