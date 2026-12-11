const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
async function setFile(p, selector, path){
  await p.send('DOM.enable');
  const doc = await p.send('DOM.getDocument',{depth:-1});
  const q = await p.send('DOM.querySelector',{nodeId:doc.root.nodeId, selector});
  if(!q || !q.nodeId) return 'no node';
  await p.send('DOM.setFileInputFiles',{files:[path], nodeId:q.nodeId});
  return 'set '+q.nodeId;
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
 console.log(await setFile(p,'.media-panel-library .upload-image-container input[type=file]','C:\\Users\\We\\assets\\hero_bg.png'));
 await sleep(9000);
 const info=await p.ev(`(()=>{const panel=document.querySelector('.media-panel-library');return JSON.stringify({text:(panel?panel.innerText:'').replace(/\\s+/g,' ').slice(0,300), imgs:[...document.querySelectorAll('.media-panel-library img')].map(i=>i.src.slice(0,110)).slice(0,8), btns:[...document.querySelectorAll('.media-panel-library button,.media-panel-library a')].map(b=>(b.innerText||'').trim()).filter(Boolean).slice(0,15)})})()`);
 p.save('upl',info);await p.shot('upl');console.log(info.slice(0,1500));process.exit(0);
})();
