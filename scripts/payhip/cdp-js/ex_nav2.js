(async()=>{
  const r={url:location.href,title:document.title};
  r.links=[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(h=>/setting|affiliat|market|seo|blog|discount|bundle|cross|upsell/i.test(h));
  r.links=[...new Set(r.links)].slice(0,60);
  r.txt=document.body.innerText.slice(0,1500);
  return JSON.stringify(r);
})()
