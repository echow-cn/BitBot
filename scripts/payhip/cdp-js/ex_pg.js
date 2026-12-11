(async()=>{
  const r={url:location.href};
  r.h=[...document.querySelectorAll('h1,h2,h3,h4,label,th')].map(e=>e.innerText.trim()).filter(Boolean).slice(0,80);
  r.links=[...new Set([...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')))].slice(0,80);
  return JSON.stringify(r);
})()
