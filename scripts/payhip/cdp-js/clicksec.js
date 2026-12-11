const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const key=process.argv[2]||'headline';
 const pos=await evalJs(c,`(()=>{
  const f=document.querySelector('iframe');const d=f.contentDocument;const fr=f.getBoundingClientRect();
  const s=[...d.querySelectorAll('[data-section-key]')].find(e=>e.getAttribute('data-section-key')===${JSON.stringify(key)});
  if(!s)return null;const r=s.getBoundingClientRect();
  return {x:Math.round(fr.left+r.left+r.width/2),y:Math.round(fr.top+Math.min(r.height/2,120))};
 })()`);
 console.log('POS',JSON.stringify(pos));
 if(!pos){c.close();return;}
 await c.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:pos.x,y:pos.y,button:'none'});
 await sleep(400);
 for(const type of ['mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x:pos.x,y:pos.y,button:'left',clickCount:1});
 await sleep(2500);
 const out=await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const t=e=>((e.innerText||e.getAttribute('placeholder')||'')+'').trim().replace(/\\s+/g,' ').slice(0,45);
  const labels=[...new Set([...document.querySelectorAll('h2,h3,h4,label,button,span')].filter(vis).map(t).filter(x=>x&&x.length<45))];
  return JSON.stringify(labels.slice(0,120));
 })()`);
 console.log(out);c.close();
})();
