const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';const fs=require('fs');
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 const t=list.find(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r&&r.result?r.result.value:null};
 const shot=async f=>{const r=await send('Page.captureScreenshot',{format:'jpeg',quality:72});fs.writeFileSync(f,Buffer.from(r.data,'base64'));console.log('SHOT '+f)};
 console.log('SEC '+await ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Prompt packs that ship/i.test(e.innerText));if(!s)return 'NONE';s.click();return 'ok'})()`));
 await sleep(5000);
 console.log('PICKER '+await ev(`document.querySelectorAll('.js-url-picker-component').length`));
 console.log('LBL '+await ev(`(()=>{const w=document.querySelector('.js-url-picker-component');return w?w.innerText.replace(/\\s+/g,' ').slice(0,60):'-'})()`));
 await shot('C:/Users/We/assets/s2.jpg');
 console.log('OPEN '+await ev(`(()=>{const w=document.querySelector('.js-url-picker-component');if(!w)return 'NOW';const h=w.querySelector('.url-picker-input-wrapper')||w;h.click();return 'ok'})()`));
 await sleep(2500); await shot('C:/Users/We/assets/s3.jpg');
 console.log('POP '+await ev(`(()=>{const p=document.querySelector('.url-picker-popover');return p?p.innerText.replace(/\\s+/g,' ').slice(0,160):'nopop'})()`));
 ws.close();process.exit(0)})();
