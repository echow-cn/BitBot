const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 await sleep(6000);
 console.log('BT '+await ev(`[...document.querySelectorAll('button[type=submit]')].map(b=>'['+b.innerText.trim()+']vis='+(b.offsetParent!==null)).join(' | ')`));
 console.log('SAVE '+await ev(`(()=>{const b=[...document.querySelectorAll('button[type=submit]')].find(x=>/^Save$/i.test(x.innerText.trim()));if(!b)return 'NO';b.click();return 'clicked'})()`));
 await sleep(15000);
 console.log('URL2 '+await ev('location.href'));
 console.log('MSG2 '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,300)`));
 ws.close();process.exit(0)})();
