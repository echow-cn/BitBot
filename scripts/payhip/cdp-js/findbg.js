const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 const out=await evalJs(c,`(()=>{
  const res=[];
  document.querySelectorAll('*').forEach(e=>{
   const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return;
   const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ');
   if(/background/i.test(own)&&own.length<50)res.push({y:Math.round(r.top),x:Math.round(r.left),t:own.slice(0,40),cls:(e.className||'').toString().slice(0,30),tag:e.tagName});
  });
  res.sort((a,b)=>a.y-b.y);
  const scroll=[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return /auto|scroll/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+50}).map(e=>({cls:(e.className||'').toString().slice(0,30),sh:e.scrollHeight,ch:e.clientHeight,st:e.scrollTop}));
  return JSON.stringify({res:res.slice(0,30),scroll:scroll.slice(0,5)},null,1);
 })()`);
 console.log(out);c.close();
})();
