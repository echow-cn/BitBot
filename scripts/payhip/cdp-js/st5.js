const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 const r=await evalJs(c,`(()=>{const out=[];document.querySelectorAll('iframe').forEach((f,i)=>{try{const d=f.contentDocument;if(!d)return;const b=d.body?d.body.innerText.replace(/\\s+/g,' ').slice(0,300):'';out.push({i,u:f.src||'',b,btns:[...d.querySelectorAll('button')].map(x=>x.innerText.trim()).filter(Boolean).slice(0,40)});}catch(e){out.push({i,err:String(e).slice(0,50)})}});return JSON.stringify(out)})()`);
 console.log(r);c.close();})();
