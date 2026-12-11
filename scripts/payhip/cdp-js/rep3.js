const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const gal=c=>evalJs(c,`(()=>{const d=document.querySelector('iframe').contentDocument;const s=[...d.querySelectorAll('[data-section-key]')].find(e=>e.getAttribute('data-section-key')==='gallery');return JSON.stringify([...s.querySelectorAll('img')].map(e=>e.src.split('/').pop()))})()`);
(async()=>{
 const c=await tab(/builder\/public/);
 const idx=Number(process.argv[2]), file=process.argv[3];
 let chooser=null;
 c.ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened')chooser=d.params;});
 await c.send('Page.enable');
 await c.send('Page.setInterceptFileChooserDialog',{enabled:true});
 console.log('BEFORE',await gal(c));
 const th=JSON.parse(await evalJs(c,`(()=>{const a=[...document.querySelectorAll('.js-item-overview-thumbnail')].map(e=>{const r=e.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}});return JSON.stringify(a)})()`));
 if(!th[idx]){console.log('NO_THUMB');c.close();return;}
 for(const type of ['mouseMoved','mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x:th[idx].x,y:th[idx].y,button:type==='mouseMoved'?'none':'left',clickCount:1});
 await sleep(2500);
 const info=await evalJs(c,`(()=>{
  const picks=[...document.querySelectorAll('.js-media-picker-component')].filter(m=>m.getBoundingClientRect().height>0);
  if(!picks.length)return 'NO_PICKER';
  const p=picks[picks.length-1];
  return JSON.stringify({img:((p.querySelector('img')||{}).src||'').split('/').pop(),hasRep:!!p.querySelector('.replace-button')});
 })()`);
 console.log('PICKER',info);
 if(!info.startsWith('{')||!/hasRep":true/.test(info)){console.log('ABORT');c.close();return;}
 console.log('REPLACE',await evalJs(c,`(()=>{const picks=[...document.querySelectorAll('.js-media-picker-component')].filter(m=>m.getBoundingClientRect().height>0);const p=picks[picks.length-1];const b=p.querySelector('.replace-button');if(!b)return 'NF';b.click();return 'ok'})()`));
 await sleep(3000);
 const p=await evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const d=[...document.querySelectorAll('div,a,span')].filter(vis).find(e=>e.children.length===0&&/^Upload$/.test((e.innerText||'').trim())&&e.getBoundingClientRect().top>40);if(!d)return null;const r=d.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}})()`);
 console.log('UPBTN',JSON.stringify(p));
 if(!p){c.close();return;}
 for(const type of ['mouseMoved','mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x:p.x,y:p.y,button:type==='mouseMoved'?'none':'left',clickCount:1});
 for(let k=0;k<20&&!chooser;k++)await sleep(400);
 if(!chooser){console.log('NO_CHOOSER');c.close();return;}
 await c.send('DOM.setFileInputFiles',{files:[file],backendNodeId:chooser.backendNodeId});
 console.log('SET',file.split('/').pop());
 await sleep(9000);
 console.log('CHOOSE',await evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const b=[...document.querySelectorAll('button,a')].filter(vis).find(e=>/^Choose this image/.test((e.innerText||'').trim()));if(!b)return 'NF';b.click();return 'ok'})()`));
 await sleep(3000);
 console.log('AFTER',await gal(c));
 c.close();
})();
