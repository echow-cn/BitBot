const http=require('http'),fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function cdp(path,method){return new Promise(res=>{const r=http.request({host:'127.0.0.1',port:9222,path,method,timeout:20000},rr=>{let d='';rr.on('data',c=>d+=c);rr.on('end',()=>res(d))});r.on('error',()=>res(''));r.end();});}
(async()=>{
 const url=process.argv[2], out=process.argv[3];
 const raw=await cdp('/json/new?'+encodeURIComponent(url),'PUT');
 let id='';try{id=JSON.parse(raw).id}catch(e){console.log('FAIL');return;}
 await sleep(8000);
 const list=JSON.parse(await cdp('/json/list','GET')||'[]');const t=list.find(x=>x.id===id);
 if(!t){console.log('NO_TAB');return;}
 const ws=new WebSocket(t.webSocketDebuggerUrl);let n=0;const p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,pa={})=>new Promise(r=>{const i=++n;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:pa}))});
 const info=await send('Runtime.evaluate',{expression:`JSON.stringify({t:document.title,h1:(document.querySelector('h1')||{}).innerText||'',len:document.body.innerText.length})`,returnByValue:true});
 console.log(info.result.value);
 if(out){await send('Emulation.setDeviceMetricsOverride',{width:1440,height:950,deviceScaleFactor:1,mobile:false});
  const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out,Buffer.from(r.data,'base64'));console.log('SHOT');}
 ws.close();await cdp('/json/close/'+id,'GET');
})();
