const {get}=require('./cdp.js');
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=l.find(x=>x.type==='page'&&/builder\/public/.test(x.url));
 if(!t){console.log('no tab');return;}
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC '+JSON.stringify(r.exceptionDetails).slice(0,200); return r.result&&r.result.value};
 console.log('TAB',await ev('location.pathname'));
 console.log('MODAL',await ev(`(()=>{const m=[...document.querySelectorAll('.modal,.dialog,[class*=modal]')].filter(e=>e.offsetParent);if(!m.length)return 'none';return m[0].innerText.replace(/\\s+/g,' ').slice(0,500)})()`));
 console.log('COLORINPUTS',await ev(`JSON.stringify([...document.querySelectorAll('input')].filter(e=>e.offsetParent&&(e.type==='color'||/color/i.test(e.name+e.id+e.className))).map(e=>({v:e.value,n:e.name,i:e.id})))`));
 console.log('NAV',await ev(`JSON.stringify([...document.querySelectorAll('a')].filter(e=>e.offsetParent&&/builder/.test(e.getAttribute('href')||'')).map(e=>e.innerText.trim()+' -> '+e.getAttribute('href')).slice(0,20))`));
 ws.close();})();
