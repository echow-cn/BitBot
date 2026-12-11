JSON.stringify((()=>{
  const all=[...document.querySelectorAll('div,li,label,p,span')].filter(e=>e.children.length<=3 && /Automatically subscribe customers to mailing list/i.test(e.innerText||''));
  let cb=null;
  for(const n of all){ let p=n; for(let i=0;i<4&&p.parentElement;i++){ p=p.parentElement; const c=p.querySelector('input[type=checkbox]'); if(c){cb=c;break;} } if(cb)break; }
  return {url:location.href, checked: cb?cb.checked:'NO_CB', nodes:all.length};
})())
