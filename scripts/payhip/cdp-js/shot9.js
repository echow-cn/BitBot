const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
 await sleep(16000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 await send('Page.enable');
 console.log('TXT='+await ev("document.body.innerText.replace(/[\\r\\n\\t]+/g,' | ').slice(0,700)"));
 console.log('GAL='+await ev("document.body.innerText.indexOf('Inside the pack')+','+document.body.innerText.indexOf('Real-world power setups')"));
 await send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
 await sleep(2500);
 const r=await send('Page.captureScreenshot',{format:'jpeg',quality:80,captureBeyondViewport:true});
 if(r&&r.result&&r.result.data){fs.writeFileSync('C:\\Users\\We\\shop_final.jpg',Buffer.from(r.result.data,'base64'));console.log('SHOT=ok')}else console.log('SHOT=fail');
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
