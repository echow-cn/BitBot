(async()=>{
  const a=[...document.querySelectorAll('a')].filter(x=>/Edit|View/.test(x.innerText||''));
  return JSON.stringify(a.slice(0,20).map(x=>({t:x.innerText.trim(),h:x.getAttribute('href')})));
})()
