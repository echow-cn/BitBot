const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='http://127.0.0.1:9222';
(async()=>{
 const url=process.argv[2], wait=parseInt(process.argv[3]||'5000',10), file=process.argv[4];
 const script=fs.readFileSync(file,'utf8');
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
 await sleep(wait);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const r=await send('Runtime.evaluate',{expression:script,awaitPromise:true,returnByValue:true});
 let out;
 if(r&&r.result&&r.result.exceptionDetails) out='ERR '+JSON.stringify(r.result.exceptionDetails).slice(0,400);
 else out=(r&&r.result&&r.result.result&&r.result.result.value);
 console.log(typeof out==='string'?out:JSON.stringify(out));
 if(process.env.KEEP!=='1'){try{await fetch(BASE+'/json/close/'+nt.id)}catch(e){}}
 ws.close();process.exit(0);
})();
