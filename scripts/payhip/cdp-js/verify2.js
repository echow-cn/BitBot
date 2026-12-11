const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX'}};
 console.log('H1::'+await ev("(document.querySelector('h1')||{}).innerText||'NONE'"));
 console.log('CTA::'+await ev("[...document.querySelectorAll('a')].filter(function(a){return /\\/b\\//.test(a.getAttribute('href')||'')}).slice(0,3).map(function(a){return (a.innerText||'').trim().slice(0,24)+'->'+a.getAttribute('href')}).join(' | ')"));
 console.log('TXT::'+await ev("(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,900)"));
 const sz=await send('Page.captureScreenshot',{format:'jpeg',quality:80});
 require('fs').writeFileSync('C:/Users/We/shot_restore.jpg',Buffer.from(sz.result.data,'base64'));
 console.log('SHOT=ok');
 for(const c of ['JzTcD','UxyYv','joFw8','ay7KG','oMmHk','AXECD','uT2rY']){
  await ev(`location.href='https://payhip.com/b/${c}'`);await sleep(5500);
  console.log('P_'+c+'::'+await ev("(function(){var t=(document.body.innerText||'').replace(/\\s+/g,' ');return (/only visible to you/i.test(t)?'HIDDEN':(/Add to Cart|Buy Now|Download/i.test(t)?'LIVE':'?'))+' | '+t.slice(60,120)})()"));
 }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
