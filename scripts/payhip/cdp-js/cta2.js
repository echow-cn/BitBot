const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const click=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(250);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});};
 const box=JSON.parse(await ev(`(()=>{const i=[...document.querySelectorAll('input,textarea')].find(x=>x.value==='Browse the packs');if(!i)return 'null';const r=i.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 if(!box){console.log('NOBTN');process.exit(1)}
 await click(Math.round(box.x),Math.round(box.y)); await sleep(700);
 await send('Input.dispatchKeyEvent',{type:'keyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
 await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
 await sleep(400); await send('Input.insertText',{text:'Get the free pack'}); await sleep(1000);
 console.log('VALS '+await ev(`[...document.querySelectorAll('input')].filter(i=>i.value&&i.getBoundingClientRect().width>0).map(i=>i.value.slice(0,36)).join(' | ')`));
 await ev('document.activeElement.blur()'); await sleep(1000);
 console.log('SAVE '+await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Save Changes$/i.test(x.innerText.trim())&&x.getBoundingClientRect().width>0);if(!b)return 'NO';b.click();return 'ok@'+Math.round(b.getBoundingClientRect().top)})()`));
 await sleep(10000);
 console.log('PUB '+await ev(`(()=>{const b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()`));
 await sleep(14000);
 ws.close();process.exit(0)})();
