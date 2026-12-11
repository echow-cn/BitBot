const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y,c)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:c});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:c})};
 const e=JSON.parse(await ev(`(()=>{const b=[...document.querySelectorAll('a,button,div')].find(x=>/Edit all collection pages/i.test(x.innerText||'')&&x.getBoundingClientRect().width>0&&x.getBoundingClientRect().width<400);if(!b)return 'null';const r=b.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 console.log('EA '+JSON.stringify(e)); if(e){await clk(Math.round(e.x),Math.round(e.y),1);await sleep(5000)}
 console.log('BODY '+await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,200)'));
 ws.close();process.exit(0)})();
