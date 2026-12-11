const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={},ctx=[];ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.executionContextCreated')ctx.push(d.params.context);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(250);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(900)};
 const ap=JSON.parse(await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Apply Changes$/i.test(x.innerText.trim())&&x.getBoundingClientRect().width>0);if(!b)return 'null';const r=b.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 console.log('AP '+JSON.stringify(ap)); if(ap)await clk(Math.round(ap.x),Math.round(ap.y));
 await sleep(3000);
 await send('Runtime.enable'); await sleep(1000);
 for(const c of ctx){const r=await send('Runtime.evaluate',{contextId:c.id,expression:`JSON.stringify([...document.querySelectorAll('header a,nav a')].map(a=>a.innerText.trim()+'->'+(a.getAttribute('href')||'').replace('https://payhip.com','')).slice(0,10))`,returnByValue:true});const v=r&&r.result?r.result.value:'';if(v&&v!=='[]')console.log('NAV'+c.id+' '+v)}
 console.log('ROWS '+await ev(`JSON.stringify([...document.querySelectorAll('.navigation-menu-item')].map(e=>JSON.parse(e.getAttribute('data-item-json')).name))`));
 ws.close();process.exit(0)})();
