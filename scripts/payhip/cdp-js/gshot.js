const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';const fs=require('fs');
(async()=>{const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore?g=4'),{method:'PUT'})).json();
 await sleep(10000);const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r&&r.result?r.result.value:null};
 await ev('document.querySelector(".page-section-collection").scrollIntoView()');await sleep(4000);
 const r=await send('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync('C:/Users/We/assets/grid.jpg',Buffer.from(r.data,'base64'));
 console.log('OK shot'); await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
