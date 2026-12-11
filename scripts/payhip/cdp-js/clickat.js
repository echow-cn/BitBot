const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const [x,y]=[Number(process.argv[2]),Number(process.argv[3])];
 for(const type of ['mouseMoved','mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'?'none':'left',clickCount:1});
 await sleep(2000);
 console.log(await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const t=e=>((e.innerText||e.getAttribute('placeholder')||'')+'').trim().replace(/\\s+/g,' ').slice(0,45);
  const labels=[...new Set([...document.querySelectorAll('h4,label,button,span')].filter(vis).map(t).filter(z=>z&&z.length<45))];
  return JSON.stringify(labels.slice(0,90));
 })()`));
 c.close();
})();
