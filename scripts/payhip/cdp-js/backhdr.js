const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 let n=0;
 for(;;){const sb=JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.js-sidebar-menu')].map(e=>e.dataset.type))`)||'[]');
  if(sb.includes('mainSections'))break;
  const b=JSON.parse(await ev(`(()=>{const x=[...document.querySelectorAll('button,a,div')].find(e=>/^\\s*Back\\s*$/.test(e.innerText||'')&&e.getBoundingClientRect().width>0);if(!x)return 'null';const r=x.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
  if(!b){console.log('NOBACK');break}
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(b.x),y:Math.round(b.y),button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(b.x),y:Math.round(b.y),button:'left',clickCount:1});
  await sleep(3500);if(++n>3)break;
  console.log('BACK'+n+' '+JSON.stringify(sb));
 }
 console.log('LIST '+await ev(`JSON.stringify([...document.querySelectorAll('.section.js-section')].map(e=>e.innerText.trim().slice(0,20)))`));
 console.log('CL '+await ev(`(()=>{const s=[...document.querySelectorAll('.section.js-section')].find(e=>/^\\s*Header/.test(e.innerText));if(!s)return 'NO';s.querySelector('.inner-wrapper').click();return 'ok'})()`));
 await sleep(4500);
 console.log('ST '+await ev(`JSON.stringify({sb:[...document.querySelectorAll('.js-sidebar-menu')].map(e=>e.dataset.type),hs:document.body.innerText.indexOf('Header Section'),tabs:[...document.querySelectorAll('.js-horizontal-tab-link')].map(x=>x.innerText.trim().slice(0,20))})`));
 ws.close();process.exit(0)})();
