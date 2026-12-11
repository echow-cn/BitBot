const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?https://payhip.com/WeeStore',{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 await sleep(9000);
 console.log('CARDS '+await ev(`JSON.stringify([...document.querySelectorAll('a')].filter(a=>/\\/b\\//.test(a.href)).map(a=>{const i=a.querySelector('img');if(!i)return null;const r=i.getBoundingClientRect();return [a.href.split('/b/')[1],Math.round(r.width)+'x'+Math.round(r.height),i.naturalWidth+'x'+i.naturalHeight,i.src.slice(-32)]}).filter(Boolean))`));
 await send('Page.close');ws.close();process.exit(0)})();
