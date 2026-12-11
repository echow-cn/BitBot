const {get}=require('./cdp.js');
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=l.find(x=>x.type==='page'&&x.url.includes('payhip.com/settings'));
 if(!t){console.log('no tab');return;}
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r.result&&r.result.value};
 for(let i=0;i<4;i++){await new Promise(r=>setTimeout(r,7000));console.log(i,await ev(`document.title+' | '+(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,120)`));}
 ws.close();})();
