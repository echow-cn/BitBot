const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 const out=await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const res=[];
  document.querySelectorAll('*').forEach(e=>{
   const t=(e.innerText||'').trim();
   if(/^(SETTINGS|ADVANCED|BUTTON TEXT|TEXT)$/.test(t.toUpperCase())&&t.length<12&&e.children.length<=1){
    const r=e.getBoundingClientRect();
    res.push({tag:e.tagName,cls:(e.className||'').toString().slice(0,40),t:t,x:r.left|0,y:r.top|0,w:r.width|0,h:r.height|0});
   }
  });
  return JSON.stringify(res.slice(0,20),null,1);
 })()`);
 console.log(out);c.close();
})();
