const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fs=require('fs');
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const url=process.argv[2], shot=process.argv[3];
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
 await sleep(9000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 await send('Page.enable');
 console.log('URL '+await ev('location.href'));
 console.log('OG '+await ev(`(document.querySelector('meta[property="og:image"]')||{}).content||'-'`));
 console.log('IMGS '+await ev(`JSON.stringify([...document.images].filter(i=>i.naturalWidth>200).slice(0,4).map(i=>i.src))`));
 if(shot){
  const r=await send('Page.captureScreenshot',{format:'jpeg',quality:72});
  fs.writeFileSync(shot,Buffer.from(r.result.data,'base64'));
  console.log('SHOT '+shot);
 }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
