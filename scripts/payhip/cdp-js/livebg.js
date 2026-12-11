const http=require('http');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function cdp(path,method){return new Promise(res=>{const r=http.request({host:'127.0.0.1',port:9222,path,method,timeout:20000},rr=>{let d='';rr.on('data',c=>d+=c);rr.on('end',()=>res(d))});r.on('error',()=>res(''));r.end();});}
(async()=>{
 const raw=await cdp('/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),'PUT');
 let id='';try{id=JSON.parse(raw).id}catch(e){console.log('FAIL');return;}
 await sleep(8000);
 const list=JSON.parse(await cdp('/json/list','GET')||'[]');const t=list.find(x=>x.id===id);
 const ws=new WebSocket(t.webSocketDebuggerUrl);let n=0;const p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,pa={})=>new Promise(r=>{const i=++n;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:pa}))});
 await send('Runtime.evaluate',{expression:`(()=>{window.scrollTo(0,0);
  const g=[...document.querySelectorAll('*')].find(e=>e.children.length===0&&/Inside the pack/.test(e.innerText||''));
  if(g)g.scrollIntoView({block:'start'});return 1})()`});
 await sleep(4000);
 const r=await send('Runtime.evaluate',{expression:`(()=>{
  const bgs=[...document.querySelectorAll('*')].map(e=>getComputedStyle(e).backgroundImage).filter(x=>/o_1k8|cdn-cgi/.test(x)).map(x=>x.split('/').pop().slice(0,45));
  const imgs=[...document.querySelectorAll('img')].map(e=>e.src).filter(s=>/o_1k8|cdn-cgi/.test(s)).map(s=>s.split('/').pop().slice(0,45));
  return JSON.stringify({bgs:[...new Set(bgs)].slice(0,10),imgs:[...new Set(imgs)].slice(0,10)});
 })()`,returnByValue:true});
 console.log(r.result.value);
 ws.close();await cdp('/json/close/'+id,'GET');
})();
