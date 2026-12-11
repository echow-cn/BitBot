const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent(process.argv[2]),{method:'PUT'})).json();
 await sleep(9000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 await send('Emulation.setDeviceMetricsOverride',{width:1400,height:1000,deviceScaleFactor:1,mobile:false});
 const s=await send('Page.captureScreenshot',{format:'jpeg',quality:60});
 console.log('B64START'+Buffer.from(s.data,'base64').toString('base64')+'B64END');
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
