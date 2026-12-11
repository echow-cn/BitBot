const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(250);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(700)};
 const b=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('.url-picker-popover-list-item-link,[data-type=collection]')].find(x=>/Collections/.test(x.innerText)&&x.getBoundingClientRect().width>0);if(!e)return 'null';const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 console.log('CB '+JSON.stringify(b)); if(b){await clk(Math.round(b.x),Math.round(b.y)); await sleep(2500)}
 console.log('AFTER '+await ev(`(()=>{const p=document.querySelector('.url-picker-popover');return p?(p.innerText||'').replace(/\\s+/g,' ').slice(0,220):'none'})()`));
 console.log('LINKS '+await ev(`JSON.stringify([...document.querySelectorAll('.url-picker-popover a,.url-picker-popover button,.url-picker-popover [role=option]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>(e.innerText||'').trim().slice(0,34)).slice(0,10))`));
 ws.close();process.exit(0)})();
