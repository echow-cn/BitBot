const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const pat=process.argv[2];const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r&&r.result?r.result.value:null};
 const box=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('div,li,a')].filter(x=>{const r=x.getBoundingClientRect();return r.width>200&&r.width<320&&r.left<40&&new RegExp(${JSON.stringify(pat)},'i').test(x.innerText||'')});if(!e.length)return 'null';const r=e[e.length-1].getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2,t:e[e.length-1].innerText.slice(0,30)})})()`)||'null');
 if(!box){console.log('NOEL');process.exit(1)}
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(box.x),y:Math.round(box.y)});await sleep(300);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
 await sleep(5000);
 console.log('CLICK '+box.t+' => '+(await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,150)')));
 ws.close();process.exit(0)})();
