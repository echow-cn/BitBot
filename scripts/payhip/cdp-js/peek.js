const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+process.argv[2]),{method:'PUT'})).json();
 await sleep(8500);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const out=await ev(`(async()=>{const im=[...document.images].find(i=>i.width>=120&&i.width<=400);if(!im)return 'NOIMG';
  const img=new Image();img.crossOrigin='anonymous';
  await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=im.src});
  const c=document.createElement('canvas');const w=420;const h=Math.round(img.height*w/img.width);c.width=w;c.height=h;
  c.getContext('2d').drawImage(img,0,0,w,h);return c.toDataURL('image/jpeg',0.62)})()`);
 console.log('PEEKSTART'+(out||'')).length;
 require('fs').writeFileSync('C:/Users/We/peek.txt',out||'');
 console.log('PEEKFILE', (out||'').length);
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
