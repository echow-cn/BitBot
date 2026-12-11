JSON.stringify((()=>{
  const t=document.body.innerText.replace(/\s+/g,' ');
  return {url:location.href, body:t.slice(0,1600), links:[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')).filter(h=>h&&/setting|payment|sandbox|test/i.test(h)).slice(0,40)};
})())
