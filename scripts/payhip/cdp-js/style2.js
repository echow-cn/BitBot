const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const list=await (await fetch('http://127.0.0.1:9222/json/list')).json();
 const t=list.find(x=>/payhip\.com/.test(x.url))||list.find(x=>x.type==='page');
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let id=0;const pend=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m.result);pend.delete(m.id)}};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async e=>(await send('Runtime.evaluate',{returnByValue:true,awaitPromise:true,expression:e})).result.value;
 await send('Page.enable');await send('Runtime.enable');
 await send('Page.navigate',{url:'https://payhip.com/builder/public'});
 await sleep(10000);
 await ev(`(()=>{const b=[...document.querySelectorAll('.swal2-confirm,.swal2-cancel,button')].find(e=>/Continue editing/i.test(e.innerText||'')); ... 0})()`);
 const r1 = await ev(`(()=>{const b=[...document.querySelectorAll('.swal2-confirm,.swal2-cancel,button,a')].find(e=>/Continue editing/i.test(e.innerText||''));if(b){b.click();return 'dismissed'}return 'nomodal'})()`);
 await sleep(2500);
 const r2 = await ev(`(()=>{const el=[...document.querySelectorAll('a,button,div,span')].filter(e=>(e.innerText||'').trim()==='Change store style').pop(); if(!el) return 'notfound'; el.click(); return 'clicked';})()`);
 await sleep(4500);
 const info=await ev(`JSON.stringify({
   r1:${JSON.stringify(r1)},r2:${JSON.stringify(r2)},
   panels:[...document.querySelectorAll('[class*=panel],[class*=color-scheme]')].map(e=>e.className.slice(0,60)+' :: '+(e.innerText||'').replace(/\\s+/g,' ').slice(0,300)).slice(0,20),
   text:document.body.innerText.slice(-1800)
 })`);
 fs.writeFileSync('C:\\Users\\We\\style2.json',info,'utf8');
 const s=await send('Page.captureScreenshot',{format:'png'});
 fs.writeFileSync('C:\\Users\\We\\style2.png',Buffer.from(s.data,'base64'));
 console.log('OK');process.exit(0);
})();
