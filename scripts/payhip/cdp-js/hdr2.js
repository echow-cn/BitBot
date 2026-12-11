const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('IFR '+await ev(`(()=>{const f=document.querySelector('.js-preview-iframe');const r=f.getBoundingClientRect();return JSON.stringify({x:r.left,y:r.top,w:r.width,h:r.height})})()`));
 console.log('HDR '+await ev(`(()=>{const d=document.querySelector('.js-preview-iframe').contentDocument;const h=d.querySelector('#header')||d.querySelector('header');if(!h)return 'none';const r=h.getBoundingClientRect();return JSON.stringify({x:r.left,y:r.top,w:r.width,h:r.height,txt:h.innerText.replace(/\\s+/g,' ').slice(0,60),html:h.outerHTML.slice(0,600)})})()`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
