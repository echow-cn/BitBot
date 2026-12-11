const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y,n=1)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(180);for(let i=1;i<=n;i++){await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:i});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:i});await sleep(200)}await sleep(1500)};
 const center=async sel=>JSON.parse(await ev(`(()=>{const e=${sel};if(!e)return 'null';const r=e.getBoundingClientRect();if(r.width<2)return 'null';return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 // dismiss error if any
 const ok=await center(`[...document.querySelectorAll('button')].find(b=>/OK, got it/.test(b.innerText)&&b.getBoundingClientRect().width>0)`);
 if(ok){console.log('DISMISS');await clk(Math.round(ok.x),Math.round(ok.y));await sleep(2500)}
 const h=await center(`[...document.querySelectorAll('.section.js-section')].find(x=>/^Header/.test(x.innerText.trim()))`);
 console.log('H '+JSON.stringify(h)); if(h)await clk(Math.round(h.x),Math.round(h.y),2);
 for(let i=0;i<8;i++){await sleep(1500);const b=await ev('document.body.innerText');if(/Header Section/.test(b))break;}
 console.log('S1 '+await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,60)'));
 const tab=await center(`document.querySelector('.js-horizontal-tab-link[data-horizontal-tab-id="horizontal-tab-navigation-menu"]')`);
 console.log('TAB '+JSON.stringify(tab)); if(tab)await clk(Math.round(tab.x),Math.round(tab.y));
 let ed=null;for(let i=0;i<8;i++){await sleep(1500);ed=await center(`[...document.querySelectorAll('button')].find(b=>/Edit Navigation Link/.test(b.innerText)&&b.getBoundingClientRect().width>0)`);if(ed)break;}
 console.log('EDIT '+JSON.stringify(ed)); if(!ed){console.log('BODY '+await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,140)'));process.exit(1)}
 await clk(Math.round(ed.x),Math.round(ed.y));
 await sleep(2500);
 console.log('MODAL '+await ev(`JSON.stringify({items:[...document.querySelectorAll('.navigation-menu-item')].map(e=>JSON.parse(e.getAttribute('data-item-json')).name),add:!![...document.querySelectorAll('button')].find(b=>/^Add Link$/.test(b.innerText.trim())&&b.getBoundingClientRect().width>0)})`));
 ws.close();process.exit(0)})();
