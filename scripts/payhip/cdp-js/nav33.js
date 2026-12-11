const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y,c=1)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(150);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:c});await sleep(80);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:c});await sleep(2200)};
 const h=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('.section.js-section')].find(x=>/^Header/.test(x.innerText.trim()));const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`));
 for(let k=1;k<=3;k++){await clk(Math.round(h.x),Math.round(h.y),k);
  const b=await ev('document.body.innerText');
  console.log('TRY'+k+' '+(/Header Section/.test(b)?'OK':'no')+' '+b.replace(/\s+/g,' ').slice(0,45));
  if(/Header Section/.test(b))break;}
 const tab=JSON.parse(await ev(`(()=>{const e=document.querySelector('.js-horizontal-tab-link[data-horizontal-tab-id="horizontal-tab-navigation-menu"]');if(!e)return 'null';const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 console.log('TAB '+JSON.stringify(tab));
 if(tab){await clk(Math.round(tab.x),Math.round(tab.y));
  for(let i=0;i<6;i++){const e=JSON.parse(await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Edit Navigation Link/.test(x.innerText)&&x.getBoundingClientRect().width>0);if(!b)return 'null';const r=b.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null'); if(e){console.log('EDIT '+JSON.stringify(e));await clk(Math.round(e.x),Math.round(e.y));console.log('MODAL '+await ev(`JSON.stringify([...document.querySelectorAll('.navigation-menu-item')].map(x=>JSON.parse(x.getAttribute('data-item-json')).name))`));break}
   await sleep(1500);}}
 ws.close();process.exit(0)})();
