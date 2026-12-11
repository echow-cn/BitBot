const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+process.argv[2]),{method:'PUT'})).json();
 await sleep(9000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const b=await ev(`(async()=>{const im=[...document.querySelectorAll('.js-preview-image img')].find(i=>/o_1/.test(i.src));if(!im)return '';
  try{const img=new Image();img.src=im.src;await new Promise((res,rej)=>{img.onload=res;img.onerror=rej});
  const c=document.createElement('canvas');const w=360,h=Math.round(img.height*w/img.width);c.width=w;c.height=h;
  c.getContext('2d').drawImage(img,0,0,w,h);return c.toDataURL('image/jpeg',0.55).split(',')[1]}catch(e){return 'ERR'+e.message}})()`);
 console.log('PEEKLEN '+(b?b.length:0));
 require('fs').writeFileSync('C:/Users/We/peek.b64',b||'');
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
