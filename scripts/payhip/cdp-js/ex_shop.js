JSON.stringify((()=>{
  const out={};
  out.title=document.title;
  out.body=document.body.innerText.replace(/\s+/g,' ').slice(0,1200);
  out.links=[...document.querySelectorAll('a[href*="/b/"]')].map(a=>({h:a.getAttribute('href'),t:(a.innerText||'').replace(/\s+/g,' ').trim().slice(0,80)})).slice(0,20);
  out.prices=[...document.querySelectorAll('*')].map(e=>e.childElementCount===0?(e.textContent||'').trim():'').filter(t=>/^(US)?\$\d|^Free$/.test(t)).slice(0,30);
  return out;
})())
