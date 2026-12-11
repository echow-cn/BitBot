JSON.stringify((()=>{
  const btns=[...document.querySelectorAll('button,a.btn,input[type=submit],[role=button]')].map(b=>({tag:b.tagName,txt:(b.innerText||b.value||'').replace(/\s+/g,' ').trim().slice(0,50),cls:(b.className||'').toString().slice(0,60),vis:!!(b.offsetWidth||b.offsetHeight)})).filter(x=>x.txt);
  return {title:document.title, btns:btns.slice(0,25), body:document.body.innerText.replace(/\s+/g,' ').slice(0,700)};
})())
