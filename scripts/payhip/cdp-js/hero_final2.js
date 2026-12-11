const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
async function setVal(p,sel,val){return p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});if(!el)return 'no';const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;s.call(el,${JSON.stringify(val)});el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return el.value})()`)}
async function setFile(p, selector, path){
  await p.send('DOM.enable');
  const doc = await p.send('DOM.getDocument',{depth:-1});
  const q = await p.send('DOM.querySelector',{nodeId:doc.root.nodeId, selector});
  await p.send('DOM.setFileInputFiles',{files:[path], nodeId:q.nodeId});
}
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Add section');await sleep(3000);
 await p.ev(`(()=>{document.querySelector('.section-picker-iframe').contentDocument.querySelectorAll('.builder-section-picker-modal-preview-item')[0].click();return 1})()`);
 await sleep(5000);
 await setVal(p,'input[placeholder="Type your heading..."]','Prompt packs that ship real commercial work');
 await setVal(p,'input[placeholder="Type your button text..."]','Browse the packs');
 await p.ev(`(()=>{const ed=document.querySelector('.ql-editor');ed.focus();document.execCommand('selectAll');document.execCommand('insertText',false,'160 tested prompts for e-commerce imagery, portraits and interiors. Instant download, commercial license, lifetime updates.');return 1})()`);
 await sleep(600);
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>(e.innerText||'').trim()==='Background'&&e.offsetParent!==null);b[b.length-1].click();return 1})()`);
 await sleep(1500);
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>/^Replace$/.test((e.innerText||'').trim())&&e.offsetParent!==null);b[b.length-1].click();return 1})()`);
 await sleep(2500);
 await setFile(p,'.media-panel-library .upload-image-container input[type=file]','C:\\Users\\We\\assets\\hero_bg.png');
 await sleep(9000);
 await p.ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')].filter(i=>/s3\\.amazonaws/.test(i.src));if(!imgs.length)return 0;imgs[imgs.length-1].click();return 1})()`);
 await sleep(2000);
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>/^Apply Changes$/.test((e.innerText||'').trim())&&e.offsetParent!==null&&e.getBoundingClientRect().x>0);if(!b.length)return 0;b[0].click();return 1})()`);
 await sleep(3000);
 const sv=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-save-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0&&r.width>0});if(!b)return 'no';b.click();return b.innerText.trim()})()`);
 console.log('save',sv);await sleep(5000);
 const s=await p.ev(`JSON.stringify([...document.querySelectorAll('.js-section')].map(e=>(e.innerText||'').replace(/\\s+/g,' ').slice(0,40)))`);
 console.log(s);
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log(pub);await sleep(6000);
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore'});await sleep(8000);
 p.save('store2_txt',await p.ev('document.body.innerText.slice(0,900)'));
 console.log('done');process.exit(0);
})();
