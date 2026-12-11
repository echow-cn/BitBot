const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await clickByText(p,'Add section');await sleep(3500);
 const info=await p.ev(`(()=>{const f=document.querySelector('.section-picker-iframe');if(!f)return 'noiframe';const d=f.contentDocument;
  const cats=[...d.querySelectorAll('.builder-section-picker-modal-sidebar-item,a,button')].map(e=>(e.innerText||'').replace(/\\s+/g,' ').trim()).filter(x=>x&&x.length<30).slice(0,40);
  const items=[...d.querySelectorAll('.builder-section-picker-modal-preview-item')].map(e=>(e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,30));
  return JSON.stringify({cats,items})})()`);
 console.log(info.slice(0,2000));process.exit(0);
})();
