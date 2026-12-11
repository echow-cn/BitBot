const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?https://payhip.com/WeeStore',{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 await sleep(8000);
 await ev('window.scrollTo(0,2300);1');await sleep(3500);
 console.log('G '+await ev(`(()=>{const im=[...document.querySelectorAll('img')].filter(i=>{const r=i.getBoundingClientRect();return r.width>250&&r.width<400&&r.top>50&&r.top<700});if(!im.length)return 'NO';const p=im[0].closest('div').parentElement;return JSON.stringify({n:im.length,txt:p.innerText.replace(/\\s+/g,' ').slice(0,200),src:im.map(i=>i.currentSrc.slice(-30))})})()`));
 console.log('POS '+await ev(`JSON.stringify([...document.querySelectorAll('img')].filter(i=>{const r=i.getBoundingClientRect();return r.width>250&&r.width<400}).map(i=>{const r=i.getBoundingClientRect();return [Math.round(r.width)+'x'+Math.round(r.height),Math.round(r.top),!!i.currentSrc]}))`));
 await send('Page.close');ws.close();process.exit(0)})();
