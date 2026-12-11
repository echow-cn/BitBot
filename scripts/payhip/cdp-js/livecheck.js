const http=require('http');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function cdp(path,method){return new Promise(res=>{const r=http.request({host:'127.0.0.1',port:9222,path,method,timeout:20000},rr=>{let d='';rr.on('data',c=>d+=c);rr.on('end',()=>res(d))});r.on('error',()=>res(''));r.end();});}
(async()=>{
 const raw=await cdp('/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),'PUT');
 let id='';try{id=JSON.parse(raw).id}catch(e){console.log('FAIL');return;}
 await sleep(9000);
 const list=JSON.parse(await cdp('/json/list','GET')||'[]');const t=list.find(x=>x.id===id);
 const ws=new WebSocket(t.webSocketDebuggerUrl);let n=0;const p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,pa={})=>new Promise(r=>{const i=++n;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:pa}))});
 const r=await send('Runtime.evaluate',{expression:`(()=>{
  const txt=document.body.innerText;
  const has=s=>new RegExp(s).test(txt);
  const imgs=[...document.querySelectorAll('img')].map(e=>e.src).filter(s=>/s3.amazonaws|cdn-cgi\\/image/.test(s)).map(s=>s.split('/').pop().slice(0,40));
  return JSON.stringify({inside:has('Inside the pack'),old:has('What the prompts actually'),imgs:imgs.slice(0,12),len:txt.length});
 })()`,returnByValue:true});
 console.log(r.result.value);
 ws.close();await cdp('/json/close/'+id,'GET');
})();
