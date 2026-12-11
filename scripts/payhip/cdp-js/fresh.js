const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const l=await (await fetch(BASE+'/json/list')).json();
 for(const z of l.filter(x=>x.type==='page')){try{await fetch(BASE+'/json/close/'+z.id)}catch(e){}}
 await sleep(4000);
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/product/edit/uT2rY'),{method:'PUT'})).json();
 console.log('NEW='+(nt.id||'none'));
 await sleep(16000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const r1=await send('Runtime.enable');console.log('REN='+JSON.stringify(r1).slice(0,80));
 const r2=await send('Runtime.evaluate',{expression:'document.title',returnByValue:true});console.log('RT='+JSON.stringify(r2).slice(0,160));
 const r3=await send('Page.enable');console.log('PEN='+JSON.stringify(r3).slice(0,60));
 ws.close();process.exit(0)})();
