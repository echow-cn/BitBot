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
 const clickTab=async(name)=>w.ev(`(()=>{const t=[...document.querySelectorAll('a')].filter(e=>e.offsetParent&&e.innerText.trim()==='${name}'&&/js-tab/.test(e.className));if(!t[0])return 'nf';t[0].click();return 'ok'})()`);
 console.log('COLORS',await clickTab('Colors'));
 await new Promise(r=>setTimeout(r,2500));
 console.log('TXT',await w.ev(`(()=>{const p=[...document.querySelectorAll('.panel,[class*=panel],div')].filter(e=>e.offsetParent&&/Accent|Background|Text Color/i.test(e.innerText||'')&&(e.innerText||'').length<400);return p.length?p[p.length-1].innerText.replace(/\\s+/g,' '):'none'})()`));
 console.log('INPUTS',await w.ev(`JSON.stringify([...document.querySelectorAll('input')].filter(e=>e.offsetParent&&e.value&&/^#|rgb/.test(e.value)).map(e=>e.name+':'+e.id+':'+e.value))`));
 w.ws.close();})();
