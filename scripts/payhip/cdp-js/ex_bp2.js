(async()=>{
  const links=[...new Set([...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')))].filter(h=>/blog|WeeStore/i.test(h)).slice(0,25);
  const imgs=[...document.querySelectorAll('img')].map(x=>x.src).filter(s=>/amazonaws|s3/i.test(s)).slice(0,3);
  return JSON.stringify({u:location.href,title:document.title,h1:(document.querySelector('h1')||{}).innerText,imgs,links,body:document.body.innerText.replace(/\s+/g,' ').slice(0,260)});
})()
