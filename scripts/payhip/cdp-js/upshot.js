const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';const fs=require('fs');
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(16000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r&&r.result?r.result.value:null};
 const shot=async f=>{const r=await send('Page.captureScreenshot',{format:'jpeg',quality:70});fs.writeFileSync(f,Buffer.from(r.data,'base64'));console.log('SHOT '+f)};
 await shot('C:/Users/We/assets/u0.jpg');
 // click hero section in preview iframe
 console.log('A '+await ev(`(()=>{const f=document.querySelector('iframe.js-preview-iframe');if(!f)return 'NOF';const d=f.contentDocument;const s=[...d.querySelectorAll('div')].find(e=>/Prompt packs that ship/i.test(e.innerText||'')&&e.innerText.length<400);if(!s)return 'NOS';s.click();return 'ok'})()`));
 await sleep(5000); await shot('C:/Users/We/assets/u1.jpg');
 console.log('B '+await ev(`(()=>{const w=document.querySelector('.js-url-picker-component');if(!w)return 'NOW';w.querySelector('.url-picker-input-wrapper').click();return 'ok'})()`));
 await sleep(3000); await shot('C:/Users/We/assets/u2.jpg');
 console.log('C '+await ev(`(()=>{const a=document.querySelector('.js-url-picker-popover a[data-type="product"]');if(!a)return 'NOA';a.click();return 'ok'})()`));
 await sleep(4000); await shot('C:/Users/We/assets/u3.jpg');
 console.log('D '+await ev(`document.querySelector('.js-url-picker-popover')?document.querySelector('.js-url-picker-popover').innerText.replace(/\\s+/g,' ').slice(0,200):'nopop'`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
