// p1.js <url> <waitMs> <exprFile>  —— 新标签导航后执行表达式，返回结果
const fs=require('fs');
const B='http://127.0.0.1:9222';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const [,,url,waitMs,exprFile]=process.argv;
(async()=>{
  const r=await fetch(B+'/json/new?about:blank',{method:'PUT'});
  const pg=await r.json();
  const w=new WebSocket(pg.webSocketDebuggerUrl);
  let id=0;const pend={};
  w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}};
  await new Promise(res=>w.onopen=res);
  const send=(m,p={})=>new Promise((res,rej)=>{const k=++id;pend[k]=d=>d.error?rej(new Error(JSON.stringify(d.error))):res(d.result);w.send(JSON.stringify({id:k,method:m,params:p}));setTimeout(()=>{if(pend[k]){delete pend[k];rej(new Error('timeout '+m))}},90000)});
  await send('Page.enable');
  await send('Page.navigate',{url});
  await sleep(+waitMs||8000);
  const expr=exprFile?fs.readFileSync(exprFile,'utf8'):'document.title';
  const res=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
  if(res.exceptionDetails)console.log('EXC '+JSON.stringify(res.exceptionDetails).slice(0,400));
  else console.log(typeof res.result.value==='string'?res.result.value:JSON.stringify(res.result.value));
  w.close();process.exit(0);
})().catch(e=>{console.log('ERR '+e.message);process.exit(1)});
