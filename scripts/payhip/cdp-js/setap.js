const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 const clk=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(90);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(50);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1})};
 // 1 select All Products
 console.log('SEL '+await ev(`(()=>{const m=[...document.querySelectorAll('.modal')].find(x=>x.getBoundingClientRect().width>200);const c=[...m.querySelectorAll('.js-url-picker-popover *')].find(e=>e.children.length===0&&/^All Products$/.test(e.innerText.trim()));if(!c)return 'NO';c.click();return 'ok'})()`));
 await sleep(2500);
 console.log('AFTER '+await ev(`(()=>{const m=[...document.querySelectorAll('.modal')].find(x=>x.getBoundingClientRect().width>200);const c=m.querySelector('.js-url-picker-component');const tx=m.querySelector('.js-url-picker-input-text');return JSON.stringify({dist:c.getAttribute('data-url-object-dist-json'),txt:tx?tx.innerText.trim():''})})()`));
 // 2 name
 await ev(`(()=>{const m=[...document.querySelectorAll('.modal')].find(x=>x.getBoundingClientRect().width>200);const i=m.querySelector('.js-navigation-menu-item-name-input');i.focus();i.value='All Packs';['input','keyup','change'].forEach(t=>i.dispatchEvent(new Event(t,{bubbles:true})));return 1})()`);
 await sleep(600);
 // 3 submit
 console.log('SUB '+await ev(`(()=>{const b=[...document.querySelectorAll('.modal .js-submit-button')].find(x=>x.getBoundingClientRect().width>0);if(!b)return 'NO';b.click();return 'ok'})()`));
 await sleep(3000);
 console.log('LIST '+await ev(`JSON.stringify([...document.querySelectorAll('.js-navigation-menu-item')].map(e=>{const n=e.querySelector('.navigation-menu-item-name');return n?n.innerText.trim():''}))`));
 console.log('MODALOPEN '+await ev(`[...document.querySelectorAll('.modal')].filter(x=>x.getBoundingClientRect().width>200).length`));
 ws.close();process.exit(0)})();
