const {connect,openBuilder,sleep}=require('./lib.js');
async function setFile(p, selector, path){
  await p.send('DOM.enable');
  const doc = await p.send('DOM.getDocument',{depth:-1});
  const q = await p.send('DOM.querySelector',{nodeId:doc.root.nodeId, selector});
  if(!q||!q.nodeId) return 'nonode';
  await p.send('DOM.setFileInputFiles',{files:[path], nodeId:q.nodeId});
  return 'ok';
}
async function realType(p, sel, text){
  await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});el.focus();el.select();return 1})()`);
  await p.send('Input.insertText',{text});
  await sleep(300);
  await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});el.blur();return 1})()`);
  await sleep(500);
  return p.ev(`document.querySelector(${JSON.stringify(sel)}).value`);
}
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2000);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/About Me/.test(e.innerText));s.click();return 1})()`);
 await sleep(4000);
 console.log('name',await realType(p,'input[placeholder="Type your name or company name..."]','Wee Store'));
 const copy=`I am a working e-commerce art director shipping product visuals, ad creatives and short-form video for DTC brands every week. Every pack in this store is the exact prompt set, LoRA recipe or automation template I use in production. Tested, documented, and updated. Download it, run it, publish the same day.`;
 console.log('q',await p.ev(`(()=>{const ed=document.querySelector('.ql-editor');ed.focus();document.execCommand('selectAll');document.execCommand('insertText',false,${JSON.stringify(copy)});return ed.innerText.slice(0,60)})()`));
 await sleep(800);
 // replace avatar
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>/^Replace$/.test((e.innerText||'').trim())&&e.getBoundingClientRect().width>0);b[b.length-1].click();return 1})()`);
 await sleep(2500);
 await setFile(p,'.media-panel-library .upload-image-container input[type=file]','C:\\Users\\We\\assets\\logo-512.png');
 await sleep(8000);
 console.log('pick',await p.ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')].filter(i=>/s3\\.amazonaws/.test(i.src));if(!imgs.length)return 'no';imgs[imgs.length-1].click();return imgs.length})()`));
 await sleep(2500);
 console.log('choose',await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(e=>/^Choose this image$/i.test((e.innerText||'').trim())&&e.getBoundingClientRect().width>0);if(!b)return 'no';b.click();return 'ok'})()`));
 await sleep(2500);
 const prev=await p.ev(`(()=>{const f=document.querySelector('.preview-iframe');try{const w=[...f.contentDocument.querySelectorAll('.js-section-wrapper')].find(e=>/Wee Store|About/i.test(e.innerText));return w.innerText.replace(/\\s+/g,' ').slice(0,200)}catch(e){return 'ERR'}})()`);
 console.log('PREVIEW:',prev);
 process.exit(0);
})();
