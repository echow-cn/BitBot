const {tab,evalJs}=require('./cdp.js');
const click=async(c,label)=>{const pos=await evalJs(c,`(()=>{const b=[...document.querySelectorAll('button,a')].filter(x=>(x.innerText||'').trim()==='${label}'&&x.offsetParent);if(!b.length)return 'no';const r=b[b.length-1].getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()`);
 if(pos==='no'){console.log(label,'notfound');return false;}
 const p=JSON.parse(pos);for(const t of ['mousePadding','mousePressed','mouseReleased']){await c.send('Input.dispatchMouseEvent',{type:t.replace('Padding','Moved'),x:p.x,y:p.y,button:'left',clickCount:1});}
 console.log(label,'clicked',pos);return true;};
(async()=>{const c=await tab(/builder\/public/);
 await click(c,'Save Changes');await new Promise(r=>setTimeout(r,4000));
 await click(c,'Publish');await new Promise(r=>setTimeout(r,5000));
 console.log(await evalJs(c,`document.body.innerText.replace(/\\s+/g,' ').slice(0,200)`));
 c.close();})();
