const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const l=await (await fetch(BASE+'/json/list')).json();
 console.log('TABS='+l.filter(t=>t.type==='page').map(t=>t.url.slice(0,50)).join(' ; '));
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,80);return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 await sleep(20000);
 console.log('URL='+await ev("location.href.slice(0,90)"));
 console.log('TITLE='+await ev("document.title"));
 console.log('BODY='+await ev("(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,200)"));
 await send('Page.enable');
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
