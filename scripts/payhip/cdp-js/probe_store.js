const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const url=process.argv[2]; const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
 await sleep(12000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('TITLE '+await ev('document.title'));
 console.log('URL '+await ev('location.href'));
 console.log('LEN '+(await ev('document.body.innerText.length')));
 console.log('TXT '+(await ev('document.body.innerText.slice(0,300)')).replace(/\n/g,' | '));
 console.log('IMGCOUNT '+await ev('document.images.length'));
 console.log('A '+await ev('document.querySelectorAll("a").length'));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
