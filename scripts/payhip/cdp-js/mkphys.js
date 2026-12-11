const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR:'+(r&&r.exceptionDetails&&r.exceptionDetails.text)};
 await ev(`location.href='https://payhip.com/product/add/physical'`);await sleep(11000);
 console.log('BTNS '+await ev(`[...document.querySelectorAll('button,input[type=submit],a.button')].map(b=>(b.tagName+'|'+b.type+'|'+(b.id||'')+'|'+(b.className||'').slice(0,40)+'|'+b.innerText.replace(/\\s+/g,' ').trim().slice(0,25)+'|'+(b.name||'')).slice(0,25).join(' ~ ')`));
 console.log('FORMS '+await ev(`[...document.querySelectorAll('form')].map(f=>f.id+'|'+f.action+'|'+f.getAttribute('enctype')).join(' ~ ')`));
 console.log('FILEB '+await ev(`[...document.querySelectorAll('input[type=file]')].map((f,i)=>i+':'+f.name+'|'+(f.parentElement.className||'')).join(' ~ ')`));
 ws.close();process.exit(0)})();
