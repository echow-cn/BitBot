const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 await ev(`location.href='https://payhip.com/b/uT2rY'`);await sleep(9000);
 console.log('FP '+await ev(`JSON.stringify({title:document.title,imgs:[...document.querySelectorAll('img')].map(i=>i.src).filter(s=>/o_1|photo|payhip.*png/i.test(s)).slice(0,4),price:(document.body.innerText.match(/\\$[0-9.]+/)||[''])[0],txt:document.body.innerText.replace(/\\s+/g,' ').slice(0,260)})`));
 await ev(`location.href='https://payhip.com/WeeStore'`);await sleep(9000);
 console.log('STORE '+await ev(`JSON.stringify({cards:[...document.querySelectorAll('a')].map(a=>a.href).filter(h=>/\\/b\\//.test(h)).slice(0,10),txt:document.body.innerText.replace(/\\s+/g,' ').slice(0,500)})`));
 ws.close();process.exit(0)})();
