const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 const out=await evalJs(c,`(()=>{
  const items=[];
  document.querySelectorAll('h4,p,label,small,button,input,select,textarea,div').forEach(e=>{
   const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return;
   if(r.top<620)return;// only below SETTINGS header
   const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();
   const tag=e.tagName;
   if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA'||tag==='BUTTON'||(own&&own.length<45))
     items.push({y:Math.round(r.top),tag,type:e.type||'',own:own.slice(0,40),ph:(e.placeholder||'').slice(0,30),cls:(e.className||'').toString().slice(0,35),id:(e.id||'').slice(0,20)});
  });
  items.sort((a,b)=>a.y-b.y);
  return JSON.stringify(items.slice(0,90),null,1);
 })()`);
 console.log(out);c.close();
})();
