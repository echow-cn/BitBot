const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const dbl=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(250);for(const cc of [1,2]){await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:cc});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:cc});await sleep(250)}await sleep(6000)};
 await dbl(150,167);
 console.log('B '+(await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,120)')));
 console.log('TABS '+await ev(`JSON.stringify([...document.querySelectorAll('a,[role=tab],.js-horizontal-tab-link')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.innerText.trim()).filter(Boolean).slice(0,12))`));
 const nb=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('.js-navigation-menu-picker-component .js-edit-mode, .js-show-navigation-menu')].find(x=>x.getBoundingClientRect().width>0);if(!e)return 'null';const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2,t:e.className})})()`)||'null');
 console.log('NAVBTN '+JSON.stringify(nb));
 if(nb){await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(nb.x),y:Math.round(nb.y)});await sleep(300);await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(nb.x),y:Math.round(nb.y),button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(nb.x),y:Math.round(nb.y),button:'left',clickCount:1});await sleep(4000)}
 console.log('PANEL '+await ev(`JSON.stringify([...document.querySelectorAll('input,select,button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>-1}).map(e=>e.tagName+':'+(e.value||e.innerText||'').trim().slice(0,22)+'@'+Math.round(e.getBoundingClientRect().left)+','+Math.round(e.getBoundingClientRect().top)).slice(0,25))`));
 ws.close();process.exit(0)})();
