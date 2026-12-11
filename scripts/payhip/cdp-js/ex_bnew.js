(async()=>{
  const a=[...document.querySelectorAll('a,button')].find(e=>/Add new blog post/i.test(e.innerText));
  if(a){a.click(); await new Promise(r=>setTimeout(r,3000));}
  const r={url:location.href};
  r.inputs=[...document.querySelectorAll('input,textarea,select')].map(e=>({t:e.tagName,type:e.type||'',name:e.name||'',ph:e.placeholder||'',id:e.id||''})).slice(0,40);
  r.btns=[...document.querySelectorAll('button')].map(b=>b.innerText.trim()).filter(Boolean).slice(0,25);
  r.txt=document.body.innerText.slice(0,1200);
  return JSON.stringify(r);
})()
