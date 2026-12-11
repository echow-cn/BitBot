(async()=>{
  const a=[...document.querySelectorAll('a,button')].filter(x=>/delete|remove/i.test((x.innerText||'')+' '+(x.getAttribute('href')||'')+' '+(x.getAttribute('class')||'')));
  return JSON.stringify({u:location.href,items:a.slice(0,15).map(x=>({t:(x.innerText||'').trim().slice(0,20),h:x.getAttribute('href'),c:(x.getAttribute('class')||'').slice(0,40)}))});
})()
