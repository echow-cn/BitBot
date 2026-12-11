const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/add/digital'),{method:'PUT'})).json();
 await sleep(12000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('SUB '+await ev(`JSON.stringify([...document.querySelectorAll('input[type=submit],button[type=submit]')].map(e=>({n:e.name,v:e.value,t:e.innerText,cls:e.className.slice(0,40)})))`));
 console.log('DESC '+await ev(`JSON.stringify({hidden:!!document.querySelector('input[name=p_desc]'),quill:document.querySelectorAll('.ql-editor').length,form:!!document.querySelector('form')})`));
 console.log('FORMS '+await ev(`JSON.stringify([...document.querySelectorAll('form')].map(f=>({a:f.action,id:f.id,cls:f.className.slice(0,30)})))`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
