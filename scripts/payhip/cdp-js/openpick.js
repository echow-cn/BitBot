const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const pos=await evalJs(c,`(()=>{
  const p=document.getElementById('tab-pane-settings-advanced-background');
  if(!p)return null;
  const b=[...p.querySelectorAll('button,a')].find(e=>/Choose image or video|Choose image/i.test(e.innerText||''));
  if(!b)return null;const r=b.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),t:b.innerText.trim().slice(0,30)};
 })()`);
 console.log('BTN',JSON.stringify(pos));
 if(!pos){c.close();return;}
 for(const type of ['mouseMoved','mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x:pos.x,y:pos.y,button:type==='mouseMoved'?'none':'left',clickCount:1});
 await sleep(3000);
 console.log(await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const t=e=>((e.innerText||e.getAttribute('placeholder')||'')+'').trim().replace(/\\s+/g,' ').slice(0,40);
  const mods=[...document.querySelectorAll('.modal,[class*=modal]')].filter(vis).map(m=>m.className.toString().slice(0,40)+' :: '+t(m).slice(0,150));
  const files=[...document.querySelectorAll('input[type=file]')].map(e=>e.id+'|'+e.getAttribute('class'));
  return JSON.stringify({mods:mods.slice(0,6),files},null,1);
 })()`));
 c.close();
})();
