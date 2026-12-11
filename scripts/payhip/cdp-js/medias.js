const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const out=[];
  document.querySelectorAll('.js-media-picker-component').forEach(m=>{
   const r=m.getBoundingClientRect();
   const img=m.querySelector('img');
   out.push({prop:m.getAttribute('data-property'),vis:vis(m),pos:Math.round(r.left)+','+Math.round(r.top),img:img?img.src.slice(-40):'',title:m.getAttribute('data-media-picker-title')});
  });
  return JSON.stringify(out,null,1);
 })()`));
 c.close();
})();
