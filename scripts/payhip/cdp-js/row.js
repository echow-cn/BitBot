const BASE='http://127.0.0.1:9222';
(async()=>{const EXPR=`(()=>{const els=[...document.querySelectorAll('*')].filter(e=>(e.innerText||'').trim().startsWith('Inside the pack')&&e.children.length<4);const e=els[els.length-1];if(!e)return 'NO';return e.parentElement.parentElement.parentElement.outerHTML.slice(0,900)})()`;
 const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const r=await send('Runtime.evaluate',{expression:EXPR,returnByValue:true});
 console.log('H '+(r.result&&r.result.result?r.result.result.value:'ERR'));
 ws.close();process.exit(0)})();
