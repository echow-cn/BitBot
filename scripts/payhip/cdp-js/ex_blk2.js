(async()=>{
  const links=[...new Set([...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')))].filter(h=>/blog/i.test(h));
  const icons=[...document.querySelectorAll('i,span')].map(e=>e.className).filter(c=>/trash|delete|remove/i.test(c)).slice(0,10);
  return JSON.stringify({links,icons});
})()
