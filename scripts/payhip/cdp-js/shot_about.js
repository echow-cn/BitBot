const {tab,evalJs}=require('./cdp.js');const fs=require('fs');
(async()=>{const c=await tab(/builder\/public/);
 const clip=await evalJs(c,`(()=>{const f=document.querySelectorAll('iframe')[0];const fr=f.getBoundingClientRect();const d=f.contentDocument;const s=d.querySelectorAll('.section-wrapper')[2];s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect();return JSON.stringify({x:Math.round(fr.left+r.left),y:Math.round(fr.top+r.top),width:Math.round(r.width),height:Math.round(r.height)})})()`);
 const p=JSON.parse(clip);console.log(clip);
 await new Promise(r=>setTimeout(r,1200));
 const r2=await c.send('Page.captureScreenshot',{format:'png',clip:{x:p.x,y:p.y,width:p.width,height:p.height,scale:1}});
 fs.writeFileSync('/tmp/about.png',Buffer.from(r2.data,'base64'));console.log('ok');
 c.close();})();
