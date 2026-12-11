const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result?String(r.result.result.value):'UNDEF'}catch(e){return 'EX2'}};
 for(let i=0;i<15;i++){await sleep(3000);const t=await ev("document.title||''");if(t&&t.indexOf('payhip')<0&&t.length>3)break}
 console.log('URL='+await ev("location.href"));
 console.log('TITLE='+await ev("document.title"));
 console.log('TXT='+await ev("(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,160)"));
 await send('Page.enable');await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
