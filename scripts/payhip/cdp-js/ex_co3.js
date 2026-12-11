JSON.stringify((()=>{
  const all=[...document.querySelectorAll('input,select,textarea')].map(e=>({tag:e.tagName,type:e.type,name:e.name,id:e.id,ph:e.placeholder,val:(e.value||'').slice(0,30),vis:!!(e.offsetWidth||e.offsetHeight),cls:(e.className||'').toString().slice(0,40)}));
  const btns=[...document.querySelectorAll('button,a.btn,input[type=submit]')].map(x=>({t:(x.innerText||x.value||'').replace(/\s+/g,' ').trim().slice(0,40),c:(x.className||'').toString().slice(0,60),v:!!(x.offsetWidth||x.offsetHeight),top:Math.round(x.getBoundingClientRect().top),left:Math.round(x.getBoundingClientRect().left)})).filter(x=>x.v);
  return {n:all.length, all:all.slice(0,40), btns:btns.slice(0,40), h:document.body.scrollHeight};
})())
