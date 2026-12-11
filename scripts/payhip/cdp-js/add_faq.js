const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await clickByText(p,'Add section');await sleep(3500);
 const c=await p.ev(`(()=>{const d=document.querySelector('.section-picker-iframe').contentDocument;
  const el=[...d.querySelectorAll('a,button,div,li,span')].find(e=>(e.innerText||'').trim()==='FAQs'&&e.getBoundingClientRect().width>0);
  if(!el)return 'no';el.click();return 'ok'})()`);
 console.log('cat',c);await sleep(2500);
 const items=await p.ev(`(()=>{const d=document.querySelector('.section-picker-iframe').contentDocument;const it=[...d.querySelectorAll('.builder-section-picker-modal-preview-item')];return JSON.stringify(it.map((e,i)=>i+':'+(e.innerText||'').replace(/\\s+/g,' ').slice(0,20)))})()`);
 console.log('items',items);
 await p.ev(`(()=>{const d=document.querySelector('.section-picker-iframe').contentDocument;const it=[...d.querySelectorAll('.builder-section-picker-modal-preview-item')];it[0].click();return 1})()`);
 await sleep(5500);
 const info=await p.ev(`(()=>{const vis=e=>e.offsetParent!==null;return JSON.stringify({body:document.body.innerText.replace(/\\n+/g,' | ').slice(0,800),
  inputs:[...document.querySelectorAll('input[type=text],textarea')].filter(vis).map(i=>({ph:i.placeholder,v:i.value.slice(0,50)})),
  ce:[...document.querySelectorAll('[contenteditable]')].filter(vis).map(x=>x.innerText.slice(0,60)),
  btns:[...document.querySelectorAll('button,a')].filter(vis).map(b=>(b.innerText||'').trim()).filter(x=>x&&x.length<25).slice(0,30)})})()`);
 p.save('faq1',info);console.log(info.slice(0,2500));process.exit(0);
})();
