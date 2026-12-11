const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?https://payhip.com/dashboard',{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 await sleep(9000);
 await ev(`(()=>{const a=[...document.querySelectorAll('a')].find(x=>/Marketing/i.test(x.innerText.trim())&&x.getBoundingClientRect().width>0);if(a)a.click();return 1})()`);
 await sleep(4000);
 console.log('M '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,300)`));
 console.log('D '+await ev(`JSON.stringify([...document.querySelectorAll('a')].filter(a=>/discount|coupon/i.test(a.href)).map(a=>[a.innerText.trim().slice(0,20),a.href]).slice(0,8))`));
 ws.close();process.exit(0)})();
