const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 const pos=await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')];const h=s.find(e=>/Prompt packs/.test(e.innerText));const t=s[1];if(!h||!t)return 'no';const a=h.querySelector('.js-draggable').getBoundingClientRect();const b=t.getBoundingClientRect();return JSON.stringify({hx:a.x+a.width/2,hy:a.y+a.height/2,ty:b.y+4})})()`);
 console.log(pos);
 const {hx,hy,ty}=JSON.parse(pos);
 await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:hx,y:hy});
 await p.send('Input.dispatchMouseEvent',{type:'mousePressed',x:hx,y:hy,button:'left',clickCount:1});
 await sleep(400);
 for(let i=1;i<=12;i++){
   const y=hy+(ty-hy)*i/12;
   await p.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:hx,y:y,button:'left'});
   await sleep(90);
 }
 await sleep(500);
 await p.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:hx,y:ty,button:'left',clickCount:1});
 await sleep(2500);
 const s=await p.ev(`JSON.stringify([...document.querySelectorAll('.js-section')].map(e=>(e.innerText||'').replace(/\\s+/g,' ').slice(0,26)))`);
 console.log(s);
 if(s.indexOf('Prompt')<s.indexOf('Collection')) console.log('ORDER_OK');
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log(pub);await sleep(8000);process.exit(0);
})();
