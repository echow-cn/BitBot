const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y,c)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:c});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:c})};
 // click HOME PAGE heading text
 const hp=JSON.parse(await ev(`(()=>{const e=document.querySelector('.js-menu-heading-wrapper');if(!e)return 'null';const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2,t:e.innerText.trim().slice(0,30)})})()`)||'null');
 console.log('HP '+JSON.stringify(hp)); if(hp){await clk(Math.round(hp.x),Math.round(hp.y),1);await sleep(4000)}
 console.log('BODY '+await ev('document.body.innerText.replace(/\\s+/g," ").slice(0,200)'));
 console.log('MENUS '+await ev(`JSON.stringify([...document.querySelectorAll('.js-menu-heading-wrapper,[class*=menu-heading]')].map(e=>e.innerText.trim().slice(0,30)+'@'+Math.round(e.getBoundingClientRect().top)))`));
 ws.close();process.exit(0)})();
