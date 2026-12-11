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
 const click=async expr=>{const b=JSON.parse(await ev(`(()=>{const el=${expr};if(!el)return 'null';el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
  if(!b)return 'none';
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(b.x),y:Math.round(b.y)});
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(b.x),y:Math.round(b.y),button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(b.x),y:Math.round(b.y),button:'left',clickCount:1});
  return 'ok'};
 const srcs=()=>ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image img')].map(i=>i.src.replace('https://pe56d.s3.amazonaws.com/','').slice(0,22)))`);
 // clear existing images
 for(let i=0;i<4;i++){
   const n=await ev(`document.querySelectorAll('.js-image-cancel').length`);
   if(!n)break;
   await ev(`(()=>{const el=document.querySelector('.js-image-cancel');el.style.display='block';el.click();return 1})()`);
   await sleep(2500);
   console.log('RM'+i+' '+await srcs());
 }
 console.log('EMPTY '+await srcs());
 await send('DOM.enable');
 const doc=await send('DOM.getDocument',{depth:-1});
 const all=await send('DOM.querySelectorAll',{nodeId:doc.result.root.nodeId,selector:'input[type=file]'});
 await send('DOM.setFileInputFiles',{files:[path],nodeId:all.result.nodeIds[1]});
 let s='';
 for(let i=0;i<20;i++){await sleep(3000);s=await srcs();if(s&&s!=='[]'&&!s.includes('base64')&&!s.includes('blob')){const c=JSON.parse(s).length;if(c>=1&&i>=1)break;}}
 console.log('NEW '+s);
 console.log('SAVEBTN '+await click(`[...document.querySelectorAll('button,input[type=submit]')].find(x=>/Save Changes/i.test((x.innerText||x.value||'')))`));
 await sleep(16000);
 await ev('location.reload()'); await sleep(9000);
 console.log('FINAL '+await srcs());
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
