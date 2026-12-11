const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore/collection/all'),{method:'PUT'})).json();
 await sleep(16000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX'}};
 await ev("window.scrollTo(0,document.body.scrollHeight)");await sleep(3000);await ev("window.scrollTo(0,0)");await sleep(1000);
 console.log('TITLE='+await ev("(document.title||'').slice(0,50)"));
 console.log('CARDS='+await ev("[].map.call(document.querySelectorAll('a[href*=\"/b/\"]'),function(a){return (a.innerText||'').replace(/\\s+/g,' ').slice(0,34)}).filter(function(v){return v}).slice(0,12).join(' ## ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
