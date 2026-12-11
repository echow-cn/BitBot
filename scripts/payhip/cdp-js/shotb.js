const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';const fs=require('fs');
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.id==='1212B3C884C852BB938AF8876A885C9B');
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('EL '+await ev(`JSON.stringify([...document.querySelectorAll('*')].filter(e=>e.children.length===0&&e.getBoundingClientRect().width>0&&/Cancel|Add Navigation|close|×/i.test((e.innerText||e.className||''))).slice(0,12).map(e=>e.tagName+':'+(e.innerText||e.className).trim().slice(0,22)+'@'+Math.round(e.getBoundingClientRect().left)+','+Math.round(e.getBoundingClientRect().top)))`));
 const sh=await send('Page.captureScreenshot',{format:'jpeg',quality:72});fs.writeFileSync('C:/Users/We/assets/nb.jpg',Buffer.from(sh.data,'base64'));console.log('SHOT ok');
 ws.close();process.exit(0)})();
