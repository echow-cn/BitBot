const http=require('http'),fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function cdp(path,method){return new Promise(res=>{const r=http.request({host:'127.0.0.1',port:9222,path,method,timeout:20000},rr=>{let d='';rr.on('data',c=>d+=c);rr.on('end',()=>res(d))});r.on('error',()=>res(''));r.end();});}
(async()=>{
 const url=process.argv[2], out=process.argv[3];
 const raw=await cdp('/json/new?'+encodeURIComponent(url),'PUT');
 let id='';try{id=JSON.parse(raw).id}catch(e){console.log('OPEN_FAIL');return;}
 await sleep(9000);
 const list=JSON.parse(await cdp('/json/list','GET')||'[]');
 const t=list.find(x=>x.id===id);if(!t){console.log('NO_TAB');return;}
 const ws=new WebSocket(t.webSocketDebuggerUrl);let n=0;const p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,pa={})=>new Promise(r=>{const i=++n;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:pa}))});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 const info=await send('Runtime.evaluate',{expression:`(()=>{
  const h=[...document.querySelectorAll('h1,h2,h3')].map(e=>e.innerText.trim()).filter(Boolean).slice(0,10);
  const imgs=[...document.querySelectorAll('img')].map(e=>e.src).filter(s=>/s3.amazonaws/.test(s)).map(s=>s.split('/').pop());
  const g=[...document.querySelectorAll('h2,h3')].find(e=>/Inside the pack|What the prompts/.test(e.innerText));
  if(g)g.scrollIntoView({block:'center'});
  return JSON.stringify({h,imgs});
 })()`,returnByValue:true});
 console.log(info.result.value);
 await sleep(3000);
 const r=await send('Page.captureScreenshot',{format:'png'});
 fs.writeFileSync(out,Buffer.from(r.data,'base64'));
 console.log('SHOT');
 ws.close();await cdp('/json/close/'+id,'GET');
})();
