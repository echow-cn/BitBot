const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+process.argv[2]),{method:'PUT'})).json();
 await sleep(8500);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('D '+await ev(`JSON.stringify([...document.images].filter(i=>i.width>=120&&i.width<=400).map(im=>{let n=im,ctx='';for(let j=0;j<4&&n;j++){n=n.parentElement;ctx=(n.className||'')+' | '+(n.innerHTML||'').replace(/<img[^>]*>/g,'').replace(/\\s+/g,' ').slice(0,120)}return {src:im.src.slice(-30),w:im.width,ctx}}))`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
