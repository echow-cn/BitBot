const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';const fs=require('fs');
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX'}};
 await ev("window.scrollTo(0,document.body.scrollHeight)");await sleep(3000);
 await ev("window.scrollTo(0,0)");await sleep(1500);
 const txt=await ev("(document.body.innerText||'').replace(/\\s+/g,' ')");
 fs.writeFileSync('C:/Users/We/home_text.txt',txt);
 console.log('LEN='+String(txt).length);
 console.log('KEY::'+await ev("(function(){var t=(document.body.innerText||'').replace(/\\s+/g,' ');var out=[];['Real-world power','Inside the pack','Everyday Tech','Digital Assets','Frequently','FAQ','warranty','commercial license','refund'].forEach(function(k){out.push(k+'='+(t.indexOf(k)>=0?'Y':'N'))});return out.join(' ')})()"));
 console.log('FAQ::'+await ev("(function(){var t=(document.body.innerText||'').replace(/\\s+/g,' ');var i=t.search(/Frequently asked|FAQ/i);return i<0?'NOFAQ':t.slice(i,i+320)})()"));
 const sz=await send('Page.captureScreenshot',{format:'jpeg',quality:82});
 fs.writeFileSync('C:/Users/We/shot_restore.jpg',Buffer.from(sz.result.data,'base64'));
 console.log('SHOT=ok');
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
