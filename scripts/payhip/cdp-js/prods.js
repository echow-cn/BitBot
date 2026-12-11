const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 const t=list.find(z=>z.type==='page'&&/payhip.com\/dashboard/.test(z.url))||list.filter(z=>z.type==='page'&&/payhip/.test(z.url)).pop();
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 console.log('CLK '+await ev(`(()=>{const a=[...document.querySelectorAll('a,li')].find(x=>/^Products$/i.test(x.innerText.trim()));if(!a)return 'NO';a.click();return 'ok'})()`));
 await sleep(5000);
 console.log('URL '+await ev('location.href'));
 console.log('B '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,400)`));
 console.log('LINKS '+await ev(`JSON.stringify([...document.querySelectorAll('a')].filter(a=>/product/i.test(a.href)&&a.getBoundingClientRect().width>0).map(a=>[a.innerText.trim().slice(0,16),a.href.slice(0,100)]).slice(0,12))`));
 ws.close();process.exit(0)})();
