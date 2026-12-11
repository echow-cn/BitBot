const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 for(let i=0;i<8;i++){const l=await ev(`document.querySelectorAll('.js-preview-image img[src*="loading"]').length`);if(l==0)break;await sleep(3000)}
 console.log('READY '+await ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image img')].map(i=>i.src.slice(-24)))`));
 console.log('SAVE '+await ev(`(()=>{const b=[...document.querySelectorAll('input[type=submit]')].find(x=>/^Save$/i.test(x.value));if(!b)return 'NO';b.click();return 'ok'})()`));
 await sleep(14000);
 console.log('URL '+await ev('location.href'));
 console.log('MSG '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,400)`));
 ws.close();process.exit(0)})();
