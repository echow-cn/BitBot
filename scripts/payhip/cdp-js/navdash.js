(()=>{
 const links=[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(h=>/cross|upsell|market|product|dashboard|setting/i.test(h));
 return JSON.stringify({url:location.href,title:document.title,links:[...new Set(links)].slice(0,40),txt:document.body.innerText.replace(/\s+/g,' ').slice(0,300)});
})()
