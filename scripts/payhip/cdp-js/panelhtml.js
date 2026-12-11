const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 const out=await evalJs(c,`(()=>{
  const g=document.querySelector('.js-panel-group');
  if(!g)return 'NF';
  return g.outerHTML.replace(/\\s+/g,' ').slice(0,2500);
 })()`);
 console.log(out);c.close();
})();
