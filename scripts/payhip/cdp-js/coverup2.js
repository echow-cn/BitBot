const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const code=process.argv[2], path=process.argv[3];
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+code),{method:'PUT'})).json();
 await sleep(8500);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 await send('DOM.enable');
 const doc=await send('DOM.getDocument',{depth:-1});
 const all=await send('DOM.querySelectorAll',{nodeId:doc.result.root.nodeId,selector:'input[type=file]'});
 await send('DOM.setFileInputFiles',{files:[path],nodeId:all.result.nodeIds[1]});
 for(let i=0;i<6;i++){
   await sleep(4000);
   const st=await ev(`(()=>{const m=[...document.querySelectorAll('.modal,.modal-dialog,[role=dialog],.fancybox-wrap,.moxie')].filter(e=>e.offsetParent!==null);const t=m.map(e=>(e.innerText||'').replace(/\\s+/g,' ').slice(0,120));return JSON.stringify({modals:t,imgs:[...document.images].filter(i=>/o_1/.test(i.src)).length})})()`);
   console.log('ST'+i+' '+st);
 }
 console.log('BTNS '+await ev(`JSON.stringify([...document.querySelectorAll('button,a,input[type=button],input[type=submit]')].filter(e=>e.offsetParent!==null&&/save|done|crop|confirm|use image|upload/i.test((e.innerText||e.value||''))).map(e=>((e.innerText||e.value||'').trim().slice(0,24))))`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
