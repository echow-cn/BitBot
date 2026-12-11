const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const name=process.argv[2]||'SETTINGS';
 const pos=await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const t=[...document.querySelectorAll('a,button,li,div,span')].filter(vis).filter(e=>e.children.length<2&&((e.innerText||'').trim().toUpperCase()===${JSON.stringify(name.toUpperCase())}));
  if(!t.length)return null;const r=t[t.length-1].getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)};
 })()`);
 console.log('TAB',JSON.stringify(pos));
 if(!pos){c.close();return;}
 for(const type of ['mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x:pos.x,y:pos.y,button:'left',clickCount:1});
 await sleep(2000);
 const out=await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const t=e=>((e.innerText||e.getAttribute('placeholder')||'')+'').trim().replace(/\\s+/g,' ').slice(0,40);
  const labels=[...new Set([...document.querySelectorAll('h2,h3,h4,label,button,span,a')].filter(vis).map(t).filter(x=>x&&x.length<40))];
  const files=[...document.querySelectorAll('input[type=file]')].map(e=>({id:e.id,vis:vis(e)}));
  return JSON.stringify({labels:labels.slice(0,70),files});
 })()`);
 console.log(out);c.close();
})();
