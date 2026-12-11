const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const code=process.argv[2], path=process.argv[3];
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+code),{method:'PUT'})).json();
 await sleep(9000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});
  if(r.error)return 'ERR '+JSON.stringify(r.error).slice(0,120);
  return r.result&&r.result.result&&r.result.result.value};
 const click=async expr=>{const box=await ev(`(()=>{const el=${expr};if(!el)return 'none';el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2})})()`);
  if(!box||box==='none')return box;const b=JSON.parse(box);
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:b.x,y:b.y});
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:b.x,y:b.y,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:b.x,y:b.y,button:'left',clickCount:1});
  return 'ok'};
 const rows=()=>ev(`(()=>{const r=[...document.querySelectorAll('div,li')].filter(e=>/\\.zip/i.test(e.innerText||'')&&(e.innerText||'').length<220);return r[0]?r[0].innerText.replace(/\\s+/g,' ').slice(0,180):'none'})()`);
 console.log('ROWS0', await rows());
 for(let i=0;i<3;i++){
   const n=await ev(`[...document.querySelectorAll('a.js-uploaddelete')].filter(e=>e.offsetParent!==null).length`);
   if(!n)break;
   await click(`[...document.querySelectorAll('a.js-uploaddelete')].filter(e=>e.offsetParent!==null)[0]`);
   await sleep(1600);
   await click(`[...document.querySelectorAll('button,a,input')].filter(e=>e.offsetParent!==null&&/Yes, delete it/i.test((e.value||e.innerText||'')))[0]`);
   await sleep(2200);
   console.log('del',i,await rows());
 }
 await send('DOM.enable');
 const doc=await send('DOM.getDocument',{depth:-1});
 const q=await send('DOM.querySelector',{nodeId:doc.result.root.nodeId,selector:'input[type=file]'});
 await send('DOM.setFileInputFiles',{files:[path],nodeId:q.result.nodeId});
 let ok=0,last='';
 for(let i=0;i<50;i++){
   await sleep(3000);
   last=await rows();
   const busy=/upload/i.test(last);
   if(/mb|kb/.test(last)&&!busy) {ok++; if(ok>=2)break;} else ok=0;
   if(i%3===0)console.log('poll',i,last);
 }
 console.log('FINAL_ROW', last);
 console.log('SAVE', await click(`document.querySelector('input[type=submit][name=edit]')`));
 await sleep(12000);
 console.log('URL2', await ev('location.href'));
 console.log('ROWS2', await rows());
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id); ws.close();})();
