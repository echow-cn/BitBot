const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Add section');await sleep(3000);
 const r=await p.ev(`(()=>{const doc=document.querySelector('.section-picker-iframe').contentDocument;
   const items=[...doc.querySelectorAll('.builder-section-picker-modal-preview-item')];
   if(!items.length) return 'none';
   items[0].click(); return 'clicked first of '+items.length;
 })()`);
 console.log(r);await sleep(6000);
 const info=await p.ev(`JSON.stringify({text:document.body.innerText.slice(0,700)})`);
 p.save('afterhero',info);await p.shot('afterhero');console.log(info);process.exit(0);
})();
