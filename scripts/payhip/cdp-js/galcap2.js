const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(x),y:Math.round(y)});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1})};
 console.log('ST '+await ev(`JSON.stringify({m:(()=>{const m=document.querySelector('.modal.fade');return m&&m.getBoundingClientRect().width>0?'open':'none'})(),sels:[...document.querySelectorAll('select')].filter(s=>s.getBoundingClientRect().width>0).length,secs:document.querySelectorAll('.section.js-section').length})`));
 // if modal, click Continue editing
 await ev(`(()=>{const m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){const b=[...m.querySelectorAll('button,a')].find(x=>/Continue editing/i.test(x.innerText));if(b)b.click()}return 1})()`);await sleep(3000);
 if((await ev(`document.querySelectorAll('.section.js-section').length`))===0){await ev('location.reload()');await sleep(22000)}
 await ev(`(()=>{const s=[...document.querySelectorAll('.section.js-section')].find(e=>/Inside the pack/.test(e.innerText));if(s)s.querySelector('.inner-wrapper').click();return 1})()`);await sleep(5000);
 console.log('SEL0 '+await ev(`JSON.stringify([...document.querySelectorAll('select')].filter(s=>s.getBoundingClientRect().width>0).map(s=>s.value))`));
 console.log('SET '+await ev(`(()=>{const s=[...document.querySelectorAll('select')].filter(x=>x.getBoundingClientRect().width>0)[3];if(!s)return 'NO';const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');d.set.call(s,'belowImage');s.dispatchEvent(new Event('change',{bubbles:true}));return s.value})()`));
 await sleep(3000);
 console.log('BTNS '+await ev(`JSON.stringify([...document.querySelectorAll('button,a,div')].filter(e=>/^\\s*Apply Changes\\s*$/.test(e.innerText||'')&&e.getBoundingClientRect().width>0).map(e=>{const r=e.getBoundingClientRect();return [e.tagName,Math.round(r.left),Math.round(r.top)]}))`));
 // click first Apply Changes via JS
 console.log('AP '+await ev(`(()=>{const e=[...document.querySelectorAll('button,a,div')].find(x=>/^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0);if(!e)return 'NO';e.click();return 'clicked'})()`));
 await sleep(4000);
 console.log('PV '+await ev(`(()=>{const f=document.querySelector('.js-preview-iframe');if(!f)return 'NO';const d=f.contentDocument;if(!d)return 'NODOC';return JSON.stringify([...d.querySelectorAll('img')].filter(i=>/o_1/.test(i.src)).slice(-3).map(i=>Math.round(i.width)+'x'+Math.round(i.height)))})()`));
 console.log('SAVE '+await ev(`(()=>{const b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()`));await sleep(9000);
 console.log('PUB '+await ev(`(()=>{const b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()`));
 ws.close();process.exit(0)})();
