const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 console.log(await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const tabs=[...document.querySelectorAll('*')].filter(e=>vis(e)&&e.children.length===0&&/^(Upload|Library|Free Images|Video|Embed)$/.test((e.innerText||'').trim())).map(e=>{const r=e.getBoundingClientRect();return e.tagName+'|'+(e.innerText||'').trim()+' @'+Math.round(r.left)+','+Math.round(r.top)+' cls='+(e.className||'').toString().slice(0,30)});
  const inputs=[...document.querySelectorAll('input[type=file]')].map(e=>{const r=e.getBoundingClientRect();return {id:e.id,acc:e.accept||'(none)',vis:vis(e),pos:Math.round(r.left)+','+Math.round(r.top),parent:(e.parentElement.className||'').toString().slice(0,40)}});
  return JSON.stringify({tabs,inputs},null,1);
 })()`));
 c.close();
})();
