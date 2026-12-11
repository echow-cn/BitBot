(async()=>{
  const spec=decodeURIComponent((location.hash||'').replace('#',''))||'JzTcD>UxyYv>30';
  const [t,p,d]=spec.split('>');
  const openBtn=[...document.querySelectorAll('a,button')].find(e=>/Add Cross-Sell/i.test(e.innerText||'') && e.offsetParent!==null);
  if(!openBtn) return JSON.stringify({err:'no open btn',spec});
  openBtn.click(); await new Promise(r=>setTimeout(r,2500));
  const m=document.getElementById('add-cross-sell-modal');
  const sel=m.querySelector('select');
  const opt=[...sel.options].find(o=>(o.getAttribute('data-product-key')||o.value)===t);
  if(!opt) return JSON.stringify({err:'no trigger opt',spec});
  if(!opt.value) opt.value=t;
  sel.value=opt.value; sel.dispatchEvent(new Event('change',{bubbles:true}));
  if(window.jQuery){try{window.jQuery(sel).trigger('change')}catch(e){}}
  await new Promise(r=>setTimeout(r,2500));
  const row=m.querySelector('.product-to-promote-row[data-product-key="'+p+'"]');
  if(!row) return JSON.stringify({err:'no promoted row',spec});
  const cb=row.querySelector('input.product-to-promote-checkbox');
  if(cb&&!cb.checked){ const lb=row.querySelector('label')||cb; lb.click(); if(!cb.checked) cb.click(); }
  await new Promise(r=>setTimeout(r,600));
  const wrap=row.closest('div');
  const inp=(wrap&&wrap.querySelector('input.form-control-cust'))||row.parentElement.querySelector('input.form-control-cust');
  let val='default';
  if(inp){ inp.focus(); inp.value=String(d); inp.dispatchEvent(new Event('input',{bubbles:true})); inp.dispatchEvent(new Event('change',{bubbles:true})); inp.blur(); await new Promise(r=>setTimeout(r,400)); val=inp.value; }
  const add=[...m.querySelectorAll('a,button,input[type=submit]')].find(b=>/^\s*Add Cross-Sell\s*$/i.test((b.innerText||b.value||'')) && b.offsetParent!==null);
  if(!add) return JSON.stringify({err:'no add btn',spec,val});
  add.click();
  await new Promise(r=>setTimeout(r,5000));
  return JSON.stringify({spec,val,list:document.body.innerText.replace(/\s+/g,' ').slice(0,500)});
})()
