const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';const fs=require('fs');
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('T '+await ev('document.title+"|"+location.href+"|"+(document.body.innerText.replace(/\\s+/g," ").slice(0,120))'));
 const r=await send('Page.captureScreenshot',{format:'jpeg',quality:75});fs.writeFileSync('C:/Users/We/assets/b3.jpg',Buffer.from(r.data,'base64'));
 console.log('SHOT');ws.close();process.exit(0)})();
