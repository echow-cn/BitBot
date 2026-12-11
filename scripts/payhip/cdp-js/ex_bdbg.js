(async()=>{
  const post=JSON.parse(document.title&&'{}'||'{}');
  const ti=document.querySelector('input[name=blog_post_name]');
  if(!ti) return JSON.stringify({w:'noform',u:location.href});
  ti.value='TEST POST DELETE ME'; ti.dispatchEvent(new Event('input',{bubbles:true})); ti.dispatchEvent(new Event('change',{bubbles:true}));
  const c=document.querySelector('.ql-container'); const q=c&&(c.__quill||(c.ql&&c.ql.__quill));
  if(q&&q.clipboard) q.clipboard.dangerouslyPasteHTML('<p>test body text for validation probe</p>');
  await new Promise(r=>setTimeout(r,800));
  const btns=[...document.querySelectorAll('input[type=submit],button')].map((b,i)=>({i,tag:b.tagName,t:(b.innerText||b.value||'').replace(/\s+/g,' ').trim().slice(0,20),inForm:!!b.closest('form'),vis:b.offsetParent!==null}));
  const f=document.querySelector('form');
  return JSON.stringify({u:location.href,fields:f?[...f.elements].map(e=>({n:e.name,ty:e.type,v:String(e.value).slice(0,30)})):[],btns:btns.filter(b=>b.t.length)});
})()
