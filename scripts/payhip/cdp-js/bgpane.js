const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 await evalJs(c,`(()=>{const a=document.querySelector('a[href="#tab-pane-settings-advanced-background"]');if(a)a.click();return 1})()`);
 await sleep(1500);
 const out=await evalJs(c,`(()=>{
  const p=document.getElementById('tab-pane-settings-advanced-background');
  if(!p)return 'NF';
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  return JSON.stringify({display:getComputedStyle(p).display,cls:p.className,html:p.innerHTML.replace(/\\s+/g,' ').slice(0,1200)},null,1);
 })()`);
 console.log(out);c.close();
})();
