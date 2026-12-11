const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const pos=await evalJs(c,`(()=>{
  const f=document.querySelector('iframe');const d=f.contentDocument;const fr=f.getBoundingClientRect();
  const h=[...d.querySelectorAll('h1,h2')].find(e=>/Prompt packs that ship/.test(e.innerText));
  if(!h)return null;
  const r=h.getBoundingClientRect();
  return {x:fr.left+r.left+r.width/2,y:fr.top+r.top+r.height/2,vx:fr.left+r.left+10,vy:fr.top+r.top+10};
 })()`);
 console.log('POS',JSON.stringify(pos));
 if(!pos){c.close();return;}
 for(const t of ['mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type:t,x:pos.vx,y:pos.vy,button:'left',clickCount:1});
 await sleep(2500);
 const out=await evalJs(c,`(()=>{
  const txt=e=>((e.innerText||e.getAttribute('placeholder')||'')+'').trim().replace(/\\s+/g,' ').slice(0,50);
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const pan=[...document.querySelectorAll('h3,h4,h2,button,label')].filter(vis).map(txt).filter(t=>t).slice(0,120);
  return JSON.stringify([...new Set(pan)],null,0);
 })()`);
 console.log('UI',out);c.close();
})();
