const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 for(let i=0;i<6;i++){await new Promise(r=>setTimeout(r,5000));
  const s=await evalJs(c,`(()=>{const f=document.querySelectorAll('iframe')[0];if(!f||!f.contentDocument)return 'loading';const secs=f.contentDocument.querySelectorAll('.section-wrapper');return 'secs:'+secs.length+' | panel:'+document.body.innerText.replace(/\\s+/g,' ').slice(0,60)})()`);
  console.log(i,s); if(String(s).startsWith('secs:')&&!String(s).includes('secs:0'))break;}
 c.close();})();
