const {navAndEval}=require('./nav.js');
(async()=>{
 const A=await navAndEval('https://payhip.com/product/edit/UxyYv',`document.title`,8000);
 const o=await A.ev(`JSON.stringify({t:document.title,txt:document.body.innerText.replace(/\\n{2,}/g,'\\n').slice(0,700),imgs:[...document.querySelectorAll('img')].map(i=>(i.currentSrc||i.src).slice(-40)+' '+Math.round(i.width)+'x'+Math.round(i.height)).slice(0,8),files:document.querySelectorAll('input[type=file]').length})`);
 console.log(o);A.ws.close();})();
