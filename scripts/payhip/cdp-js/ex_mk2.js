(async()=>{
  const a=[...document.querySelectorAll('a,button')].find(x=>/^Marketing$/i.test((x.innerText||'').trim()));
  if(a) a.click();
  await new Promise(r=>setTimeout(r,7000));
  return JSON.stringify({url:location.href,title:document.title,
    links:[...document.querySelectorAll('a')].map(x=>({h:x.getAttribute('href'),t:(x.innerText||'').replace(/\s+/g,' ').trim().slice(0,40)})).filter(x=>x.h&&/coupon|discount|promo/i.test(x.h+' '+x.t)),
    body:document.body.innerText.replace(/\s+/g,' ').slice(0,900)});
})()
