(async()=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const b=[...document.querySelectorAll('button,a')].find(x=>/^Buy Now$/i.test((x.innerText||'').trim()));
  const st={found:!!b};
  if(b) b.click();
  await sleep(6000);
  st.fields=[...document.querySelectorAll('input,select,textarea')].map(e=>({tag:e.tagName,type:e.type,name:e.name,id:e.id,ph:e.placeholder,vis:!!(e.offsetWidth||e.offsetHeight)})).filter(x=>x.vis).slice(0,30);
  st.btns=[...document.querySelectorAll('button,a.btn')].map(x=>({t:(x.innerText||'').replace(/\s+/g,' ').trim().slice(0,40),c:(x.className||'').toString().slice(0,50),v:!!(x.offsetWidth||x.offsetHeight)})).filter(x=>x.t&&x.v).slice(0,25);
  st.body=document.body.innerText.replace(/\s+/g,' ').slice(0,900);
  return JSON.stringify(st);
})()
