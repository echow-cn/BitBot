(()=>{
 const m=document.getElementById('add-cross-sell-modal');
 if(!m) return JSON.stringify({err:'no modal'});
 const sel=m.querySelector('select');
 return JSON.stringify({curVal:sel.value,idx:sel.selectedIndex,valAttr:sel.getAttribute('value'),
  opts:[...sel.options].slice(0,20).map((o,i)=>({i,v:o.value,k:o.getAttribute('data-product-key'),t:o.text.slice(0,40),s:o.selected}))});
})()
