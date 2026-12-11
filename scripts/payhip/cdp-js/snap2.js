const {get}=require('./cdp.js');const fs=require('fs');
(async()=>{try{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=l.find(x=>x.type==='page'&&/payhip\.com/.test(x.url)&&!/builder/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const r=await send('Page.captureScreenshot',{format:'jpeg',quality:55});
 if(!r.data){console.log('ERR',JSON.stringify(r));process.exit(0)}
 fs.writeFileSync('C:/Users/We/snap.b64',r.data);console.log('len',r.data.length);
 ws.close();}catch(e){console.log('X',e.message)}})();
