(async()=>{
  const ce=[...document.querySelectorAll('[contenteditable=true]')].map((e,i)=>({i,cls:e.className,id:e.id,par:(e.parentElement.className||'').slice(0,60),html:(e.innerHTML||'').slice(0,80)}));
  const vis=[...document.querySelectorAll('input[name=blog_post_visible]')].map(r=>({v:r.value,ck:r.checked}));
  return JSON.stringify({ce,vis});
})()
