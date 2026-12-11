const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:150,y:238});await sleep(300);
 for(const cc of [1,2]){await send('Input.dispatchMouseEvent',{type:'mousePressed',x:150,y:238,button:'left',clickCount:cc});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:150,y:238,button:'left',clickCount:cc});await sleep(300)}
 await sleep(6000);
 console.log('B '+(await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,200)')));
 console.log('PANELS '+await ev(`JSON.stringify([...document.querySelectorAll('[class*=panel],[class*=editor-form],[class*=section-form]')].map(e=>{const r=e.getBoundingClientRect();return e.className.slice(0,30)+':'+Math.round(r.width)+'x'+Math.round(r.height)+'@'+Math.round(r.left)}).slice(0,10))`));
 ws.close();process.exit(0)})();
