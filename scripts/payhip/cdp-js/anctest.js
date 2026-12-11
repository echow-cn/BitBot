const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const u='https://payhip.com/WeeStore#page-section-collection';
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent(u),{method:'PUT'})).json();
 await sleep(12000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:null};
 console.log('scrollY '+await ev('Math.round(scrollY)'));
 console.log('collTop '+await ev(`(()=>{const e=document.getElementById('page-section-collection');return e?Math.round(e.getBoundingClientRect().top+scrollY):-1})()`));
 console.log('links '+await ev(`JSON.stringify([...document.querySelectorAll('nav a, header a')].map(a=>[(a.innerText||'').trim(),a.getAttribute('href')]).filter(x=>x[0]))`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
