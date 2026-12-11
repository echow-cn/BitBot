const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
const setVal=async(p,sel,val)=>p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});if(!el)return 'no';const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;s.call(el,${JSON.stringify(val)});el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return el.value})()`);
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Add section');await sleep(3000);
 await p.ev(`(()=>{document.querySelector('.section-picker-iframe').contentDocument.querySelectorAll('.builder-section-picker-modal-preview-item')[0].click();return 1})()`);
 await sleep(5000);
 console.log('head:',await setVal(p,'input[placeholder="Type your heading..."]','Prompt packs that ship real commercial work'));
 console.log('btn:',await setVal(p,'input[placeholder="Type your button text..."]','Browse the packs'));
 const q=await p.ev(`(()=>{const ed=document.querySelector('.ql-editor');if(!ed)return 'no';ed.focus();document.execCommand('selectAll');document.execCommand('insertText',false,'160 tested prompts for e-commerce imagery, portraits and interiors. Instant download, commercial license, lifetime updates.');return ed.innerText.slice(0,120)})()`);
 console.log('quill:',q);
 await sleep(800);
 // open Background
 const bg=await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>(e.innerText||'').trim()==='Background'&&e.offsetParent!==null);if(!b.length)return 'none';b[b.length-1].click();return 'clicked'})()`);
 console.log('bg:',bg);await sleep(2500);
 const info=await p.ev(`(()=>{const vis=e=>e.offsetParent!==null;const files=[...document.querySelectorAll('input[type=file]')].map(i=>({vis:vis(i),cls:i.className,id:i.id}));const txt=document.body.innerText.slice(-600);return JSON.stringify({files,txt})})()`);
 p.save('bgp',info);await p.shot('bgp');console.log(info.slice(0,1500));process.exit(0);
})();
