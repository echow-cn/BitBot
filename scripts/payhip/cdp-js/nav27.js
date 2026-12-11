const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.id==='1212B3C884C852BB938AF8876A885C9B');
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('BTNS '+await ev(`JSON.stringify([...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0).map(b=>(b.innerText||b.className).trim().slice(0,20)+'@'+Math.round(b.getBoundingClientRect().left)+','+Math.round(b.getBoundingClientRect().top)).slice(0,40))`));
 console.log('FORM '+await ev(`(()=>{const i=document.querySelector('.js-navigation-menu-item-name-input');if(!i)return 'NO';const r=i.getBoundingClientRect();const par=i.closest('.modal,.panel,.navigation-menu-panel')||i.parentElement.parentElement.parentElement;return JSON.stringify({i:[Math.round(r.left),Math.round(r.top),Math.round(r.width)],par:par.className.slice(0,60),txt:par.innerText.replace(/\\s+/g,' ').slice(-160)})})()`));
 ws.close();process.exit(0)})();
