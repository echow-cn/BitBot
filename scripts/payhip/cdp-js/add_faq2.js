const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await clickByText(p,'Add section');await sleep(4000);
 await p.ev(`(()=>{const d=document.querySelector('.section-picker-iframe').contentDocument;const a=[...d.querySelectorAll('a.js-content-section-family-link')].find(e=>(e.innerText||'').trim()==='FAQs');a.click();return 1})()`);
 await sleep(3000);
 await p.ev(`(()=>{const d=document.querySelector('.section-picker-iframe').contentDocument;d.querySelectorAll('.builder-section-picker-modal-preview-item')[0].click();return 1})()`);
 await sleep(5000);
 const info=await p.ev(`(()=>{const vis=e=>e.offsetParent!==null;return JSON.stringify({body:document.body.innerText.replace(/\\n+/g,' | ').slice(0,700),
  inputs:[...document.querySelectorAll('input[type=text],textarea')].filter(vis).map(i=>({ph:i.placeholder,v:i.value.slice(0,40)})),
  ce:[...document.querySelectorAll('[contenteditable]')].filter(vis).map(x=>({cls:x.className.slice(0,30),t:x.innerText.slice(0,40)})),
  btns:[...document.querySelectorAll('button,a')].filter(vis).map(b=>(b.innerText||'').replace(/\\s+/g,' ').trim()).filter(x=>x&&x.length<25).slice(0,30)})})()`);
 p.save('faq2',info);console.log(info.slice(0,2600));process.exit(0);
})();
