const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 console.log('STAGE1');
 const list=await (await fetch(BASE+'/json/list')).json();
 console.log('STAGE2 count='+list.length);
 const t=list.find(z=>z.type==='page');
 if(!t){console.log('NOTARGET');process.exit(0)}
 console.log('STAGE3 url='+t.url);
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 await ev("location.href='https://payhip.com/b/uT2rY'");
 await sleep(10000);
 const data=await ev("document.title+' >>> '+document.body.innerText.replace(/[\\r\\n\\t ]+/g,' ').slice(0,400)+' >>> IMG:'+[...document.querySelectorAll('img')].map(function(i){return i.src}).join(',')");
 console.log('DATA'+(data?Buffer.from(data,'utf8').toString('base64'):'NONE'));
 ws.close();process.exit(0)})();
