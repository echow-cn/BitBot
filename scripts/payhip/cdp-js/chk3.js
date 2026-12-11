const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const u=process.argv[2];const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent(u),{method:'PUT'})).json();
 await sleep(9000);const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('A '+await ev(`JSON.stringify([...document.querySelectorAll('a')].filter(x=>/packs|free pack/i.test(x.innerText)).map(x=>x.innerText.trim()+' -> '+x.getAttribute('href')))`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
