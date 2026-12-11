const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?https://payhip.com/WeeStore',{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 await sleep(9000);
 console.log('GAL '+await ev(`(()=>{const imgs=[...document.querySelectorAll('img')].filter(i=>/store\\/|product|gallery/i.test(i.src)&&i.getBoundingClientRect().width>150);return JSON.stringify(imgs.slice(0,8).map(i=>{const r=i.getBoundingClientRect();return [Math.round(r.width)+'x'+Math.round(r.height),i.src.slice(0,80)]}))})()`));
 console.log('CAP '+await ev(`(()=>{const caps=[...document.querySelectorAll('*')].filter(e=>e.children.length===0&&/Preview|Inside the pack|Sampler|160/i.test(e.innerText||'')&&e.getBoundingClientRect().height>0&&e.getBoundingClientRect().width<600);return JSON.stringify(caps.slice(0,10).map(e=>{const r=e.getBoundingClientRect();return [e.innerText.trim().slice(0,40),Math.round(r.left),Math.round(r.top),Math.round(r.width)]}))})()`));
 await send('Page.close');ws.close();process.exit(0)})();
