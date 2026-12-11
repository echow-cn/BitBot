JSON.stringify((()=>{
  const c=[...document.querySelectorAll('input[type=checkbox]')].find(x=>/Automatically subscribe customers to mailing list/i.test((x.closest('label')||{}).innerText||''));
  return {url:location.href, checked:c?c.checked:'NO_CB', note:(document.body.innerText.match(/Mailing list[^\n]{0,60}/i)||[''])[0]};
})())
