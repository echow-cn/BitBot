const {get}=require('./cdp.js');
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=l.find(x=>x.type==='page'&&/payhip\.com/.test(x.url)&&!/builder/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});if(r.exceptionDetails)return 'EXC '+r.exceptionDetails.text; return r.result&&r.result.value};
 for(const u of ['https://payhip.com/b/UxyYv','https://payhip.com/WeeStore']){
  await send('Page.navigate',{url:u+'?t='+Date.now()});await new Promise(r=>setTimeout(r,8000));
  console.log(u, await ev(`JSON.stringify([...document.querySelectorAll('img')].map(i=>(i.currentSrc||i.src).slice(-40)+' '+i.naturalWidth+'x'+i.naturalHeight).filter(s=>s.includes('o_1k8r')).slice(0,5))`));
 }
 ws.close();})();
