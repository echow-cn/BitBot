const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent(process.argv[2]),{method:'PUT'})).json();
 await sleep(10000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 await send('Emulation.setDeviceMetricsOverride',{width:1400,height:1600,deviceScaleFactor:1,mobile:false});
 await sleep(2500);
 const s=await send('Page.captureScreenshot',{format:'jpeg',quality:70});
 require('fs').writeFileSync('C:/Users/We/'+process.argv[3],Buffer.from(s.result.data,'base64'));
 console.log('SHOT '+process.argv[3]);
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
