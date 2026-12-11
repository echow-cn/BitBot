const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const idx=Number(process.argv[2]||0);
 const p=await evalJs(c,`(()=>{
  const th=[...document.querySelectorAll('.js-item-overview-thumbnail')].map(e=>{const r=e.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),w:Math.round(r.width)}});
  return JSON.stringify(th);
 })()`);
 console.log('THUMBS',p);
 const arr=JSON.parse(p);if(!arr[idx]){c.close();return;}
 const t=arr[idx];
 for(const type of ['mouseMoved','mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x:t.x,y:t.y,button:type==='mouseMoved'?'none':'left',clickCount:1});
 await sleep(2500);
 console.log(await evalJs(c,`(()=>{
  const t=e=>((e.innerText||e.value||'')+'').trim().replace(/\\s+/g,' ').slice(0,40);
  const med=[...document.querySelectorAll('.js-media-picker-component')].map(m=>{const r=m.getBoundingClientRect();return {prop:(m.getAttribute('data-property')||''),vis:r.height>0,top:Math.round(r.top),img:((m.querySelector('img')||{}).src||'').split('/').pop()}});
  const reps=[...document.querySelectorAll('.replace-button')].map(e=>{const r=e.getBoundingClientRect();return r.height>0?Math.round(r.top):0});
  const inp=[...document.querySelectorAll('input[type=text]')].filter(e=>e.getBoundingClientRect().height>0).map(e=>e.value.slice(0,30));
  return JSON.stringify({med,reps,inp:inp.slice(0,6)});
 })()`));
 c.close();
})();
