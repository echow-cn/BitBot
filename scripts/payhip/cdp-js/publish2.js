const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 for(const code of process.argv[2].split(',')){
  const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+code),{method:'PUT'})).json();
  await sleep(10000);
  const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
  ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
  await new Promise(r=>ws.onopen=r);
  const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
  const cur=await ev(`(()=>{const c=[...document.querySelectorAll('input[name=product_status]')].find(x=>x.checked);return c?c.value:'none'})()`);
  const box=JSON.parse(await ev(`(()=>{const el=[...document.querySelectorAll('input[name=product_status]')].find(x=>x.value==='visible');if(!el)return 'null';el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
  if(box){
   await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
   await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
  }
  await sleep(1500);
  const after=await ev(`(()=>{const c=[...document.querySelectorAll('input[name=product_status]')].find(x=>x.checked);return c?c.value:'none'})()`);
  const saved=await ev(`(()=>{const b=[...document.querySelectorAll('button,input[type=submit]')].find(x=>/Save Changes/i.test((x.innerText||x.value||'')));if(!b)return 'NO';b.click();return 'ok'})()`);
  await sleep(12000);
  await ev('location.reload()'); await sleep(11000);
  const fin=await ev(`(()=>{const c=[...document.querySelectorAll('input[name=product_status]')].find(x=>x.checked);return c?c.value:'none'})()`);
  console.log('PUB '+code+' '+cur+'->'+after+' save:'+saved+' final:'+fin);
  await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();
 }
})();
