(()=>{
 const m=document.getElementById('add-cross-sell-modal');
 const rows=[...m.querySelectorAll('.product-to-promote-row')].map(r=>({k:r.getAttribute('data-product-key'),cb:r.querySelector('input.product-to-promote-checkbox')?.checked,disc:r.querySelector('input.form-control-cust')?.value,txt:(r.innerText||'').replace(/\s+/g,' ').slice(0,40)}));
 const errs=[...m.querySelectorAll('.alert,.invalid-feedback,.text-danger,.error')].map(e=>(e.innerText||'').trim()).filter(Boolean);
 return JSON.stringify({rows,errs});
})()
