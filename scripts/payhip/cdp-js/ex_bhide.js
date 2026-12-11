(async()=>{
  const r=document.querySelector('input[name=blog_post_visible][value="0"]');
  if(!r) return 'NORADIO';
  r.click();
  await new Promise(t=>setTimeout(t,600));
  let b=document.querySelector('input[type=submit][value*="Save Changes"]')||[...document.querySelectorAll('input[type=submit]')].find(x=>x.offsetParent!==null);
  if(!b) return 'NOBTN';
  b.click();
  await new Promise(t=>setTimeout(t,6000));
  return JSON.stringify({u:location.href,t:document.body.innerText.replace(/\s+/g,' ').slice(0,160)});
})()
