(async()=>{
  const jobs=[{t:'JzTcD',p:'UxyYv',d:'30'},{t:'UxyYv',p:'joFw8',d:'25'},{t:'oMmHk',p:'UxyYv',d:'30'}];
  const log=[];
  const openModal=async()=>{
    const btn=[...document.querySelectorAll('a,button')].find(e=>/Add Cross-Sell/i.test(e.innerText||'') && e.offsetParent!==null);
    if(!btn) return false; btn.click(); await new Promise(r=>setTimeout(r,2200)); return true;
  };
  for(const j of jobs){
    if(!await openModal()){log.push('nomodal');break;}
    const m=document.getElementById('add-cross-sell-modal');
    const sel=m.querySelector('select');
    const opt=[...sel.options].find(o=>(o.getAttribute('data-product-key')||o.value)===j.t);
    if(!opt){log.push(j.t+':noopt');break;}
    if(!opt.value) opt.value=j.t;
    sel.value=opt.value;
    sel.dispatchEvent(new Event('change',{bubbles:true}));
    if(window.jQuery){ try{ window.jQuery(sel).trigger('change'); }catch(e){} }
    await new Promise(r=>setTimeout(r,2000));
    const row=m.querySelector('.product-to-promote-row[data-product-key="'+j.p+'"]');
    if(!row){log.push(j.t+'->'+j.p+':norow');continue;}
    const cb=row.querySelector('input.product-to-promote-checkbox');
    if(cb&&!cb.checked){ const lb=row.querySelector('label')||cb; lb.click(); if(!cb.checked) cb.click(); }
    await new Promise(r=>setTimeout(r,500));
    const inp=row.querySelector('input.form-control-cust');
    if(inp){ inp.focus(); inp.value=j.d; inp.dispatchEvent(new Event('input',{bubbles:true})); inp.dispatchEvent(new Event('change',{bubbles:true})); }
    await new Promise(r=>setTimeout(r,400));
    let add=[...m.querySelectorAll('a,button,input[type=submit]')].find(b=>/^\s*Add Cross-Sell\s*$/i.test((b.innerText||b.value||'')) && b.offsetParent!==null);
    if(!add) add=[...m.querySelectorAll('a,button')].find(b=>/Add Cross-Sell/i.test(b.innerText||''));
    if(!add){log.push('noaddbtn');break;}
    add.click();
    await new Promise(r=>setTimeout(r,4000));
    log.push(j.t+'->'+j.p+'@'+j.d+':'+(document.getElementById('add-cross-sell-modal').offsetParent?'open':'closed'));
    const close=[...document.querySelectorAll('#add-cross-sell-modal button')].find(b=>/Close|×/i.test(b.innerText||''));
    if(close && document.getElementById('add-cross-sell-modal').offsetParent) close.click();
    await new Promise(r=>setTimeout(r,1500));
  }
  return JSON.stringify({log,body:document.body.innerText.replace(/\s+/g,' ').slice(0,600)});
})()
