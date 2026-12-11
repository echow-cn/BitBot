const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 for(const u of ['https://payhip.com/pages','https://payhip.com/settings/account']){
  const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent(u),{method:'PUT'})).json();
  await sleep(13000);
  const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
  await new Promise(r=>ws.onopen=r);
  const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
  const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX'}};
  console.log('=== '+u);
  console.log('T='+await ev("(document.title||'').slice(0,40)"));
  console.log('BODY='+await ev("(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,260)"));
  console.log('BTNS='+await ev("[].map.call(document.querySelectorAll('a,button,input[type=submit]'),function(x){var t=((x.innerText||x.value||'')+'').replace(/\\s+/g,' ').trim().slice(0,22);var h=x.getAttribute('href')||'';if(!t)return null;return t+(h?'<'+h.replace('https://payhip.com','')+'>':'')}).filter(function(v){return v}).slice(0,22).join(' || ')"));
  await fetch(BASE+'/json/close/'+nt.id);ws.close();
 }
 process.exit(0)})();
