const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const pat=process.argv[2]||'Prompt packs that ship re';
 const pos=await evalJs(c,`(()=>{
  const t=[...document.querySelectorAll('*')].find(e=>e.children.length<3&&((e.innerText||'').trim().replace(/\\s+/g,' ')).startsWith(${JSON.stringify(pat)}));
  if(!t)return null;const r=t.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height};
 })()`);
 console.log('ROW',JSON.stringify(pos));
 if(!pos){c.close();return;}
 for(const type of ['mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x:pos.x,y:pos.y,button:'left',clickCount:1});
 await sleep(2500);
 const out=await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const txt=e=>((e.innerText||e.getAttribute('placeholder')||e.value||'')+'').trim().replace(/\\s+/g,' ').slice(0,50);
  const labels=[...document.querySelectorAll('label,h4,h3,button,[role=button]')].filter(vis).map(txt).filter(t=>t).slice(0,80);
  const inputs=[...document.querySelectorAll('input[type=file]')].filter(vis).map(e=>e.id||e.name||'file');
  return JSON.stringify({labels:[...new Set(labels)],fileInputs:inputs});
 })()`);
 console.log(out);c.close();
})();
