(async()=>{
 const T='oMmHk', P='UxyYv', D='20', log=[];
 const openBtn=[...document.querySelectorAll('a,button')].find(e=>/Add Cross-Sell/i.test(e.innerText||'') && e.offsetParent!==null);
 if(!openBtn) return JSON.stringify({err:'no open btn'});
 openBtn.click(); await new Promise(r=>setTimeout(r,2500));
 const m=document.getElementById('add-cross-sell-modal');
 if(!m) return JSON.stringify({err:'no modal'});
 const sel=m.querySelector('select');
 const opt=[...sel.options].find(o=>(o.getAttribute('data-product-key')||o.value)===T);
 if(!opt) return JSON.stringify({err:'no trigger opt',opts:[...sel.options].map(o=>(o.getAttribute('data-product-key')||o.value)+'|'+o.text).slice(0,20)});
 if(!opt.value) opt.value=T;
 sel.value=opt.value; sel.dispatchEvent(new Event('change',{bubbles:true}));
 if(window.jQuery){try{window.jQuery(sel).trigger('change')}catch(e){}}
 await new Promise(r=>setTimeout(r,3000));
 const row=m.querySelector('.product-to-promote-row[data-product-key="'+P+'"]');
 if(!row) return JSON.stringify({err:'no promoted row',rows:[...m.querySelectorAll('.product-to-promote-row')].map(r=>r.getAttribute('data-product-key')).slice(0,20)});
 const cb=row.querySelector('input.product-to-promote-checkbox');
 if(cb&&!cb.checked){ const lb=row.querySelector('label')||cb; lb.click(); if(!cb.checked) cb.click(); }
 await new Promise(r=>setTimeout(r,700));
 let inp=row.querySelector('input.form-control-cust')||row.parentElement.querySelector('input.form-control-cust');
 let val=null;
 if(inp){ inp.focus(); inp.value=D; inp.dispatchEvent(new Event('input',{bubbles:true})); inp.dispatchEvent(new Event('change',{bubbles:true})); inp.blur(); await new Promise(r=>setTimeout(r,400)); val=inp.value; }
 const add=[...m.querySelectorAll('a,button,input[type=submit]')].find(b=>/^\s*Add Cross-Sell\s*$/i.test((b.innerText||b.value||'')) && b.offsetParent!==null);
 if(!add) return JSON.stringify({err:'no add btn',val});
 add.click(); await new Promise(r=>setTimeout(r,6000));
 return JSON.stringify({ok:1,val,cbChecked:cb?cb.checked:null,txt:document.body.innerText.replace(/\s+/g,' ').slice(0,1200)});
})()
