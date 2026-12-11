(async()=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const inp=document.querySelector('input[placeholder="Coupon code"]');
  if(!inp) return 'NOCOUPONINPUT';
  const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
  d.set.call(inp,'INTERNALTEST1');
  inp.dispatchEvent(new Event('input',{bubbles:true}));
  inp.dispatchEvent(new Event('change',{bubbles:true}));
  await sleep(400);
  const btn=document.querySelector('.js-coupon-code-apply-button')||[...document.querySelectorAll('button')].find(b=>/^Apply$/.test((b.innerText||'').trim()));
  if(btn) btn.click();
  await sleep(7000);
  const txt=document.body.innerText.replace(/\s+/g,' ');
  const i=txt.search(/Subtotal|Total|Discount/);
  return JSON.stringify({clicked:!!btn, seg:(i>=0?txt.slice(Math.max(0,i-200),i+500):txt.slice(0,700)), url:location.href,
    fields:[...document.querySelectorAll('input,select')].map(e=>({t:e.tagName,ty:e.type,ph:e.placeholder,val:(e.value||'').slice(0,40),vis:!!(e.offsetWidth||e.offsetHeight)})).filter(x=>x.vis&&x.val) });
})()
