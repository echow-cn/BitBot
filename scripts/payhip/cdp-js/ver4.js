const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/b/uT2rY'),{method:'PUT'})).json();
 console.log('NEWT '+(nt&&nt.webSocketDebuggerUrl?1:0));
 await sleep(12000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 const d1=await ev("document.title+' || '+document.body.innerText.replace(/[\\r\\n\\t ]+/g,' ').slice(0,400)");
 console.log('B'+Buffer.from(d1||'none','utf8').toString('base64'));
 const d2=await ev("[...document.querySelectorAll('img')].map(function(i){return i.src}).join(',')");
 console.log('I'+Buffer.from(d2||'none','utf8').toString('base64'));
 await fetch(BASE+'/json/close/'+nt.id);
 ws.close();process.exit(0)})();
