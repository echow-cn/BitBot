(async()=>{
  await new Promise(r=>setTimeout(r,1500));
  const out={u:location.href};
  const modal=document.querySelector('.modal.fade');
  if(modal&&modal.getBoundingClientRect().width>0){
    const b=[...modal.querySelectorAll('button,a')].find(x=>/Continue editing/i.test(x.innerText));
    if(b){b.click(); await new Promise(r=>setTimeout(r,3000));}
  }
  out.side=[...document.querySelectorAll('.sidebar-menu a,.sidebar-menu button,.sidebar-menu li')].map(e=>(e.innerText||'').replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,40);
  out.txt=document.body.innerText.replace(/\s+/g,' ').slice(0,500);
  return JSON.stringify(out);
})()
