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
 console.log('EXPAND',await evalJs(c,`(()=>{
  const ps=[...document.querySelectorAll('.js-group-item')];
  if(ps.length<=${idx})return 'NF:'+ps.length;
  const p=ps[${idx}];const h=p.querySelector('.js-panel-heading');
  const body=p.querySelector('.js-panel-collapse');
  if(!/\\bin\\b/.test(body.className)){h.click();return 'clicked'}return 'already';
 })()`));
 await sleep(2200);
 console.log('PICKER',await evalJs(c,`(()=>{
  const p=[...document.querySelectorAll('.js-group-item')][${idx}];
  const m=p.querySelector('.js-media-picker-component');
  return JSON.stringify({img:((m.querySelector('img')||{}).src||'').split('/').pop(),vis:m.getBoundingClientRect().height>0});
 })()`));
 console.log('REPLACE',await evalJs(c,`(()=>{const p=[...document.querySelectorAll('.js-group-item')][${idx}];const b=p.querySelector('.replace-button');if(!b)return 'NF';b.click();return 'ok'})()`));
 await sleep(3000);
 const pos=await evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const d=[...document.querySelectorAll('div,a,span')].filter(vis).find(e=>e.children.length===0&&/^Upload$/.test((e.innerText||'').trim())&&e.getBoundingClientRect().top>40);if(!d)return null;const r=d.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}})()`);
 console.log('UPBTN',JSON.stringify(pos));
 if(!pos){c.close();return;}
 for(const type of ['mouseMoved','mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x:pos.x,y:pos.y,button:type==='mouseMoved'?'none':'left',clickCount:1});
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
