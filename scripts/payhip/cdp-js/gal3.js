const {connect,sleep}=require('./lib.js');
const FILES=['C:\\Users\\We\\assets\\preview_prompt_1.png','C:\\Users\\We\\assets\\preview_prompt_2.png','C:\\Users\\We\\assets\\preview_prompt_3.png'];
async function setFile(p,sel,path){
 const doc=await p.send('DOM.getDocument',{depth:-1,pierce:true});
 const q=await p.send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:sel});
 if(!q||!q.nodeId){console.log('no node',sel);return 0}
 await p.send('DOM.setFileInputFiles',{files:[path],nodeId:q.nodeId});
 return 1;
}
(async()=>{
 const p=await connect();await sleep(1000);
 for(let i=1;i<=3;i++){
   await p.ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${i-1}];const col=g.querySelector('.js-panel-collapse:not(.in)');if(col)g.querySelector('.js-panel-heading').click();return 1})()`);
   await sleep(1500);
   await p.ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${i-1}];const b=[...g.querySelectorAll('button,a')].find(e=>(e.innerText||'').trim()==='Replace');if(!b)return 0;b.click();return 1})()`);
   await sleep(3500);
   const has=await p.ev(`(()=>{const inp=document.querySelector('.media-panel-library .upload-image-container input[type=file]');return inp?1:0})()`);
   console.log(i,'fileinput',has);
   if(has) await setFile(p,'.media-panel-library .upload-image-container input[type=file]',FILES[i-1]);
   await sleep(9000);
   const cnt=await p.ev(`document.querySelectorAll('.media-panel-library img').length`);
   console.log(i,'thumbs',cnt);
   const chosen=await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div')].find(e=>(e.innerText||'').trim()==='Choose this image'&&e.offsetParent!==null);if(!b)return 0;b.click();return 1})()`);
   console.log(i,'choose',chosen);
   if(!chosen){
     await p.ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')].filter(i=>i.offsetParent!==null);if(imgs.length){imgs[0].click()}return imgs.length})()`);
     await sleep(1500);
     console.log(i,'choose2',await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div')].find(e=>(e.innerText||'').trim()==='Choose this image'&&e.offsetParent!==null);if(!b)return 0;b.click();return 1})()`));
   }
   await sleep(2500);
   console.log(i,'img now',await p.ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${i-1}];const im=g.querySelector('img');return im?im.src.slice(-30):'none'})()`));
 }
 process.exit(0);
})();
