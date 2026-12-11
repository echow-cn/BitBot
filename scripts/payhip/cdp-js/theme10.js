const {get}=require('./cdp.js');
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';return r.result&&r.result.value};
 res({ws,send,ev});});}
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const tabs=l.filter(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const w=await conn(tabs[tabs.length-1].webSocketDebuggerUrl);
 await w.send('Page.navigate',{url:'https://payhip.com/builder/public'});
 await new Promise(r=>setTimeout(r,7000));
 console.log('LEFT',await w.ev(`(()=>{const els=[...document.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return e.children.length===0&&(e.innerText||'').trim()&&r.x>=0&&r.x<220&&r.y>40});return JSON.stringify(els.map(e=>e.innerText.trim()).slice(0,60))})()`));
 console.log('GEAR',await w.ev(`JSON.stringify([...document.querySelectorAll('i,svg,button,a')].filter(e=>e.offsetParent&&/gear|cog|setting|paint|palette/i.test((e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)||'')+(e.getAttribute('href')||'')+(e.getAttribute('aria-label')||'')).map(e=>e.tagName+':'+((e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)||'')+':'+(e.getAttribute('aria-label')||'')).slice(0,15))`));
 w.ws.close();})();
