const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent(process.argv[2]),{method:'PUT'})).json();
 await sleep(11000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 await send('Emulation.setDeviceMetricsOverride',{width:1400,height:1000,deviceScaleFactor:1,mobile:false});
 await ev('window.scrollTo(0,document.body.scrollHeight)'); await sleep(4000); await ev('window.scrollTo(0,0)'); await sleep(2500);
 console.log('META '+await ev(`JSON.stringify({h:document.body.scrollHeight,cards:[...document.querySelectorAll('a[href*="/b/"]')].map(a=>a.href.split('/b/')[1]).slice(0,10)})`));
 const m=await send('Page.getLayoutMetrics');
 const h=Math.min(Math.round(m.result.cssContentSize.height),6000);
 const s=await send('Page.captureScreenshot',{format:'jpeg',quality:65,captureBeyondViewport:true,clip:{x:0,y:0,width:1400,height:h,scale:0.5}});
 require('fs').writeFileSync('C:/Users/We/'+process.argv[3],Buffer.from(s.result.data,'base64'));
 console.log('SHOT '+process.argv[3]+' h='+h);
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
