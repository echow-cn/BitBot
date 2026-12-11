const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 const t=list.find(z=>z.type==='page'&&/product\/edit/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR:'+(r&&r.exceptionDetails&&r.exceptionDetails.text)};
 console.log('CE '+await ev(`JSON.stringify([...document.querySelectorAll('[contenteditable],[contenteditable=true],.ql-editor,.fr-element,.mce-content-body')].map(e=>[e.tagName,e.className.slice(0,40),e.getAttribute('contenteditable'),e.innerText.length,Math.round(e.getBoundingClientRect().top)]))`));
 console.log('DESC '+await ev(`(()=>{const e=document.querySelector('[contenteditable],.ql-editor,.fr-element,.mce-content-body');return e?e.innerHTML.slice(0,600):'NO'})()`));
 console.log('FRAME '+await ev(`JSON.stringify([...document.querySelectorAll('iframe')].map(f=>{try{return [f.id,f.name,f.getAttribute('src'),f.contentDocument?f.contentDocument.body.innerHTML.length:-1]}catch(e){return[f.id,'X']}}))`));
 ws.close();process.exit(0)})();
