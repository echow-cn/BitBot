const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 // verify product list
 await ev(`location.href='https://payhip.com/products'`);await sleep(8000);
 console.log('STATUS '+await ev(`[...document.querySelectorAll('tr,[class*=product]')].map(x=>x.innerText.replace(/\\s+/g,' ').trim()).filter(t=>/JzTcD|AXECD|oMmHk|ay7KG|joFw8|UxyYv/i.test(t)).slice(0,12).join(' || ')`));
 // open create
 await ev(`location.href='https://payhip.com/product/new'`);await sleep(9000);
 console.log('URL '+await ev('location.href'));
 console.log('FIELDS '+await ev(`[...document.querySelectorAll('input,select,textarea')].map(f=>f.tagName+'|'+f.type+'|'+f.name+'|'+(f.id||'')+'|'+(f.placeholder||'')).slice(0,60).join(' ~ ')`));
 console.log('TEXTS '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,2500)`));
 ws.close();process.exit(0)})();
