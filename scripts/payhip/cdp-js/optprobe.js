const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:null};
 await ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Inside the pack/i.test(e.innerText));s&&s.click()})()`);
 await sleep(3000);
 await ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[0];const c=g.querySelector('.js-panel-collapse');if(c&&!c.className.includes('in'))g.querySelector('.js-panel-heading').click()})()`);
 await sleep(1500);
 console.log('OPTS '+await ev(`JSON.stringify([...document.querySelectorAll('button,a,label,div')].filter(e=>e.offsetParent!==null&&e.getBoundingClientRect().left>0&&/^(Simple|2:3 Standard \\(Vertical\\)|Three|Overlay|Inset|Full)$/.test((e.innerText||'').trim())).map(e=>{const r=e.getBoundingClientRect();return {t:e.innerText.trim(),cls:(e.className||'').toString().slice(0,50),x:r.left|0,y:r.top|0,on:e.className.toString().includes('active')}}))`));
 console.log('SECT '+await ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[0];return (g.innerText||'').replace(/\\s+/g,' ').slice(0,400)})()`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
