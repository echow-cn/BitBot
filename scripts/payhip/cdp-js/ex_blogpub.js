(async()=>{
  const t=document.body.innerText;
  const i=t.toLowerCase().indexOf('marketplace');
  return JSON.stringify({u:location.href,imgs:[...document.querySelectorAll('img')].map(x=>x.src).filter(s=>/s3|amazonaws|payhip/i.test(s)).slice(0,4),hasMkt:i>=0,mkt:i>=0?t.slice(Math.max(0,i-150),i+200):'',head:t.replace(/\s+/g,' ').slice(0,300)});
})()
