JSON.stringify((()=>{
  return {title:document.title,url:location.href,
    links:[...document.querySelectorAll('a')].map(a=>({h:a.getAttribute('href'),t:(a.innerText||'').replace(/\s+/g,' ').trim().slice(0,40)})).filter(x=>x.h&&/coupon|marketing|discount|promo/i.test(x.h+' '+x.t)).slice(0,20),
    body:document.body.innerText.replace(/\s+/g,' ').slice(0,800)};
})())
