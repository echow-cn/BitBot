const {connect,openBuilder,sleep}=require('./lib.js');
const FILES=['C:\\Users\\We\\assets\\preview_1.png','C:\\Users\\We\\assets\\preview_2.png','C:\\Users\\We\\assets\\preview_3.png'];
async function upload(p,path){
 const doc=await p.send('DOM.getDocument',{depth:-1,pierce:true});
 const q=await p.send('DOM.querySelectorAll',{nodeId:doc.root.nodeId,selector:'input[type=file]'});
 for(const id of q.nodeIds){await p.send('DOM.setFileInputFiles',{files:[path],nodeId:id});}
}
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(3000);
 console.log('sec',await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].map(e=>e.innerText.replace(/\\s+/g,' ').slice(0,30));return JSON.stringify(s)})()`));
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Inside the pack|prompts actually/i.test(e.innerText));if(!s)return 0;s.click();return 1})()`);
 await sleep(4000);
 console.log('items',await p.ev(`document.querySelectorAll('.js-group-item').length`));
 for(let i=1;i<=3;i++){
  const g=`document.querySelectorAll('.js-group-item')[${i-1}]`;
  await p.ev(`(()=>{const g=${g};if(g.querySelector('.js-panel-collapse:not(.in)'))g.querySelector('.js-panel-heading').click();return 1})()`);
  await sleep(1200);
  await p.ev(`(()=>{const g=${g};const b=[...g.querySelectorAll('button,a')].find(e=>(e.innerText||'').trim()==='Replace');if(!b)return 0;b.click();return 1})()`);
  await sleep(3500);
  await upload(p,FILES[i-1]);
  await sleep(11000);
  const last=await p.ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')].filter(x=>!x.src.includes('.svg'));if(!imgs.length)return 'none';imgs[imgs.length-1].click();return imgs[imgs.length-1].src.slice(-32)})()`);
  console.log(i,'pick',last);
  await sleep(1800);
  console.log(i,'choose',await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].find(e=>(e.innerText||'').trim()==='Choose this image'&&e.offsetParent!==null);if(!b)return 0;b.click();return 1})()`));
  await sleep(2500);
 }
 console.log('prev',await p.ev(`(()=>{const f=document.querySelector('.preview-iframe');return JSON.stringify([...f.contentDocument.querySelectorAll('img')].map(i=>i.src.slice(-28)).slice(3,7))})()`));
 process.exit(0);
})();
