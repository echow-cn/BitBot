const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX'}};
 await ev("window.scrollTo(0,document.body.scrollHeight)");await sleep(3500);await ev("window.scrollTo(0,0)");await sleep(1000);
 console.log('GAL::'+await ev("[].map.call(document.querySelectorAll('img'),function(i){var s=i.getAttribute('src')||'';return s.slice(-22)}).slice(0,10).join(' | ')"));
 console.log('NAV::'+await ev("[].map.call(document.querySelectorAll('header a'),function(a){return (a.innerText||'').trim().slice(0,14)+'=>'+(a.getAttribute('href')||'').replace('https://payhip.com','')}).filter(function(v){return v!==' =>'}).join(' | ')"));
 for(const u of ['https://payhip.com/WeeStore/contact','https://payhip.com/WeeStore/collection/all']){
  await ev(`location.href='${u}'`);await sleep(7000);
  console.log(u.split('/').pop()+'::'+await ev("(function(){var t=(document.body.innerText||'').replace(/\\s+/g,' ');var n=document.querySelectorAll('a[href*=\"/b/\"]').length;return 'items='+n+' | '+t.slice(0,110)})()"));
 }
 await ev("location.href='https://payhip.com/b/JzTcD'");await sleep(7000);
 console.log('FREE::'+await ev("(function(){var t=(document.body.innerText||'').replace(/\\s+/g,' ');var e=document.querySelector('input[type=email]');return 'email='+(e?'YES':'NO')+' | '+(t.match(/Download Now|Free Download|Free/g)||[]).slice(0,3).join(',')})()"));
 console.log('POLICY::'+await ev("(function(){var t=(document.body.innerText||'').replace(/\\s+/g,' ');return ['refund','Refund','terms','Terms','privacy','Privacy'].map(function(k){return k+'='+(t.indexOf(k)>=0?'Y':'N')}).join(' ')})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
