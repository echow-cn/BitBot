const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function connect(){
 const list=await (await fetch('http://127.0.0.1:9222/json/list')).json();
 const t=list.find(x=>x.type==='page'&&x.url.includes('builder/public'));
 if(!t)throw new Error('no builder tab');
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let id=0;const pend=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m.result);pend.delete(m.id)}};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async e=>{const r=await send('Runtime.evaluate',{returnByValue:true,awaitPromise:true,expression:e});return r&&r.result?r.result.value:null};
 await send('Page.enable');return {send,ev,ws};
}
module.exports={connect,sleep};
