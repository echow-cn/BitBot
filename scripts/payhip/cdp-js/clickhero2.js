const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 await evalJs(c,`(()=>{const f=document.querySelector('iframe');if(f){f.contentWindow.scrollTo(0,0);}window.scrollTo(0,0);return 1})()`);
 await sleep(1200);
 const pos=await evalJs(c,`(()=>{
  const f=document.querySelector('iframe');const d=f.contentDocument;const fr=f.getBoundingClientRect();
  const h=[...d.querySelectorAll('h1,h2')].find(e=>/Prompt packs that ship/.test(e.innerText));
  if(!h)return null;const r=h.getBoundingClientRect();
  return {x:Math.round(fr.left+r.left+r.width/2),y:Math.round(fr.top+r.top+r.height/2)};
 })()`);
 console.log('POS',JSON.stringify(pos));
 if(!pos){c.close();return;}
 for(const type of ['mouseMoved','mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x:pos.x,y:pos.y,button:type==='mouseMoved'?'none':'left',clickCount:1});
 await sleep(3000);
 const out=await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const t=e=>((e.innerText||e.getAttribute('placeholder')||'')+'').trim().replace(/\\s+/g,' ').slice(0,40);
  return JSON.stringify({labels:[...new Set([...document.querySelectorAll('h3,h4,label,button,[role=button],.tab')].filter(vis).map(t).filter(x=>x))].slice(0,60)});
 })()`);
 console.log(out);c.close();
})();
