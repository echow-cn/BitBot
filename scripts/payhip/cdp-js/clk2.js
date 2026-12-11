const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const pat=process.argv[2];const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r&&r.result?r.result.value:null};
 const box=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('div,li,a')].filter(x=>{const r=x.getBoundingClientRect();return r.width>250&&r.left<40&&new RegExp(${JSON.stringify(pat)},'i').test(x.innerText||'')});if(!e.length)return 'null';e.sort((a,b)=>b.innerText.length-a.innerText.length);const r=e[0].getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2,t:e[0].innerText.slice(0,25)})})()`)||'null');
 if(!box){console.log('NOEL');process.exit(1)}
 const x=Math.round(box.x),y=Math.round(box.y);
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(600);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});
 await sleep(700);
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:2});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:2});
 await sleep(6000);
 console.log('CLICK '+box.t+' => '+(await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,200)')));
 ws.close();process.exit(0)})();
