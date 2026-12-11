const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const jobs=JSON.parse(process.argv[2]);
 let chooser=null;
 c.ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened')chooser=d.params;});
 await c.send('Page.enable');
 await c.send('Page.setInterceptFileChooserDialog',{enabled:true});
 for(const job of jobs){
  chooser=null;
  console.log('=== thumb',job.idx);
  const th=JSON.parse(await evalJs(c,`(()=>{const a=[...document.querySelectorAll('.js-item-overview-thumbnail')].map(e=>{const r=e.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}});return JSON.stringify(a)})()`));
  if(!th[job.idx]){console.log('NO_THUMB');continue;}
  const t=th[job.idx];
  for(const type of ['mouseMoved','mousePressed','mouseReleased'])
   await c.send('Input.dispatchMouseEvent',{type,x:t.x,y:t.y,button:type==='mouseMoved'?'none':'left',clickCount:1});
  await sleep(2500);
  console.log('REPLACE',await evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const b=[...document.querySelectorAll('.replace-button')].filter(vis)[0];if(!b)return 'NF';b.click();return 'ok'})()`));
  await sleep(3000);
  const p=await evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const d=[...document.querySelectorAll('div,a,span')].filter(vis).find(e=>e.children.length===0&&/^Upload$/.test((e.innerText||'').trim())&&e.getBoundingClientRect().top>40);if(!d)return null;const r=d.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}})()`);
  if(!p){console.log('NO_UPLOADBTN');continue;}
  for(const type of ['mouseMoved','mousePressed','mouseReleased'])
   await c.send('Input.dispatchMouseEvent',{type,x:p.x,y:p.y,button:type==='mouseMoved'?'none':'left',clickCount:1});
  for(let k=0;k<20&&!chooser;k++)await sleep(400);
  if(!chooser){console.log('NO_CHOOSER');continue;}
  await c.send('DOM.setFileInputFiles',{files:[job.file],backendNodeId:chooser.backendNodeId});
  console.log('SET',job.file.split('/').pop());
  await sleep(9000);
  console.log('CHOOSE',await evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const b=[...document.querySelectorAll('button,a')].filter(vis).find(e=>/^Choose this image/.test((e.innerText||'').trim()));if(!b)return 'NF';b.click();return 'ok'})()`));
  await sleep(3000);
 }
 console.log('GAL',await evalJs(c,`(()=>{const d=document.querySelector('iframe').contentDocument;const s=[...d.querySelectorAll('[data-section-key]')].find(e=>e.getAttribute('data-section-key')==='gallery');return JSON.stringify([...s.querySelectorAll('img')].map(e=>e.src.split('/').pop()))})()`));
 c.close();
})();
