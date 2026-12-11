(async()=>{
  const cards=[...document.querySelectorAll('a')].filter(a=>/blog\/news\/./.test(a.getAttribute('href')||'')).map(a=>(a.innerText||'').replace(/\s+/g,' ').trim().slice(0,60));
  const imgs=document.querySelectorAll('img').length;
  return JSON.stringify({u:location.href,cards:[...new Set(cards)].slice(0,10),imgs,body:document.body.innerText.replace(/\s+/g,' ').slice(0,200)});
})()
