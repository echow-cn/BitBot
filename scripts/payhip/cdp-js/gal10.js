const {connect,openBuilder,sleep}=require('./lib.js');
const FILES=['C:\\Users\\We\\assets\\preview_prompt_1.png','C:\\Users\\We\\assets\\preview_prompt_2.png','C:\\Users\\We\\assets\\preview_prompt_3.png'];
async function upload(p,path){
 const doc=await p.send('DOM.getDocument',{depth:-1,pierce:true});
 const q=await p.send('DOM.querySelectorAll',{nodeId:doc.root.nodeId,selector:'input[type=file]'});
 for(const id of q.nodeIds){await p.send('DOM.setFileInputFiles',{files:[path],nodeId:id});}
}
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 console.log('sec',await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].map(e=>e.innerText.replace(/\\s+/g,' ').slice(0,34));return JSON.stringify(s)})()`));
 console.log('click',await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Inside the pack/i.test(e.innerText));if(!s)return 0;s.click();return 1})()`));
 await sleep(4500);
 console.log('items',await p.ev(`document.querySelectorAll('.js-group-item').length`));
 for(let i=1;i<=3;i++){
  const g=`document.querySelectorAll('.js-group-item')[${i-1}]`;
  await p.ev(`(()=>{const g=${g};if(!g)return 0;const c=g.querySelector('.js-panel-collapse');if(c&&!c.className.includes('in'))g.querySelector('.js-panel-heading').click();return 1})()`);
  await sleep(1500);
  console.log(i,'replace',await p.ev(`(()=>{const g=${g};const b=[...g.querySelectorAll('button,a')].find(e=>(e.innerText||'').trim()==='Replace');if(!b)return 0;b.click();return 1})()`));
  await sleep(4000);
  await upload(p,FILES[i-1]);
  await sleep(12000);
  console.log(i,'pick',await p.ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')].filter(x=>/s3\\.amazonaws/.test(x.src));if(!imgs.length)return 'none';imgs[imgs.length-1].click();return imgs[imgs.length-1].src.slice(-30)})()`));
  await sleep(2000);
  console.log(i,'choose',await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].find(e=>(e.innerText||'').trim()==='Choose this image'&&e.offsetParent!==null);if(!b)return 0;b.click();return 1})()`));
  await sleep(3000);
 }
 console.log('save',await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>/^Save Changes$/.test((e.innerText||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[b.length-1].click();return 1})()`));
 await sleep(7000);
 console.log('publish',await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>/^Publish$/.test((e.innerText||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[0].click();return 1})()`));
 await sleep(8000);
 console.log('prev',await p.ev(`(()=>{const f=document.querySelector('.js-preview-iframe');return JSON.stringify([...f.contentDocument.querySelectorAll('img')].map(i=>[i.src.slice(-24),i.naturalWidth,i.naturalHeight,i.clientWidth,i.clientHeight]))})()`));
 process.exit(0);
})();
