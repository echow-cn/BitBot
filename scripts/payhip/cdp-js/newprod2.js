const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/products'),{method:'PUT'})).json();
 await sleep(11000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const el=JSON.parse(await ev(`(()=>{const a=[...document.querySelectorAll('a,button')].find(x=>/Add new product/i.test(x.innerText));const r=a.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(el.x),y:Math.round(el.y)});
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(el.x),y:Math.round(el.y),button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(el.x),y:Math.round(el.y),button:'left',clickCount:1});
 await sleep(4000);
 console.log('OPEN '+await ev(`JSON.stringify([...document.querySelectorAll('a,button,li')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&/digital|physical|membership|course|coaching|bundle|product|new/i.test(e.innerText)}).map(e=>({t:e.innerText.replace(/\\s+/g,' ').trim().slice(0,40),h:e.getAttribute('href')||'',c:e.className.slice(0,40)})).slice(0,15))`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
