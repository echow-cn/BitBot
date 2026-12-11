const http=require('http'),fs=require('fs');
function get(u){return new Promise(r=>http.get(u,res=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>r(d))}));}
async function tab(match){
 const list=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=list.find(x=>x.type==='page'&&match.test(x.url||''));
 if(!t)throw new Error('NO_TAB');
 const ws=new WebSocket(t.webSocketDebuggerUrl);
 let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 return {ws,send,tab:t,close:()=>ws.close()};
}
async function evalJs(c,expr){
 const r=await c.send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
 if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,300);
 return r.result&&r.result.value;
}
module.exports={tab,evalJs,get};
