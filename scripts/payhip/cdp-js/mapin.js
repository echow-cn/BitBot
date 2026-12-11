const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+process.argv[2]),{method:'PUT'})).json();
 await sleep(8500);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('MAP '+await ev(`JSON.stringify([...document.querySelectorAll('input[type=file]')].map((i,k)=>{let n=i,ctx='';for(let j=0;j<6&&n;j++){n=n.parentElement;const t=(n.innerText||'').replace(/\\s+/g,' ').trim();if(t.length>20){ctx=t.slice(0,70);break}}return k+':'+ctx}))`));
 console.log('IMG '+await ev(`(()=>{const lab=[...document.querySelectorAll('*')].find(e=>/^product image$/i.test((e.innerText||'').trim())&&e.children.length===0);if(!lab)return 'nolabel';let n=lab;for(let j=0;j<8&&n;j++){n=n.parentElement;const im=n.querySelector('img');if(im)return im.src.slice(-80)+' '+im.width+'x'+im.height}return 'noimg'})()`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
