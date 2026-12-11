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
 console.log(await w.ev(`(()=>{const h=document.documentElement.outerHTML;const m=h.match(/.{200}(minicolors|spectrum|colorpicker|data-color|js-color).{400}/);return m?m[0].replace(/\\s+/g,' '):'nomatch'})()`));
 console.log(await w.ev(`(()=>{const els=[...document.querySelectorAll('[class*=color]')].filter(e=>e.offsetParent).slice(0,12).map(e=>e.tagName+'.'+e.className+'|'+(e.getAttribute('style')||'').slice(0,40)+'|'+(e.value||''));return JSON.stringify(els)})()`));
 w.ws.close();})();
