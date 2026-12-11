const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
async function setFile(p, selector, path){
  await p.send('DOM.enable');
  const doc = await p.send('DOM.getDocument',{depth:-1});
  const q = await p.send('DOM.querySelector',{nodeId:doc.root.nodeId, selector});
  await p.send('DOM.setFileInputFiles',{files:[path], nodeId:q.nodeId});
  return 'ok';
}
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Add section');await sleep(3000);
 await p.ev(`(()=>{document.querySelector('.section-picker-iframe').contentDocument.querySelectorAll('.builder-section-picker-modal-preview-item')[0].click();return 1})()`);
 await sleep(4500);
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>(e.innerText||'').trim()==='Background'&&e.offsetParent!==null);b[b.length-1].click();return 1})()`);
 await sleep(1500);
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>/^Replace$/.test((e.innerText||'').trim())&&e.offsetParent!==null);b[b.length-1].click();return 1})()`);
 await sleep(2500);
 await setFile(p,'.media-panel-library .upload-image-container input[type=file]','C:\\Users\\We\\assets\\hero_bg.png');
 await sleep(9000);
 const click=await p.ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')].filter(i=>/s3\\.amazonaws/.test(i.src));if(!imgs.length)return 'noimg';imgs[imgs.length-1].click();return 'img clicked'})()`);
 console.log(click);await sleep(2500);
 const info=await p.ev(`(()=>{const vis=e=>e.offsetParent!==null;return JSON.stringify({btns:[...document.querySelectorAll('button,a')].filter(vis).map(b=>(b.innerText||'').trim()).filter(x=>/choose|apply|use|select|insert/i.test(x)).slice(0,10), txt:document.body.innerText.slice(-300)})})()`);
 console.log(info);process.exit(0);
})();
