const {get}=require('./cdp.js');
async function navAndEval(url,expr,wait=8000){
 const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=l.find(x=>x.type==='page'&&/payhip\.com/.test(x.url)&&!/builder/.test(x.url));
 if(!t){console.log('no tab');return;}
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.value};
 if(url){await send('Page.navigate',{url});await new Promise(r=>setTimeout(r,wait));}
 console.log(await ev(expr));
 ws.close();
 return {send,ev,ws};
}
module.exports={navAndEval};
if(require.main===module){navAndEval(process.argv[2],process.argv[3]||`document.title`);}
