const {navAndEval}=require('./nav.js');
(async()=>{
 await navAndEval('https://payhip.com/dashboard',`document.title`,7000);
 const h=await navAndEval(null,`JSON.stringify([...document.querySelectorAll('a')].map(a=>({h:a.getAttribute('href'),t:(a.innerText||'').trim().slice(0,20)})).filter(x=>x.h&&/product|edit/i.test(x.h)).slice(0,15))`);
 console.log(h);
})();
