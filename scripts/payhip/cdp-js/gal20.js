const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y,n=1)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(200);for(let i=1;i<=n;i++){await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:i});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:i});await sleep(250)}await sleep(2500)};
 // ensure section list state: click Back if inside a section
 await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/^Back$/i.test((x.innerText||'').trim())&&x.getBoundingClientRect().width>0);if(b)b.click();return 1})()`); await sleep(4000);
 const row=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('.section.js-section')].find(x=>/Inside the pack/.test(x.innerText));if(!e)return 'null';const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 console.log('ROW '+JSON.stringify(row)); if(!row)process.exit(1);
 await clk(Math.round(row.x),Math.round(row.y),2);
 console.log('B '+await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,120)'));
 console.log('REPL '+await ev(`JSON.stringify([...document.querySelectorAll('button,a')].filter(e=>/Replace|Remove/i.test(e.innerText)&&e.getBoundingClientRect().width>0).map(e=>e.innerText.trim()+'@'+Math.round(e.getBoundingClientRect().left)+','+Math.round(e.getBoundingClientRect().top)).slice(0,12))`));
 ws.close();process.exit(0)})();
