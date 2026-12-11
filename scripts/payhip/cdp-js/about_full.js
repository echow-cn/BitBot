const {connect,openBuilder,sleep}=require('./lib.js');
async function setFile(p, selector, path){
  await p.send('DOM.enable');
  const doc = await p.send('DOM.getDocument',{depth:-1});
  const q = await p.send('DOM.querySelector',{nodeId:doc.root.nodeId, selector});
  if(!q||!q.nodeId) return 'nonode';
  await p.send('DOM.setFileInputFiles',{files:[path], nodeId:q.nodeId});
  return 'ok';
}
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/About Me/.test(e.innerText));s.click();return 1})()`);
 await sleep(4000);
 const nameSel='input[placeholder="Type your name or company name..."]';
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(nameSel)});el.focus();el.select();return 1})()`);
 await p.send('Input.insertText',{text:'Wee Store · Digital Assets for E-commerce'});
 await sleep(400);
 await p.send('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:13,key:'Enter',code:'Enter',text:'\r'});
 await p.send('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:13,key:'Enter',code:'Enter'});
 await sleep(1200);
 const copy='I am a working e-commerce art director shipping product visuals, ad creatives and short-form video for DTC brands every week. Every pack here is the exact prompt set, LoRA recipe or automation template I use in production: tested, documented, and updated. Download it, run it, publish the same day.';
 await p.ev(`(()=>{const ed=document.querySelector('.ql-editor');ed.focus();document.execCommand('selectAll');document.execCommand('insertText',false,${JSON.stringify(copy)});return 1})()`);
 await sleep(1200);
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>/^Replace$/.test((e.innerText||'').trim())&&e.getBoundingClientRect().width>0);b[0].click();return 1})()`);
 await sleep(2500);
 await setFile(p,'.media-panel-library .upload-image-container input[type=file]','C:\\Users\\We\\assets\\logo-512.png');
 await sleep(9000);
 console.log('pick',await p.ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')].filter(i=>/s3\\.amazonaws/.test(i.src));imgs[imgs.length-1].click();return imgs.length})()`));
 await sleep(3000);
 const sv=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-save-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0&&r.width>0});if(!b)return 'no';b.click();return 'saved'})()`);
 console.log('save',sv);await sleep(7000);
 const prev=await p.ev(`(()=>{const f=document.querySelector('.preview-iframe');try{const w=[...f.contentDocument.querySelectorAll('.js-section-wrapper')].find(e=>/art director/i.test(e.innerText));const im=w.querySelector('img');return JSON.stringify({txt:w.innerText.replace(/\\s+/g,' ').slice(0,120),img:im?im.currentSrc.slice(0,130):''})}catch(e){return 'ERR'}})()`);
 console.log('prev',prev);
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log('pub',pub);await sleep(9000);
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?v2='+Date.now()});await sleep(9000);
 console.log(await p.ev(`(()=>{const w=[...document.querySelectorAll('.js-section-wrapper')].find(e=>/art director/i.test(e.innerText));if(!w)return 'LOST';const im=w.querySelector('img');return JSON.stringify({txt:w.innerText.replace(/\\s+/g,' ').slice(0,140),img:im?im.currentSrc.slice(0,140):''})})()`));
 process.exit(0);
})();
