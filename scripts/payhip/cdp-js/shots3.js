const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 for(const [u,name] of [['https://payhip.com/WeeStore','home'],['https://payhip.com/b/joFw8','prod']]){
  const nt=await (await fetch(BASE+'/json/new?'+u,{method:'PUT'})).json();
  const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
  await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
  await sleep(9000);
  await send('Runtime.evaluate',{expression:'window.scrollTo(0,document.body.scrollHeight);1'});
  await sleep(4000);
  await send('Runtime.evaluate',{expression:'window.scrollTo(0,0);1'});
  await sleep(2500);
  const h=(await send('Runtime.evaluate',{expression:'document.body.scrollHeight',returnByValue:true})).result.value;
  const r=await send('Page.captureScreenshot',{format:'jpeg',quality:70,captureBeyondViewport:true,clip:{x:0,y:0,width:1280,height:Math.min(h,9000),scale:0.42}});
  console.log('SHOT'+name+'START'+r.data+'SHOT'+name+'END');
  await send('Page.close');ws.close();await sleep(800);
 }
 process.exit(0)})();
