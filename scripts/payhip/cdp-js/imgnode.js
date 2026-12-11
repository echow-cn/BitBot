const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+process.argv[2]),{method:'PUT'})).json();
 await sleep(11000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 for(let i=0;i<10;i++){await sleep(4000);const n=await ev(`document.querySelectorAll('.js-preview-image').length`);if(n)break;}
 console.log('N '+await ev(`document.querySelectorAll('.js-preview-image').length`));
 console.log('DETAIL '+await ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image')].map((e,i)=>({i,cls:e.className,imgs:[...e.querySelectorAll('img')].map(x=>x.src.replace('https://pe56d.s3.amazonaws.com/','').slice(0,18)),cancel:!!e.querySelector('.js-image-cancel'),html:e.outerHTML.replace(/\\s+/g,' ').slice(0,200)})))`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
