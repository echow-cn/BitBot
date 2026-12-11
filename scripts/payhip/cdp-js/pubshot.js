const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 for(const code of process.argv[2].split(',')){
  const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/b/'+code),{method:'PUT'})).json();
  await sleep(11000);
  const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
  ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
  await new Promise(r=>ws.onopen=r);
  const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:1500,deviceScaleFactor:1,mobile:false});
  await sleep(2000);
  const info=await ev(`JSON.stringify({u:location.href,t:(document.querySelector('h1')?document.querySelector('h1').innerText:'').slice(0,70),btn:[...document.querySelectorAll('button,a')].map(b=>b.innerText.trim()).filter(t=>/cart|buy|download|free/i.test(t)).slice(0,3)})`);
  console.log('PAGE '+code+' '+info);
  const s=await send('Page.captureScreenshot',{format:'jpeg',quality:70});
  require('fs').writeFileSync('C:/Users/We/pub_'+code+'.jpg',Buffer.from(s.result.data,'base64'));
  await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();
 }
})();
