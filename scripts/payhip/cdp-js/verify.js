const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
 await sleep(14000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX'}};
 console.log('HOME::'+await ev("(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,1400)"));
 for(const c of ['JzTcD','UxyYv','joFw8','ay7KG','oMmHk','AXECD','uT2rY']){
  await ev(`location.href='https://payhip.com/b/${c}'`);await sleep(6000);
  console.log('P_'+c+'::'+await ev("(function(){var e=[...document.querySelectorAll('button,a,input[type=submit]')].map(function(x){return (x.innerText||x.value||'').trim()}).filter(function(t){return /add to cart|buy now|download|get it|unavailable|not found|pay/i.test(t)}).slice(0,3).join('/');return (document.title||'').slice(0,45)+' | '+(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,90)+' | '+e})()"));
 }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
