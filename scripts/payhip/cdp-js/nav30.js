const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y,n=1)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(180);for(let i=1;i<=n;i++){await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:i});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:i});await sleep(200)}await sleep(1600)};
 const h=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('.section.js-section')].find(x=>/^Header/.test(x.innerText.trim()));if(!e)return 'null';const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 console.log('H '+JSON.stringify(h)); if(h)await clk(Math.round(h.x),Math.round(h.y),2); await sleep(2500);
 await ev(`(()=>{const x=document.querySelector('.js-horizontal-tab-link[data-horizontal-tab-id="horizontal-tab-navigation-menu"]');if(x)x.click();return 1})()`); await sleep(2500);
 const e=JSON.parse(await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Edit Navigation Link/.test(x.innerText)&&x.getBoundingClientRect().width>0);if(!b)return 'null';const r=b.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 console.log('EDIT '+JSON.stringify(e)); if(!e)process.exit(1); await clk(Math.round(e.x),Math.round(e.y)); await sleep(2500);
 const a=JSON.parse(await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Add Link$/.test(x.innerText.trim())&&x.getBoundingClientRect().width>0);if(!b)return 'null';const r=b.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 console.log('ADDLINK '+JSON.stringify(a)); if(a)await clk(Math.round(a.x),Math.round(a.y)); await sleep(2000);
 await ev(`(()=>{const i=document.querySelector('.js-navigation-menu-item-name-input');if(!i)return 'NO';const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;s.call(i,'All Packs');i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return i.value})()`);
 // url picker: click Collections then All Products
 const u=JSON.parse(await ev(`(()=>{const c=[...document.querySelectorAll('.js-url-picker-component')].pop();if(!c)return 'null';const i=c.querySelector('.js-url-picker-input');const r=i.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 if(u){await clk(Math.round(u.x),Math.round(u.y)); await sleep(1200);
  const col=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('.url-picker-popover-list-item')].find(x=>/^Collections$/.test(x.innerText.trim()));if(!e)return 'null';const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
  console.log('COL '+JSON.stringify(col));
  if(col){await clk(Math.round(col.x),Math.round(col.y)); await sleep(2000);
   const ap=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('.url-picker-popover-list-item,a')].find(x=>/^All Products$/.test(x.innerText.trim())&&x.getBoundingClientRect().width>0);if(!e)return 'null';const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
   console.log('ALLP '+JSON.stringify(ap));
   if(ap){await clk(Math.round(ap.x),Math.round(ap.y)); await sleep(1800);}}}
 const add=JSON.parse(await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Add Navigation Link/.test(x.innerText)&&x.getBoundingClientRect().width>0);if(!b)return 'null';const r=b.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 console.log('ADD '+JSON.stringify(add)); if(add){await clk(Math.round(add.x),Math.round(add.y)); await sleep(2500)}
 console.log('ITEMS '+await ev(`JSON.stringify([...document.querySelectorAll('.navigation-menu-item')].map(e=>JSON.parse(e.getAttribute('data-item-json')).name))`));
 console.log('FOOT '+await ev(`JSON.stringify([...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0&&/modal|panel|navigation/i.test(b.closest('.modal,.navigation-menu-panel,.js-navigation-menu-panel')?b.closest('.modal,.navigation-menu-panel,.js-navigation-menu-panel').className:'')).map(b=>(b.innerText||'').trim().slice(0,20)+'@'+Math.round(b.getBoundingClientRect().left)+','+Math.round(b.getBoundingClientRect().top)))`));
 ws.close();process.exit(0)})();
