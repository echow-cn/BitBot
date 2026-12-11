const {get}=require('./cdp.js');
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC '+JSON.stringify(r.exceptionDetails).slice(0,200);return r.result&&r.result.value};
 res({ws,send,ev});});}
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const tabs=l.filter(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const w=await conn(tabs[tabs.length-1].webSocketDebuggerUrl);
 console.log('TEXT',await w.ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,300)`));
 console.log(await w.ev(`(()=>{const t=[...document.querySelectorAll('a,li')].filter(e=>/^Advanced$/i.test((e.innerText||'').trim()));if(!t.length)return 'nf';t[0].click();return 'ok'})()`));
 await new Promise(r=>setTimeout(r,3000));
 console.log('ADV',await w.ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,600)`));
 console.log('TA',await w.ev(`JSON.stringify([...document.querySelectorAll('textarea,[contenteditable=true]')].filter(e=>e.offsetParent).map(e=>e.tagName+':'+e.name+':'+(e.value||e.innerText||'').slice(0,60)))`));
 w.ws.close();})();
