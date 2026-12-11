JSON.stringify((()=>{
  return {title:document.title,url:location.href,
    nav:[...document.querySelectorAll('a[href*="/dashboard"]')].map(a=>({h:a.getAttribute('href'),t:(a.innerText||'').replace(/\s+/g,' ').trim().slice(0,40)})).slice(0,40),
    body:document.body.innerText.replace(/\s+/g,' ').slice(0,400)};
})())
