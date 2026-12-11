JSON.stringify((()=>{
  const f=[...document.querySelectorAll('input,select,textarea')].map(e=>({tag:e.tagName,type:e.type,name:e.name,id:e.id,ph:e.placeholder,val:(e.value||'').slice(0,20),vis:!!(e.offsetWidth||e.offsetHeight)})).filter(x=>x.vis);
  const b=[...document.querySelectorAll('button,a.btn,input[type=submit]')].map(x=>({t:(x.innerText||x.value||'').replace(/\s+/g,' ').trim().slice(0,30),c:(x.className||'').toString().slice(0,60),v:!!(x.offsetWidth||x.offsetHeight)})).filter(x=>x.t&&x.v);
  return {url:location.href,fields:f.slice(0,30),btns:b.slice(0,30),body:document.body.innerText.replace(/\s+/g,' ').slice(0,900)};
})())
