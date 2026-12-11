const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(200);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(1200)};
 console.log('URLS '+await ev(`JSON.stringify([...document.querySelectorAll('.js-url-picker-component')].map(c=>c.getAttribute('data-has-url')+':'+(c.querySelector('.js-url-picker-input-text')||{}).innerText))`));
 // name
 await ev(`(()=>{const i=document.querySelector('.js-navigation-menu-item-name-input');if(!i)return 'NO';const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;s.call(i,'All Packs');i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return i.value})()`);
 const hasUrl=await ev(`(()=>{const c=[...document.querySelectorAll('.js-url-picker-component')].pop();return c?c.getAttribute('data-has-url'):'NO'})()`);
 console.log('HASURL '+hasUrl);
 if(hasUrl!=='1'){
  const u=JSON.parse(await ev(`(()=>{const c=[...document.querySelectorAll('.js-url-picker-component')].pop();const i=c.querySelector('.js-url-picker-input');const r=i.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`));
  await clk(Math.round(u.x),Math.round(u.y)); await send('Input.insertText',{text:'collection/all'}); await sleep(3500);
  const it=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('.url-picker-popover a,.url-picker-popover *')].find(x=>/^All Products$/.test((x.innerText||'').trim())&&x.getBoundingClientRect().width>0);if(!e)return 'null';const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
  console.log('PICK '+JSON.stringify(it)); if(it)await clk(Math.round(it.x),Math.round(it.y)); await sleep(2000);
 }
 console.log('FILL '+await ev(`JSON.stringify([...document.querySelectorAll('.js-navigation-menu-panel input')].filter(i=>i.getBoundingClientRect().width>0).map(i=>i.value||i.placeholder))`));
 const add=JSON.parse(await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Add Navigation Link/.test(x.innerText)&&x.getBoundingClientRect().width>0);if(!b)return 'null';const r=b.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 console.log('ADD '+JSON.stringify(add)); if(add){await clk(Math.round(add.x),Math.round(add.y)); await sleep(3000)}
 console.log('ITEMS '+await ev(`JSON.stringify([...document.querySelectorAll('.navigation-menu-item')].map(e=>JSON.parse(e.getAttribute('data-item-json')).name))`));
 ws.close();process.exit(0)})();
