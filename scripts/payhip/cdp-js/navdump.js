const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 if(!t){console.log('NOTAB');process.exit(0)}
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(x),y:Math.round(y)});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1})};
 const rc=async js=>JSON.parse(await ev(`(()=>{const e=${js};if(!e)return 'null';e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 await ev(`(()=>{const m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){const b=[...m.querySelectorAll('button,a')].find(x=>/Continue editing/i.test(x.innerText));if(b)b.click()}return 1})()`);await sleep(2500);
 if((await ev(`document.querySelectorAll('.section.js-section').length`))===0){await ev('location.reload()');await sleep(23000)}
 await ev(`(()=>{const s=[...document.querySelectorAll('.section.js-section')].find(e=>/^\\s*Header/.test(e.innerText));if(s)s.querySelector('.inner-wrapper').click();return 1})()`);await sleep(4500);
 let b=await rc(`[...document.querySelectorAll('.js-horizontal-tab-link')].find(x=>/Navigation Links/.test(x.innerText))`);await clk(b.x,b.y);await sleep(2500);
 console.log('PANE '+await ev(`(()=>{const p=document.querySelector('[data-horizontal-tab-id="horizontal-tab-navigation-menu"]');return p?p.innerText.replace(/\\s+/g,' ').slice(0,150):'NO'})()`));
 b=await rc(`[...document.querySelectorAll('button')].find(x=>/Edit Navigation Link/i.test(x.innerText)&&x.getBoundingClientRect().width>0)`);console.log('ED '+JSON.stringify(b));if(b){await clk(b.x,b.y);await sleep(3000)}
 console.log('MODAL '+await ev(`(()=>{const m=[...document.querySelectorAll('.modal')].find(x=>x.getBoundingClientRect().width>0);return m?m.innerText.replace(/\\s+/g,' ').slice(0,220):'NO'})()`));
 console.log('ITEMS '+await ev(`JSON.stringify([...document.querySelectorAll('.js-navigation-menu-item')].map(e=>{const r=e.getBoundingClientRect();return [e.innerText.trim().slice(0,24),Math.round(r.left),Math.round(r.top),Math.round(r.width)]}))`));
 ws.close();process.exit(0)})();
