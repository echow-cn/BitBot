const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(x),y:Math.round(y)});await sleep(100);await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1})};
 console.log('SET '+await ev(`(()=>{const s=[...document.querySelectorAll('select')].filter(x=>x.getBoundingClientRect().width>0)[3];if(!s)return 'NO';const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');d.set.call(s,'belowImage');s.dispatchEvent(new Event('change',{bubbles:true}));return s.value})()`));
 await sleep(2500);
 const ap=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('button')].find(x=>/^\\s*Apply Changes\\s*$/.test(x.innerText)&&x.getBoundingClientRect().width>0&&x.getBoundingClientRect().left>0);if(!e)return 'null';const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 console.log('AP '+JSON.stringify(ap)); if(ap){await clk(ap.x,ap.y);await sleep(4500)}
 console.log('SAVE '+await ev(`(()=>{const b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()`));
 await sleep(9000);
 console.log('PUB '+await ev(`(()=>{const b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()`));
 await sleep(12000);
 console.log('MODAL '+await ev(`(()=>{const m=document.querySelector('.modal.fade');return m&&m.getBoundingClientRect().width>0?m.innerText.replace(/\\s+/g,' ').slice(0,120):'none'})()`));
 ws.close();process.exit(0)})();
