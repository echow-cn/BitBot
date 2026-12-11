const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const list=await (await fetch('http://127.0.0.1:9222/json/list')).json();
 console.log('TABS', list.map(t=>t.type+' '+t.url.slice(0,50)).join(' | '));
 const dead=list.find(t=>t.type==='page'&&/product\/edit/.test(t.url));
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent(process.argv[2]),{method:'PUT'})).json();
 console.log('NEW', nt.id, nt.url);
 await sleep(8000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});
  if(r.error)return 'ERR '+JSON.stringify(r.error).slice(0,120);
  return r.result&&r.result.result&&r.result.result.value};
 console.log('URL', await ev('location.href'));
 console.log('NAME', await ev(`(document.querySelector('[name=p_name]')||{}).value`));
 console.log('DESC', await ev(`((document.querySelector('[name=p_desc]')||{}).value||'').slice(0,800)`));
 console.log('STATUS', await ev(`JSON.stringify([...document.querySelectorAll('input[name=product_status]')].map(x=>x.value+':'+x.checked))`));
 console.log('ROWS', await ev(`(()=>{const r=[...document.querySelectorAll('div,li')].filter(e=>/\\.zip/i.test(e.innerText||'')&&(e.innerText||'').length<200);return r[0]?r[0].innerText.replace(/\\s+/g,' ').slice(0,140):'none'})()`));
 if(dead){await fetch('http://127.0.0.1:9222/json/close/'+dead.id);console.log('CLOSED',dead.url.slice(0,40));}
 ws.close();})();
