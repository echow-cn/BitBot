const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1})};
 const b=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('button,a')].find(x=>/Continue editing/i.test(x.innerText)&&x.getBoundingClientRect().width>0);if(!e)return 'null';const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 console.log('C '+JSON.stringify(b)); if(b){await clk(b.x,b.y);await sleep(4000)}
 console.log('ITEMS '+await ev(`JSON.stringify([...document.querySelectorAll('[class*=navigation-menu-item]')].filter(e=>e.innerText.length<40&&e.innerText.trim()).map(e=>e.innerText.trim().slice(0,20)))`));
 console.log('SB '+await ev(`JSON.stringify([...document.querySelectorAll('.js-sidebar-menu')].map(e=>e.dataset.type))`));
 ws.close();process.exit(0)})();
