(async()=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const st={url:location.href};
  const cands=[...document.querySelectorAll('input[type=checkbox]')];
  let cb=cands.find(c=>/Automatically subscribe customers to mailing list/i.test((c.closest('label')||c.parentElement.parentElement||{}).innerText||''));
  if(!cb){ st.err='NO_CHECKBOX'; st.labels=cands.map(c=>(c.closest('label,div')?.innerText||'').replace(/\s+/g,' ').slice(0,40)); return JSON.stringify(st); }
  st.before=cb.checked;
  if(!cb.checked){ cb.scrollIntoView({block:'center'}); await sleep(300); cb.click(); await sleep(600); }
  st.after=cb.checked;
  const save=[...document.querySelectorAll('button,input[type=submit],a.btn')].filter(b=>b.offsetWidth>0).find(b=>/^(Save Changes|Save Product|Save)$/i.test((b.innerText||b.value||'').trim()));
  st.saveBtn=save?(save.innerText||save.value).trim():null;
  if(save){ save.click(); await sleep(5000); }
  st.tail=document.body.innerText.replace(/\s+/g,' ').slice(-260);
  st.nowCb=(()=>{const c=[...document.querySelectorAll('input[type=checkbox]')].find(c=>/Automatically subscribe customers to mailing list/i.test((c.closest('label')||{}).innerText||''));return c?c.checked:null})();
  return JSON.stringify(st);
})()
