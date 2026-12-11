const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 await ev("location.href='https://payhip.com/b/uT2rY'");await sleep(10000);
 console.log('TITLE='+await ev('document.title'));
 console.log('IMGS='+await ev('[...document.querySelectorAll("img")].map(function(i){return i.src}).slice(0,6).join(" , ")'));
 console.log('BODY='+await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,300)'));
 await ev("location.href='https://payhip.com/WeeStore'");await sleep(10000);
 console.log('SLOGO='+await ev('document.title'));
 console.log('SBODY='+await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,600)'));
 console.log('SLINKS='+await ev('[...document.querySelectorAll("a")].map(function(a){return a.href}).filter(function(h){return h.indexOf("/b/")>0}).join(" | ")'));
 ws.close();process.exit(0)})();
