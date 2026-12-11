(async()=>{
  const r={url:location.href};
  r.inputs=[...document.querySelectorAll('input,textarea,select')].map(e=>({t:e.tagName,ty:e.type||'',name:e.name||'',ph:e.placeholder||'',id:e.id||''})).slice(0,40);
  r.ce=[...document.querySelectorAll('[contenteditable=true]')].length;
  r.btns=[...document.querySelectorAll('button')].map(b=>b.innerText.trim()).filter(Boolean).slice(0,30);
  r.txt=document.body.innerText.slice(0,1500);
  return JSON.stringify(r);
})()
