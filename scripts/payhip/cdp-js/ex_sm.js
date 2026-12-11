(async()=>{
  const out={};
  try{ const r=await fetch('https://payhip.com/sitemap/sitemap_index.xml',{credentials:'include'}); out.status=r.status; const t=await r.text(); out.head=t.slice(0,400); out.store=(t.match(/[^<>]*[Ww]ee[^<>]*/g)||[]).slice(0,5);}catch(e){out.err=String(e)}
  return JSON.stringify(out);
})()
