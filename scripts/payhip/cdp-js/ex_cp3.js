(async()=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const setVal=(el,v)=>{const p=el.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype;const d=Object.getOwnPropertyDescriptor(p,'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
  const code=document.querySelector('input[name=couponcode]');
  const pct=document.querySelector('input[name=percentageoff]');
  if(!code) return 'NOFORM';
  setVal(code,'INTERNALTEST1');
  setVal(pct,'100');
  await sleep(500);
  const btn=[...document.querySelectorAll('button,a,input[type=submit]')].find(b=>/Create Coupon Now/i.test((b.innerText||b.value||'')));
  const st={code:code.value,pct:pct.value,btnFound:!!btn};
  if(btn) btn.click();
  await sleep(5000);
  st.body=document.body.innerText.replace(/\s+/g,' ').slice(0,500);
  st.modalStill=!!document.querySelector('input[name=couponcode]');
  return JSON.stringify(st);
})()
