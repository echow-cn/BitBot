const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/products'),{method:'PUT'})).json();
 await sleep(12000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:null};
 console.log('TITLE '+await ev('document.title'));
 console.log('TXT '+await ev(`document.body.innerText.replace(/\\n+/g,' | ').slice(0,700)`));
 console.log('TABS '+await ev(`JSON.stringify([...document.querySelectorAll('a,button')].filter(e=>e.offsetParent!==null).map(e=>(e.innerText||'').trim()).filter(t=>t&&t.length<25).slice(0,25))`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
