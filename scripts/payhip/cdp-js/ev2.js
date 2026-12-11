const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const expr=Buffer.from(process.argv[2]||'', 'base64').toString('utf8');
 const match=process.argv[3]||'builder/public';
 const list=await (await fetch(BASE+'/json/list')).json();
 let pages=list.filter(t=>t.type==='page'&&(t.url||'').includes(match));
 if(process.argv[4]&&process.argv[4]!=='all')pages=pages.filter(t=>t.id.startsWith(process.argv[4]));
 console.log('CAND '+pages.length);
 for(const tab of pages){
  try{
   const ws=new WebSocket(tab.webSocketDebuggerUrl);let id=0,p={};
   ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
   const ok=await Promise.race([new Promise(r=>{ws.onopen=()=>r(true);ws.onerror=()=>r(false)}),new Promise(r=>setTimeout(()=>r(false),6000))]);
   if(!ok){console.log('SKIP '+tab.id);ws.close();continue}
   const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
   const out=await Promise.race([send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true}),new Promise(r=>setTimeout(()=>r('TIMEOUT'),10000))]);
   console.log('OK '+tab.id+' '+JSON.stringify(out&&out.result?out.result.value:out).slice(0,600));
   ws.close();
   break;
  }catch(e){console.log('ERR '+tab.id+' '+e.message)}
 }
 process.exit(0);
})();
