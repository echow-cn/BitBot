const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const key=process.argv[2]||'headline';
 const pos=await evalJs(c,`(()=>{
  const rows=[...document.querySelectorAll('.js-section')];
  const t=rows.find(e=>((e.getAttribute('data-populate-data-json')||'')+'').includes('"sectionKey":"${key}"'));
  if(!t)return null;const r=t.getBoundingClientRect();return {x:Math.round(r.left+r.width*0.5),y:Math.round(r.top+r.height*0.5),h:Math.round(r.height),y2:Math.round(r.top+r.height*0.5)};
 })()`);
 console.log('ROW',JSON.stringify(pos));
 if(!pos){c.close();return;}
 await c.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:pos.x,y:pos.y,button:'none'});
 await sleep(300);
 for(const type of ['mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x:pos.x,y:pos.y,button:'left',clickCount:1});
 await sleep(3000);
 const out=await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const t=e=>((e.innerText||e.getAttribute('placeholder')||'')+'').trim().replace(/\\s+/g,' ').slice(0,40);
  const labels=[...new Set([...document.querySelectorAll('h2,h3,h4,label,button')].filter(vis).map(t).filter(x=>x))];
  const files=[...document.querySelectorAll('input[type=file]')].filter(vis).length;
  return JSON.stringify({labels:labels.slice(0,80),files});
 })()`);
 console.log(out);c.close();
})();
