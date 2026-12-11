JSON.stringify((()=>{
  const t=document.body.innerText.replace(/\s+/g,' ');
  return {url:location.href, body:t.slice(0,900), dl:[...document.querySelectorAll('a')].map(a=>a.href).filter(h=>/download|\/d\/|\.zip/i.test(h)).slice(0,10)};
})())
