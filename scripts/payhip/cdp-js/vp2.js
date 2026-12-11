const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore?r='+Date.now()),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 console.log('H1='+await ev("(document.querySelector('h1')||{}).innerText||'NO'"));
 console.log('TXT='+await ev("document.body.innerText.replace(/[\\r\\n\\t]+/g,' | ').slice(0,600)"));
 console.log('GAL='+await ev("document.body.innerText.indexOf('Inside the pack')"));
 console.log('LINKS='+await ev("[].map.call(document.querySelectorAll('a.btn,a[class*=button]'),function(a){return (a.innerText||'').replace(/\\s+/g,' ').trim().slice(0,26)+'->'+(a.getAttribute('href')||'')}).slice(0,6).join(' | ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
