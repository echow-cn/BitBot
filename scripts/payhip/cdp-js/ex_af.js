(async()=>{
  const r={url:location.href};
  r.txt=document.body.innerText.slice(0,3000);
  return JSON.stringify(r);
})()
