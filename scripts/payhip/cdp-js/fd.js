const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={},ctx=[];
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.executionContextCreated')ctx.push(d.params.context.id);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 await send('Runtime.enable');await new Promise(r=>setTimeout(r,1500));
 for(const c of ctx){const r=await send('Runtime.evaluate',{contextId:c,expression:`(document.body?document.body.innerText.replace(/\\s+/g,' ').slice(0,110):'nodoc')+' ||sel:'+document.querySelectorAll('select').length`,returnByValue:true});
  console.log('C'+c+' '+(r.result&&r.result.result?JSON.stringify(r.result.result.value):'ERR'))}
 ws.close();process.exit(0)})();
