const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={},ctx=[];ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.executionContextCreated')ctx.push(d.params.context);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 await send('Runtime.enable');await send('Page.enable');await sleep(2000);
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:150,y:238});await sleep(300);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:150,y:238,button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:150,y:238,button:'left',clickCount:1});
 await sleep(7000);
 for(const c of ctx){const r=await send('Runtime.evaluate',{contextId:c.id,expression:`location.href.slice(0,60)+' || '+document.body.innerText.replace(/\\s+/g,' ').slice(0,150)`,returnByValue:true});console.log('C'+c.id+' '+(r.result&&r.result.result?r.result.result.value:'ERR'))}
 await send('Page.captureScreenshot',{format:'jpeg',quality:70}).then(r=>require('fs').writeFileSync('C:/Users/We/assets/ctx.jpg',Buffer.from(r.result.data,'base64')));
 console.log('SHOT ok');
 ws.close();process.exit(0)})();
