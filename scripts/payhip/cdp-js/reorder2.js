const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 const rect=await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')];const h=s.find(e=>/Prompt packs/.test(e.innerText));const t=s[1];const rb=h.getBoundingClientRect();const tb=t.getBoundingClientRect();return JSON.stringify({sx:rb.x+rb.width/2,sy:rb.y+rb.height/2,tx:tb.x+tb.width/2,ty:tb.y+6})})()`);
 const R=JSON.parse(rect);
 await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:R.sx,y:R.sy});
 await sleep(800);
 const hp=await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')];const h=s.find(e=>/Prompt packs/.test(e.innerText));const d=h.querySelector('.js-draggable');const b=d.getBoundingClientRect();return JSON.stringify({x:b.x+b.width/2,y:b.y+b.height/2,w:b.width,h:b.height,disp:getComputedStyle(d).display,op:getComputedStyle(d).opacity})})()`);
 console.log('handle',hp);
 const H=JSON.parse(hp);
 if(H.w<1){console.log('no handle');process.exit(0);}
 await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:H.x,y:H.y});
 await p.send('Input.dispatchMouseEvent',{type:'mousePressed',x:H.x,y:H.y,button:'left',clickCount:1});
 await sleep(500);
 for(let i=1;i<=15;i++){
   const y=H.y+(R.ty-H.y)*i/15;
   await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:H.x,y:y,button:'left'});
   await sleep(80);
 }
 await sleep(600);
 await p.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:H.x,y:R.ty,button:'left',clickCount:1});
 await sleep(2500);
 const s=await p.ev(`JSON.stringify([...document.querySelectorAll('.js-section')].map(e=>(e.innerText||'').replace(/\\s+/g,' ').slice(0,26)))`);
 console.log(s);
 if(s.indexOf('Prompt')>0 && s.indexOf('Prompt')<s.indexOf('Collection')){console.log('ORDER_OK');const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);console.log(pub);await sleep(8000);}
 process.exit(0);
})();
