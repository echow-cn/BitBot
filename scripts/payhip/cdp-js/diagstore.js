const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/store'),{method:'PUT'})).json();
 await sleep(13000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX'}};
 console.log('T='+await ev("(document.title||'').slice(0,40)"));
 console.log('BODY='+await ev("(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,600)"));
 console.log('LINKS='+await ev("[].map.call(document.querySelectorAll('a[href]'),function(a){var h=a.getAttribute('href')||'';var t=(a.innerText||'').replace(/\\s+/g,' ').trim().slice(0,20);return h.replace('https://payhip.com','')+' :: '+t}).filter(function(v){return /store|page|polic|term|refund|privacy|navig/i.test(v)}).slice(0,20).join(' || ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
