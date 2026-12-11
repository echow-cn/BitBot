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
 // click Change store style
 const clicked = await ev(`(()=>{const el=[...document.querySelectorAll('a,button,div,span')].find(e=>(e.innerText||'').trim()==='Change store style'); if(!el) return 'notfound'; el.click(); return 'clicked';})()`);
 await sleep(4000);
 const info=await ev(`JSON.stringify({
   clicked:${JSON.stringify(clicked)},
   modalText:(document.querySelector('.modal, [role=dialog]')||{}).innerText||'',
   text:document.body.innerText.slice(-2500),
   swatches:[...document.querySelectorAll('[class*=color],[class*=swatch],[style*=background-color]')].map(e=>e.className.slice(0,40)+'|'+(e.getAttribute('style')||'').slice(0,80)).slice(0,60)
 })`);
 fs.writeFileSync('C:\\Users\\We\\style1.json',info,'utf8');
 const s=await send('Page.captureScreenshot',{format:'png'});
 fs.writeFileSync('C:\\Users\\We\\style1.png',Buffer.from(s.data,'base64'));
 console.log('OK');process.exit(0);
})();
