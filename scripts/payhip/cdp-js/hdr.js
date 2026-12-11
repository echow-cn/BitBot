const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(14000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('FRAMES '+await ev(`JSON.stringify([...document.querySelectorAll('iframe')].map(f=>({id:f.id,cls:f.className,src:f.src.slice(0,60)})))`));
 console.log('CANVAS '+await ev(`(()=>{const c=document.querySelector('.js-canvas, [class*=canvas], [class*=preview]');return c?c.id+'|'+c.className:'none'})()`));
 console.log('HEADERHTML '+await ev(`(()=>{const h=document.querySelector('#header, .js-header, [class*=header-section]');return h?h.outerHTML.slice(0,1200):'none'})()`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
