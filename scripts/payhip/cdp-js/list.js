const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/products'),{method:'PUT'})).json();
 await sleep(9500);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const rows=await ev(`JSON.stringify([...document.querySelectorAll('a[href*="/product/edit/"]')].map(a=>{const box=a.closest('li,div');const img=box?box.querySelector('img'):null;return {href:a.getAttribute('href'),t:(a.innerText||'').replace(/\\s+/g,' ').slice(0,60),img:img?img.src.slice(-60):'noimg'}}))`);
 console.log('ROWS '+rows);
 const s=await send('Page.captureScreenshot',{format:'jpeg',quality:70});
 require('fs').writeFileSync('C:/Users/We/prodlist.jpg',Buffer.from(s.data,'base64'));
 console.log('SHOT ok');
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
