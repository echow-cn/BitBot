const {connect,sleep}=require('./lib.js');
const FILES=['C:\\Users\\We\\assets\\preview_1.png','C:\\Users\\We\\assets\\preview_2.png','C:\\Users\\We\\assets\\preview_3.png'];
async function upload(p,path){
 const doc=await p.send('DOM.getDocument',{depth:-1,pierce:true});
 const q=await p.send('DOM.querySelectorAll',{nodeId:doc.root.nodeId,selector:'input[type=file]'});
 for(const id of q.nodeIds){
   await p.send('DOM.setFileInputFiles',{files:[path],nodeId:id});
 }
}
(async()=>{
 const p=await connect();await sleep(800);
 // currently panel open with preview_1 uploaded for item 1
 let done=await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].find(e=>(e.innerText||'').trim()==='Choose this image'&&e.offsetParent!==null);if(!b)return 0;b.click();return 1})()`);
 console.log('item1 choose',done);await sleep(2500);
 for(let i=2;i<=3;i++){
   const g=`document.querySelectorAll('.js-group-item')[${i-1}]`;
   await p.ev(`(()=>{const g=${g};if(g.querySelector('.js-panel-collapse:not(.in)'))g.querySelector('.js-panel-heading').click();return 1})()`);
   await sleep(1200);
   await p.ev(`(()=>{const g=${g};const b=[...g.querySelectorAll('button,a')].find(e=>(e.innerText||'').trim()==='Replace');b.click();return 1})()`);
   await sleep(3500);
   await upload(p,FILES[i-1]);
   await sleep(12000);
   const info=await p.ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')];const real=imgs.filter(x=>!x.src.includes('upload-image.svg'));return JSON.stringify({n:real.length,last:real.length?real[real.length-1].src.slice(-40):''})})()`);
   console.log(i,'lib',info);
   await p.ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')].filter(x=>!x.src.includes('upload-image.svg'));if(imgs.length)imgs[imgs.length-1].click();return 1})()`);
   await sleep(1800);
   console.log(i,'choose',await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].find(e=>(e.innerText||'').trim()==='Choose this image'&&e.offsetParent!==null);if(!b)return 0;b.click();return 1})()`));
   await sleep(2500);
   console.log('prev',await p.ev(`JSON.stringify([...document.querySelector('.preview-iframe').contentDocument.querySelectorAll('img')].map(i=>i.src.slice(-30)).slice(3,7))`));
 }
 const sv=await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,input[type=submit]')].find(e=>/^Save Changes$/.test((e.innerText||e.value||'').trim())&&e.offsetParent!==null);if(!b)return 'no';b.click();return 'saved'})()`);
 console.log(sv);await sleep(8000);
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log(pub);await sleep(9000);
 process.exit(0);
})();
