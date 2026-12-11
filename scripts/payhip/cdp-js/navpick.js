const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('PRE '+await ev(`(()=>{const p=document.querySelector('.navigation-menu-picker');if(!p)return 'NO';const r=p.getBoundingClientRect();return JSON.stringify({cls:p.className.slice(0,60),w:Math.round(r.width),h:Math.round(r.height),ol:getComputedStyle(p).opacity,v:getComputedStyle(p).visibility,t:p.innerText.replace(/\\s+/g,' ').slice(0,200)})})()`));
 console.log('ALLPICK '+await ev(`JSON.stringify([...document.querySelectorAll('[class*=navigation-menu]')].filter(e=>e.getBoundingClientRect().height>0||e.className.includes('picker')).map(e=>[e.tagName,e.className.slice(0,60),Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().height)]).slice(0,15))`));
 ws.close();process.exit(0)})();
