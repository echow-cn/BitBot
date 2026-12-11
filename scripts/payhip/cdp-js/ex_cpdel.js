(async()=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const st={};
  const row=[...document.querySelectorAll('*')].filter(e=>/Code: INTERNALTEST1/.test(e.innerText||'')&&e.children.length<6).pop();
  if(!row) return JSON.stringify({err:'NOROW',body:document.body.innerText.replace(/\s+/g,' ').slice(0,300)});
  let box=row; for(let i=0;i<4&&box.parentElement;i++) box=box.parentElement;
  st.boxTxt=box.innerText.replace(/\s+/g,' ').slice(0,120);
  const del=[...box.querySelectorAll('button,a,span,i')].map(e=>({e,t:(e.innerText||e.title||'').trim(),c:(e.className||'').toString()})).filter(x=>/^(×|x|Delete|Remove)$/i.test(x.t)||/delete|remove|close/i.test(x.c));
  st.cands=del.map(d=>d.t+'|'+d.c);
  if(!del.length) return JSON.stringify(st);
  del[0].e.click();
  await sleep(1200);
  const confirmBtn=[...document.querySelectorAll('button')].filter(b=>b.offsetWidth>0).find(b=>/^(Yes|Delete|Confirm|OK)/i.test((b.innerText||'').trim()));
  st.confirm=confirmBtn?confirmBtn.innerText.trim():null;
  if(confirmBtn) confirmBtn.click();
  await sleep(4000);
  st.after=document.body.innerText.replace(/\s+/g,' ').match(/[0-9] coupons? added[^C]{0,60}/);
  return JSON.stringify(st);
})()
