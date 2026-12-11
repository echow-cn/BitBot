const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/products'),{method:'PUT'})).json();
 await sleep(11000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const el=JSON.parse(await ev(`(()=>{const a=[...document.querySelectorAll('a,button')].find(x=>/Add new product/i.test(x.innerText));if(!a)return 'null';const r=a.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(el.x),y:Math.round(el.y)});
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(el.x),y:Math.round(el.y),button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(el.x),y:Math.round(el.y),button:'left',clickCount:1});
 await sleep(9000);
 console.log('URL '+await ev('location.href'));
 console.log('TXT '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,700)`));
 await sleep(2000);
 console.log('URL2 '+await ev('location.href'));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
