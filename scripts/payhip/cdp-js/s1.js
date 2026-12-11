const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';const fs=require('fs');
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 const t=list.find(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r&&r.result?r.result.value:null};
 const shot=async f=>{const r=await send('Page.captureScreenshot',{format:'jpeg',quality:72});fs.writeFileSync(f,Buffer.from(r.data,'base64'));console.log('SHOT '+f)};
 console.log('CLICK '+await ev(`(()=>{const f=[...document.querySelectorAll('iframe')].find(x=>/preview/.test(x.className));if(!f||!f.contentDocument)return 'NOF';const d=f.contentDocument;const el=[...d.querySelectorAll('h1,h2,div,p,a')].find(e=>/Prompt packs that ship/i.test(e.innerText||''));if(!el)return 'NOH';el.click();return 'ok'})()`));
 await sleep(4500);
 console.log('PANEL '+await ev(`(()=>{const b=document.body.innerText.replace(/\\s+/g,' ');const i=b.indexOf('Headline Section');return i>=0?b.slice(i,i+160):b.slice(0,160)})()`));
 console.log('PICKER '+await ev(`document.querySelectorAll('.js-url-picker-component').length`));
 await shot('C:/Users/We/assets/s1.jpg');
 ws.close();process.exit(0)})();
