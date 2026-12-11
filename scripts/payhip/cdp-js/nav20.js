const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y,n=1)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(200);for(let i=1;i<=n;i++){await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:i});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:i});await sleep(220)}await sleep(1500)};
 console.log('ST '+await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,90)'));
 // open edit nav if needed
 let has=await ev(`!!document.querySelector('.js-show-navigation-menu')`);
 if(!has){ // go to header section then nav tab
   await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/^Back$/i.test((x.innerText||'').trim())&&x.getBoundingClientRect().width>0);if(b)b.click();return 1})()`); await sleep(3500);
   const h=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('.section.js-section')].find(x=>/^Header/.test(x.innerText.trim()));if(!e)return 'null';const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
   console.log('H '+JSON.stringify(h)); if(!h)process.exit(1);
   await clk(Math.round(h.x),Math.round(h.y),2); await sleep(2500);
   await ev(`(()=>{const t=document.querySelector('.js-horizontal-tab-link[data-horizontal-tab-id="horizontal-tab-navigation-menu"]');if(t)t.click();return 1})()`); await sleep(2500);
   const e=JSON.parse(await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Edit Navigation Link/.test(x.innerText)&&x.getBoundingClientRect().width>0);if(!b)return 'null';const r=b.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
   console.log('E '+JSON.stringify(e)); if(!e)process.exit(1); await clk(Math.round(e.x),Math.round(e.y)); }
 await sleep(1500);
 console.log('MODALBTN '+await ev(`JSON.stringify([...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0&&b.getBoundingClientRect().left>150).map(b=>(b.innerText||'').trim().slice(0,18)+'@'+Math.round(b.getBoundingClientRect().left)+','+Math.round(b.getBoundingClientRect().top)))`));
 console.log('ITEMS '+await ev(`JSON.stringify([...document.querySelectorAll('.navigation-menu-item')].map(e=>JSON.parse(e.getAttribute('data-item-json')).name))`));
 ws.close();process.exit(0)})();
