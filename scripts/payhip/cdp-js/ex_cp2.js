(async()=>{
  const clk=[...document.querySelectorAll('a,button')].find(x=>/Add Coupon Code/i.test((x.innerText||'')));
  if(clk) clk.click();
  await new Promise(r=>setTimeout(r,2500));
  const fields=[...document.querySelectorAll('input,select,textarea')].map(e=>({tag:e.tagName,type:e.type,id:e.id,name:e.name,ph:e.placeholder,val:(e.value||'').slice(0,30),vis:!!(e.offsetWidth||e.offsetHeight),opts:e.tagName==='SELECT'?[...e.options].map(o=>o.value+'|'+o.text).slice(0,12):null})).filter(f=>f.vis);
  return JSON.stringify({fields:fields.slice(0,40), body:document.body.innerText.replace(/\s+/g,' ').slice(0,900)});
})()
