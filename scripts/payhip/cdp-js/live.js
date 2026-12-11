const {get}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function cdp(path,method){return new Promise(res=>{const r=require('http').request({host:'127.0.0.1',port:9222,path,method,timeout:20000},rr=>{let d='';rr.on('data',c=>d+=c);rr.on('end',()=>res(d))});r.on('error',()=>res(''));r.end();});}
(async()=>{
 const url=process.argv[2];
 const raw=await cdp('/json/new?'+encodeURIComponent(url),'PUT');
 let id='';try{id=JSON.parse(raw).id}catch(e){console.log('OPEN_FAIL');return;}
 await sleep(8000);
 const list=JSON.parse(await cdp('/json/list','GET')||'[]');
 const t=list.find(x=>x.id===id);
 if(!t){console.log('NO_TAB');return;}
 const ws=new WebSocket(t.webSocketDebuggerUrl);let n=0;const p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,pa={})=>new Promise(r=>{const i=++n;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:pa}))});
 const r=await send('Runtime.evaluate',{expression:`(()=>{
  const bgs=[...document.querySelectorAll('*')].map(e=>getComputedStyle(e).backgroundImage).filter(x=>/o_1k8/.test(x)).map(x=>x.slice(-60));
  const h=[...document.querySelectorAll('h1,h2')].map(e=>e.innerText.trim().slice(0,50)).slice(0,8);
  const imgs=[...document.querySelectorAll('img')].map(e=>e.src.slice(-40)).filter(x=>/o_1k8/.test(x)).slice(0,8);
  return JSON.stringify({title:document.title,bgs:[...new Set(bgs)].slice(0,4),h,imgs});
 })()`,returnByValue:true});
 console.log(r.result.value);
 ws.close();await cdp('/json/close/'+id,'GET');
})();
