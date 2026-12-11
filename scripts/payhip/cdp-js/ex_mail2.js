(async()=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const st={url:location.href};
  const all=[...document.querySelectorAll('div,li,label,p,span')].filter(e=>e.children.length<=3 && /Automatically subscribe customers to mailing list/i.test(e.innerText||''));
  st.nodes=all.length;
  let host=null;
  for(const n of all){ let p=n; for(let i=0;i<4&&p.parentElement;i++){ p=p.parentElement; const cb=p.querySelector('input[type=checkbox]'); if(cb){host=cb;break;} } if(host)break; }
  if(!host){ st.err='NO_CB'; return JSON.stringify(st); }
  st.before=host.checked;
  host.scrollIntoView({block:'center'}); await sleep(300);
  if(!host.checked){ host.click(); await sleep(700); }
  st.after=host.checked;
  const save=[...document.querySelectorAll('button,input[type=submit]')].filter(b=>b.offsetWidth>0&&b.getBoundingClientRect().top<200).map(b=>(b.innerText||b.value||'').trim()).filter(Boolean);
  st.topBtns=save.slice(0,8);
  const btn=[...document.querySelectorAll('button,input[type=submit]')].filter(b=>b.offsetWidth>0).find(b=>/^(Save Changes|Save Product|Save|Update)$/i.test((b.innerText||b.value||'').trim()));
  st.btn=btn?(btn.innerText||btn.value).trim():null;
  if(btn){ btn.click(); await sleep(6000); }
  st.afterUrl=location.href;
  st.tail=document.body.innerText.replace(/\s+/g,' ').slice(-200);
  return JSON.stringify(st);
})()
