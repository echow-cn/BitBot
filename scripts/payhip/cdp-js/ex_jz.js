JSON.stringify((()=>{
  const t=document.body.innerText.replace(/\s+/g,' ');
  const i=t.toLowerCase().indexOf('email');
  const cbs=[...document.querySelectorAll('input[type=checkbox],input[type=radio]')].map(c=>({v:c.checked,l:(c.closest('label,div')?.innerText||'').replace(/\s+/g,' ').slice(0,50),vis:!!(c.offsetWidth||c.offsetHeight)})).filter(x=>x.vis);
  return {url:location.href, seg:i>=0?t.slice(Math.max(0,i-200),i+400):null, cbs:cbs.slice(0,20), hasFree:/free/i.test(t)};
})())
