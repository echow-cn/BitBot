const sleep=ms=>new Promise(r=>setTimeout(r,ms));const fs=require('fs');const BASE='http://127.0.0.1:9222';
(async()=>{const url=process.argv[2],out=process.argv[3];
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
 await sleep(3000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result?r.result.result.value:null};
 await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await sleep(4000);
 if(process.argv[4]==='gal'){
   await ev(`(()=>{const e=[...document.querySelectorAll('*')].find(x=>/Inside the pack/i.test(x.innerText||'')&&x.getBoundingClientRect().height<3000);e.scrollIntoView({block:'start'});return 1})()`);
   await sleep(3500);
   console.log('GAL '+await ev(`JSON.stringify([...document.images].filter(i=>i.naturalWidth>=1200&&i.naturalHeight>=900&&i.getBoundingClientRect().width>100).map(i=>Math.round(i.getBoundingClientRect().width)+'x'+Math.round(i.getBoundingClientRect().height)+' n'+i.naturalWidth+'x'+i.naturalHeight)))`));
 } else {
   await ev('window.scrollTo(0,0)'); await sleep(2500);
   console.log('NAV '+await ev(`JSON.stringify([...document.querySelectorAll('header a, nav a')].map(a=>a.innerText.trim()+'->'+a.getAttribute('href')).slice(0,10))`));
   console.log('HERO '+await ev(`(()=>{const a=[...document.querySelectorAll('a')].find(x=>/Browse the packs|Try the free/i.test(x.innerText));return a?a.innerText+'->'+a.getAttribute('href'):'NO'})()`));
 }
 const r=await send('Page.captureScreenshot',{format:'jpeg',quality:75,clip:JSON.parse(process.argv[5]||'null')||undefined});
 fs.writeFileSync(out,Buffer.from(r.result.data,'base64'));console.log('SHOT '+out);
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
