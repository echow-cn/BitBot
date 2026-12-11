const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?https://payhip.com/WeeStore',{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 await sleep(9000);
 console.log('IM '+await ev(`JSON.stringify([...document.querySelectorAll('img')].filter(i=>i.getBoundingClientRect().width>150&&i.getBoundingClientRect().top>500).map(i=>{const r=i.getBoundingClientRect();const a=i.closest('a');return [Math.round(r.width)+'x'+Math.round(r.height),i.naturalWidth+'x'+i.naturalHeight,a?a.getAttribute('href'):'-',i.src.slice(-34)]}))`));
 await send('Page.close');ws.close();process.exit(0)})();
