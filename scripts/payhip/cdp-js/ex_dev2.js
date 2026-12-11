JSON.stringify((()=>{
  const t=document.body.innerText.replace(/\s+/g,' ');
  const sels=[...document.querySelectorAll('select')].map(s=>({v:s.value,opts:[...s.options].map(o=>o.text)}));
  const cbs=[...document.querySelectorAll('input[type=checkbox]')].map(c=>({v:c.checked,label:(c.parentElement&&c.parentElement.innerText||'').replace(/\s+/g,' ').slice(0,40)}));
  const vals=[...document.querySelectorAll('input[type=text],input[type=url]')].map(i=>({ph:i.placeholder,v:i.value}));
  return {url:location.href, body:t.slice(0,600), sels, cbs, vals};
})())
