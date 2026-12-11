const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 const t=list.find(z=>z.type==='page'&&/product\/edit/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR:'+(r&&r.exceptionDetails&&r.exceptionDetails.text)};
 console.log('URL '+await ev('location.href'));
 console.log('Q '+await ev(`JSON.stringify({Q:!!window.Quill,q:!!document.querySelector('.ql-editor').__quill,keys:Object.keys(document.querySelector('.ql-editor')).slice(0,6)})`));
 console.log('HID '+await ev(`JSON.stringify([...document.querySelectorAll('input[type=hidden],textarea')].filter(i=>i.getBoundingClientRect().width>=0).map(i=>[i.name||i.id,(i.value||'').length]).slice(0,10))`));
 ws.close();process.exit(0)})();
