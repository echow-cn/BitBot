const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/products'),{method:'PUT'})).json();
 await sleep(12000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 for(const [c,v] of [['JzTcD','visible'],['uT2rY','invisible']]){
  await ev(`location.href='https://payhip.com/product/edit/${c}'`);await sleep(14000);
  console.log('INFO '+c+' '+await ev(`(()=>{const r=[...document.querySelectorAll('input[name=product_status]')];const bs=[...document.querySelectorAll('input[type=submit],button[type=submit]')].filter(x=>x.offsetParent!==null).map(x=>x.tagName+'/'+(x.name||'')+'/'+(x.value||x.innerText||'').slice(0,18));return 'st='+r.map(x=>x.value+(x.checked?'*':'')).join(',')+' | sub='+bs.join(' ; ')})()`));
  const st=await ev(`(()=>{const r=[...document.querySelectorAll('input[name=product_status]')];const t=r.find(x=>x.value==='${v}');if(!t)return 'NOOPT';t.click();t.checked=true;return ((r.find(x=>x.checked)||{}).value||'?')+'->'+t.value})()`);
  await sleep(800);
  const sub=await ev(`(()=>{const b=[...document.querySelectorAll('input[type=submit],button[type=submit]')].filter(x=>x.offsetParent!==null&&/save|publish/i.test((x.value||x.innerText||'')))[0];if(!b)return 'NOSUB';b.click();return 'ok:'+(b.value||b.innerText||'').slice(0,16)})()`);
  await sleep(9000);
  console.log('SET '+c+' '+st+' '+sub+' url='+(await ev('location.href')).slice(0,60));
 }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
