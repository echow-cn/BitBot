const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:null};
 await ev(`(()=>{const b=[...document.querySelectorAll('*')].find(e=>e.children.length===0&&(e.innerText||'').trim()==='Header');b&&b.click();return 1})()`);
 await sleep(6000);
 console.log('ROWS '+await ev(`(()=>{const ls=[...document.querySelectorAll('.js-group-item')];return JSON.stringify(ls.map(g=>({cls:g.className.slice(0,60),txt:(g.innerText||'').replace(/\\s+/g,' ').slice(0,60)})))})()`));
 const r=JSON.parse(await ev(`(()=>{const gs=[...document.querySelectorAll('.js-group-item')];const g=gs.find(x=>/Navigation Links/.test(x.innerText));if(!g)return 'null';const r=g.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+18})})()`)||'null');
 console.log('pos '+JSON.stringify(r));
 if(r){const click=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(x),y:Math.round(y)});await sleep(200);await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});};
  await click(r.x,r.y);await sleep(3000);
  console.log('PANEL '+await ev(`(()=>{const gs=[...document.querySelectorAll('.js-group-item')];const g=gs.find(x=>/Navigation Links/.test(x.innerText));return g?g.className+' :: '+g.innerText.replace(/\\s+/g,' ').slice(0,300):'none'})()`));
  console.log('HTML '+await ev(`(()=>{const gs=[...document.querySelectorAll('.js-group-item')];const g=gs.find(x=>/Navigation Links/.test(x.innerText));return g?g.innerHTML.replace(/\\s+/g,' ').slice(0,1500):'none'})()`));
 }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
