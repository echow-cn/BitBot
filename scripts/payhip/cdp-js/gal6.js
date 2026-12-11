const {connect,openBuilder,sleep}=require('./lib.js');
const FILES=['C:\\Users\\We\\assets\\preview_1.png','C:\\Users\\We\\assets\\preview_2.png','C:\\Users\\We\\assets\\preview_3.png'];
async function setFile(p,sel,path){
 const doc=await p.send('DOM.getDocument',{depth:-1,pierce:true});
 const q=await p.send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:sel});
 if(!q||!q.nodeId)return 0;
 await p.send('DOM.setFileInputFiles',{files:[path],nodeId:q.nodeId});return 1;
}
async function type(p,t){for(const ch of t){await p.send('Input.dispatchKeyEvent',{type:'keyDown',text:ch,unmodifiedText:ch,key:ch});await p.send('Input.dispatchKeyEvent',{type:'keyUp',key:ch});}}
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/What the prompts actually produce|Gallery/i.test(e.innerText));s.click();return 1})()`);
 await sleep(4000);
 for(let i=1;i<=3;i++){
   const g=`document.querySelectorAll('.js-group-item')[${i-1}]`;
   await p.ev(`(()=>{const g=${g};if(g.querySelector('.js-panel-collapse:not(.in)'))g.querySelector('.js-panel-heading').click();return 1})()`);
   await sleep(1300);
   await p.ev(`(()=>{const g=${g};const b=[...g.querySelectorAll('button,a')].find(e=>(e.innerText||'').trim()==='Replace');if(!b)return 0;b.click();return 1})()`);
   await sleep(3500);
   await setFile(p,'.media-panel-library .upload-image-container input[type=file]',FILES[i-1]);
   await sleep(10000);
   const pick=await p.ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')].filter(x=>x.offsetParent!==null);if(!imgs.length)return 0;imgs[imgs.length-1].click();return imgs.length})()`);
   await sleep(2000);
   const ch=await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div')].find(e=>(e.innerText||'').trim()==='Choose this image'&&e.offsetParent!==null);if(!b)return 0;b.click();return 1})()`);
   console.log(i,'imgs',pick,'choose',ch);
   await sleep(2500);
 }
 const H='input[placeholder="Type your main heading..."]';
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(H)});el.focus();return 1})()`);
 await p.send('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:65,key:'a',code:'KeyA',modifiers:2});
 await p.send('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:65,key:'a',code:'KeyA',modifiers:2});
 await type(p,'Inside the pack: prompt cards, not filler');
 await sleep(1000);
 await p.ev('document.activeElement.blur()');await sleep(1200);
 const sv=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-save-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0&&r.width>0});if(!b)return 'no';b.click();return 'saved'})()`);
 console.log(sv);await sleep(8000);
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log(pub);await sleep(9000);
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?g6='+Date.now()});await sleep(9000);
 console.log((await p.ev('document.body.innerText')).replace(/\n+/g,' | ').slice(0,300));
 const srcs=await p.ev(`JSON.stringify([...document.querySelectorAll('img.js-gallery-item-image')].map(i=>i.getAttribute('data-src').slice(-36)))`);
 console.log(srcs);
 process.exit(0);
})();
