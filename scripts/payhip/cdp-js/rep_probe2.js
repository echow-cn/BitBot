const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Add section');await sleep(3000);
 await p.ev(`(()=>{document.querySelector('.section-picker-iframe').contentDocument.querySelectorAll('.builder-section-picker-modal-preview-item')[0].click();return 1})()`);
 await sleep(4500);
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>(e.innerText||'').trim()==='Background'&&e.offsetParent!==null);b[b.length-1].click();return 1})()`);
 await sleep(1500);
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>/^Replace$/.test((e.innerText||'').trim())&&e.offsetParent!==null);b[b.length-1].click();return 1})()`);
 await sleep(2500);
 const info=await p.ev(`(()=>{const vis=e=>e.offsetParent!==null;
   const files=[...document.querySelectorAll('input[type=file]')].map(i=>{let p=i,chain=[];for(let k=0;k<4;k++){p=p.parentElement;if(!p)break;chain.push(p.className.toString().slice(0,40))}return {id:i.id,vis:vis(i),chain}});
   const dlg=document.querySelector('.micromodal-slide.is-open');
   return JSON.stringify({files, dlgText:(dlg?dlg.innerText:'').replace(/\\s+/g,' ').slice(0,400), dlgCls:dlg?dlg.querySelector('.modal-container,.micromodal-slide *').className:''})})()`);
 p.save('rep2',info);console.log(info.slice(0,2500));process.exit(0);
})();
