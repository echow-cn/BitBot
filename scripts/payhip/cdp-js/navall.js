const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(x),y:Math.round(y)});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1})};
 const rc=async js=>JSON.parse(await ev(`(()=>{const e=${js};if(!e)return 'null';e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2,w:r.width})})()`)||'null');
 await ev(`(()=>{const m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){const b=[...m.querySelectorAll('button,a')].find(x=>/Continue editing/i.test(x.innerText));if(b)b.click()}return 1})()`);await sleep(2500);
 if((await ev(`document.querySelectorAll('.section.js-section').length`))===0){await ev('location.reload()');await sleep(22000)}
 await ev(`(()=>{const s=[...document.querySelectorAll('.section.js-section')].find(e=>/^\\s*Header/.test(e.innerText));if(s)s.querySelector('.inner-wrapper').click();return 1})()`);await sleep(4500);
 console.log('HS '+await ev(`document.body.innerText.indexOf('Header Section')`));
 let b=await rc(`[...document.querySelectorAll('.js-horizontal-tab-link')].find(x=>/Navigation Links/.test(x.innerText))`);console.log('TAB '+JSON.stringify(b));await clk(b.x,b.y);await sleep(2500);
 b=await rc(`[...document.querySelectorAll('button,a')].find(x=>/Edit Navigation Link/i.test(x.innerText)&&x.getBoundingClientRect().width>0)`);console.log('ED '+JSON.stringify(b));await clk(b.x,b.y);await sleep(2500);
 console.log('TXT '+await ev(`JSON.stringify([...document.querySelectorAll('button,a,div')].filter(e=>e.getBoundingClientRect().width>0&&/Add Link|Add Navigation Link|Save|Cancel/.test(e.innerText)&&e.innerText.length<40).map(e=>{const r=e.getBoundingClientRect();return [e.tagName,e.innerText.trim(),Math.round(r.left),Math.round(r.top)]}))`));
 ws.close();process.exit(0)})();
