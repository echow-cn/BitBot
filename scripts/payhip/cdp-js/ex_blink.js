(async()=>{
  const els=[...document.querySelectorAll('a,button')].filter(e=>/Add new blog post/i.test(e.innerText||''));
  return JSON.stringify(els.map(e=>({tag:e.tagName,text:e.innerText.trim(),href:e.getAttribute('href'),onclick:(e.getAttribute('onclick')||'').slice(0,120)})));
})()
