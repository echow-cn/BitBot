const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(x),y:Math.round(y)});await sleep(100);await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1})};
 const rc=async js=>JSON.parse(await ev(`(()=>{const e=${js};if(!e)return 'null';e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 let b=await rc(`[...document.querySelectorAll('button')].find(x=>/^\\s*Add Link\\s*$/.test(x.innerText)&&x.getBoundingClientRect().width>0)`);console.log('ADD '+JSON.stringify(b));await clk(b.x,b.y);await sleep(2000);
 b=await rc(`document.querySelector('.js-navigation-menu-item-name-input')`);await clk(b.x,b.y);await send('Input.insertText',{text:'All Packs'});await sleep(600);
 b=await rc(`document.querySelector('#navigation-menu-item-url-picker-component .url-picker-input-wrapper')`);console.log('WRAP '+JSON.stringify(b));await clk(b.x,b.y);await sleep(2000);
 console.log('LINK1 '+await ev(`JSON.stringify([...document.querySelectorAll('.url-picker-popover-list-item-link')].map(e=>[e.innerText.trim(),e.dataset.type]))`));
 b=await rc(`document.querySelector('.url-picker-popover-list-item-link[data-type="collection"]')`);console.log('COLLINK '+JSON.stringify(b)); if(b){await clk(b.x,b.y);await sleep(2500)}
 console.log('AFTER '+await ev(`JSON.stringify({pop:document.querySelector('.url-picker-popover')?document.querySelector('.url-picker-popover').innerText.replace(/\\n/g,' | ').slice(0,200):'NO',links:[...document.querySelectorAll('.url-picker-popover-list-item-link')].map(e=>e.innerText.trim())})`));
 ws.close();process.exit(0)})();
