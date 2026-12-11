const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const list=await (await fetch('http://127.0.0.1:9222/json/list')).json();
 const t=list.find(x=>/payhip\.com/.test(x.url))||list.find(x=>x.type==='page');
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let id=0;const pend=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m.result);pend.delete(m.id)}};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async e=>(await send('Runtime.evaluate',{returnByValue:true,awaitPromise:true,expression:e})).result.value;
 await send('Page.enable');await send('Runtime.enable');
 await send('Page.navigate',{url:'https://payhip.com/product/edit/'+process.argv[2]});
 await sleep(9000);
 const info=await ev(`JSON.stringify({
   url:location.href,
   iframes:[...document.querySelectorAll('iframe')].map(f=>f.className+'|'+(f.getAttribute('title')||'')),
   editables:[...document.querySelectorAll('[contenteditable]')].map(d=>d.tagName+'.'+d.className.slice(0,60)+' html='+d.innerHTML.slice(0,200)),
   btns:[...document.querySelectorAll('button')].map(b=>(b.innerText||'').trim().slice(0,25)).filter(Boolean).slice(0,60),
   textarea:[...document.querySelectorAll('textarea')].map(t=>t.name+'|'+t.id+'|len'+t.value.length),
   inputs:[...document.querySelectorAll('input')].map(i=>i.type+'|'+(i.name||'')+'|'+(i.id||'')+'|'+(i.placeholder||'')).slice(0,60),
   text:document.body.innerText.slice(0,1500)
 })`);
 fs.writeFileSync('C:\\Users\\We\\pe.json',info,'utf8');
 const s=await send('Page.captureScreenshot',{format:'png'});
 fs.writeFileSync('C:\\Users\\We\\pe.png',Buffer.from(s.data,'base64'));
 console.log('OK');process.exit(0);
})();
