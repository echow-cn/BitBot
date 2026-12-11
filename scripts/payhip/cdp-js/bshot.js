const fs=require('fs');const BASE='http://127.0.0.1:9222';
(async()=>{const tabs=await (await fetch(BASE+'/json/list')).json();const t=tabs.find(x=>x.type==='page'&&x.url.includes('builder/public'));
const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
await new Promise(r=>ws.onopen=r);
const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
const r=await send('Page.captureScreenshot',{format:'jpeg',quality:70});
fs.writeFileSync('C:/Users/We/assets/builder.jpg',Buffer.from(r.data,'base64'));console.log('SHOT');ws.close();process.exit(0)})();
