const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 await c.send('Page.enable');await c.send('DOM.enable');
 await c.send('Page.setInterceptFileChooserDialog',{enabled:true});
 let chooser=null;
 c.ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened'){chooser=d.params;}});
 // scroll about section into view & click Replace
 const pos=await evalJs(c,`(()=>{const b=[...document.querySelectorAll('button,a,span,div')].filter(x=>(x.innerText||'').trim()==='Replace');const el=b[b.length-1];el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()`);
 const p=JSON.parse(pos);console.log('click',p);
 for(const t of ['mouseMoved','mousePressed','mouseReleased'])await c.send('Input.dispatchMouseEvent',{type:t,x:p.x,y:p.y,button:'left',clickCount:1});
 for(let i=0;i<12&&!chooser;i++)await new Promise(r=>setTimeout(r,500));
 console.log('chooser',JSON.stringify(chooser).slice(0,200));
 if(chooser){const r=await c.send('DOM.setFileInputFiles',{files:['C:\\Users\\We\\avatar_w.png'],backendNodeId:chooser.backendNodeId});
  console.log('set',JSON.stringify(r).slice(0,120));}
 await new Promise(r=>setTimeout(r,9000));
 console.log(await evalJs(c,`(()=>{const d=document.querySelectorAll('iframe')[0].contentDocument;const s=d.querySelectorAll('.section-wrapper')[2];return (s.querySelector('img').currentSrc||'').slice(-60)})()`));
 c.close();})();
