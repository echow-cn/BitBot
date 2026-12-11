const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/AXECD'),{method:'PUT'})).json();
 await sleep(10000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('CTL '+await ev(`JSON.stringify([...document.querySelectorAll('input,select')].filter(e=>/visib|private|hidden|publish|status/i.test((e.name||'')+(e.id||'')+(e.value||'')+(e.className||''))).map(e=>({tag:e.tagName,n:e.name,id:e.id,t:e.type,v:String(e.value).slice(0,30),ck:e.checked})))`));
 console.log('SEL '+await ev(`JSON.stringify([...document.querySelectorAll('select')].map(s=>({n:s.name,id:s.id,v:s.value,opts:[...s.options].map(o=>o.value+'|'+o.text).slice(0,10)})))`).then?'' :'');
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
