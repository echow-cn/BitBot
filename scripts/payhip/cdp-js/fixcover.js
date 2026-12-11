const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const code=process.argv[2], path=process.argv[3], del=process.argv[4]||'';
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+code),{method:'PUT'})).json();
 await sleep(10000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const ids=()=>ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image img')].map(i=>i.src.replace('https://pe56d.s3.amazonaws.com/','').slice(0,22)).filter(s=>s.startsWith('o_')))`);
 console.log('BEFORE '+await ids());
 if(path!=='-'){
   await send('DOM.enable');
   const doc=await send('DOM.getDocument',{depth:-1});
   const all=await send('DOM.querySelectorAll',{nodeId:doc.result.root.nodeId,selector:'input[type=file]'});
   await send('DOM.setFileInputFiles',{files:[path],nodeId:all.result.nodeIds[1]});
   await sleep(14000);
   console.log('AFTER_UP '+await ids());
 }
 if(del){
   for(const d of del.split(';')){
     const done=await ev(`(()=>{const z=[...document.querySelectorAll('.js-preview-image')].find(e=>{const i=e.querySelector('img');return i&&i.src.includes('${d}')});if(!z)return 'nomatch';const c=z.querySelector('.js-image-cancel');c.style.display='block';c.click();return 'removed'})()`);
     await sleep(3000);
     console.log('DEL '+d+' '+done+' '+await ids());
   }
 }
 console.log('SAVE '+await ev(`(()=>{const b=[...document.querySelectorAll('button,input[type=submit]')].find(x=>/Save Changes/i.test((x.innerText||x.value||'')));if(!b)return 'NO';b.click();return 'clicked'})()`));
 await sleep(16000);
 await ev('location.reload()'); await sleep(12000);
 console.log('FINAL '+await ids());
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
