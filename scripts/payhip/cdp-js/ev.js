const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const expr=Buffer.from(process.argv[2]||'', 'base64').toString('utf8');
 const match=process.argv[3]||'payhip.com';
 const list=await (await fetch(BASE+'/json/list')).json();
 const pages=list.filter(t=>t.type==='page'&&(t.url||'').includes(match));
 if(!pages.length){console.log('NOTAB');process.exit(0)}
 const tab=pages[0];
 console.log('TAB '+tab.url.slice(0,70));
 const ws=new WebSocket(tab.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
 console.log('RAW '+JSON.stringify(r).slice(0,400));
 ws.close();process.exit(0);
})();
