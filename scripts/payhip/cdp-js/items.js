const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function clickTab(c,name){
 return evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const a=[...document.querySelectorAll('a,h4,li')].filter(vis).find(e=>{const t=(e.innerText||'').trim();return t===${JSON.stringify(name)}&&e.getBoundingClientRect().top<300});if(!a)return 'NF';a.click();return 'ok'})()`);
}
async function replaceClick(c,idx){
 return evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const btns=[...document.querySelectorAll('.replace-button')].filter(vis);
  if(btns.length<=${idx})return 'NF:'+btns.length;
  btns[${idx}].click();return 'ok:'+btns.length;
 })()`);
}
async function uploadPos(c){
 return evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const d=[...document.querySelectorAll('div,a,span')].filter(vis).find(e=>e.children.length===0&&/^Upload$/.test((e.innerText||'').trim())&&e.getBoundingClientRect().top>40);
  if(!d)return null;const r=d.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)};
 })()`);
}
async function choose(c){
 return evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const b=[...document.querySelectorAll('button,a')].filter(vis).find(e=>/^Choose this image/.test((e.innerText||'').trim()));if(!b)return 'NF';b.click();return 'ok'})()`);
}
(async()=>{
 const c=await tab(/builder\/public/);
 const files=process.argv.slice(2);
 let chooser=null;
 c.ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened')chooser=d.params;});
 await c.send('Page.enable');
 await c.send('Page.setInterceptFileChooserDialog',{enabled:true});
 console.log('TAB',await clickTab(c,'ITEMS'));
 await sleep(2000);
 for(let i=0;i<files.length;i++){
  chooser=null;
  console.log('--- item',i);
  console.log('REPLACE',await replaceClick(c,i));
  await sleep(3000);
  const p=await uploadPos(c);
  console.log('UPLOADBTN',JSON.stringify(p));
  if(!p){continue;}
  for(const type of ['mouseMoved','mousePressed','mouseReleased'])
   await c.send('Input.dispatchMouseEvent',{type,x:p.x,y:p.y,button:type==='mouseMoved'?'none':'left',clickCount:1});
  for(let k=0;k<20&&!chooser;k++)await sleep(400);
  if(!chooser){console.log('NO_CHOOSER');continue;}
  await c.send('DOM.setFileInputFiles',{files:[files[i]],backendNodeId:chooser.backendNodeId});
  console.log('SET_FILE',files[i].split('/').pop());
  await sleep(9000);
  console.log('CHOOSE',await choose(c));
  await sleep(3000);
 }
 c.close();
})();
