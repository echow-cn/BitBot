const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(e=>{const r=e.getBoundingClientRect();return (e.innerText||'').trim()==='Discard changes'&&r.width>0});if(b)b.click();return 1})()`);
 await sleep(2000);
 await clickByText(p,'Add section');await sleep(4000);
 const info=await p.ev(`(()=>{const d=document.querySelector('.section-picker-iframe').contentDocument;
   const el=[...d.querySelectorAll('*')].filter(e=>(e.innerText||'').trim()==='FAQs'&&e.children.length<3&&e.getBoundingClientRect().width>0);
   return JSON.stringify(el.map(e=>({tag:e.tagName,cls:e.className.toString().slice(0,70),r:e.getBoundingClientRect().width})))})()`);
 console.log(info);
 const cls=JSON.parse(info)[0].cls.split(' ')[0];
 console.log('click cls',cls);
 await p.ev(`(()=>{const d=document.querySelector('.section-picker-iframe').contentDocument;const el=d.querySelector('.${cls}');const t=[...d.querySelectorAll('.${cls}')].find(e=>(e.innerText||'').trim()==='FAQs');(t||el).click();return 1})()`);
 await sleep(3000);
 console.log(await p.ev(`(()=>{const d=document.querySelector('.section-picker-iframe').contentDocument;const it=[...d.querySelectorAll('.builder-section-picker-modal-preview-item')];return JSON.stringify(it.map(e=>(e.innerText||'').replace(/\\s+/g,' ').slice(0,25)))+' classes:'+[...new Set(it.map(e=>e.className))].join('|')})()`));
 process.exit(0);
})();
