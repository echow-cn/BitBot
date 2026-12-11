(async()=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
  const em=[...document.querySelectorAll('input[placeholder="Your email address"]')].filter(e=>e.offsetWidth>0)[0];
  const st={emailFound:!!em};
  if(em){set(em,'support@echow.cn');st.emailNow=em.value;}
  await sleep(600);
  const btn=[...document.querySelectorAll('button')].find(b=>/Download now/i.test(b.innerText||''));
  st.btn=!!btn;
  if(btn) btn.click();
  await sleep(9000);
  st.url=location.href;
  st.body=document.body.innerText.replace(/\s+/g,' ').slice(0,1000);
  return JSON.stringify(st);
})()
