const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{
  const list=[...document.querySelectorAll('[class*=js-show-media],[class*=replace-button]')].map(e=>{const r=e.getBoundingClientRect();return {cls:e.className.toString().slice(0,70),t:(e.innerText||'').trim().slice(0,20),x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height),vis:r.width>0&&r.height>0}});
  return JSON.stringify(list,null,1);
 })()`));
 c.close();
})();
