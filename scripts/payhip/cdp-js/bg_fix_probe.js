const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2000);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Prompt packs/.test(e.innerText));s.click();return 1})()`);
 await sleep(3500);
 const t=await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>(e.innerText||'').trim()==='Background'&&e.offsetParent!==null);if(!b.length)return 'nobg';b[b.length-1].click();return 'bg'})()`);
 console.log(t);await sleep(2000);
 const rep=await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>/^Replace$/.test((e.innerText||'').trim())&&e.offsetParent!==null);if(!b.length)return 'norep';b[b.length-1].click();return 'rep'})()`);
 console.log(rep);await sleep(3000);
 const info=await p.ev(`(()=>{const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]};
  const panel=document.querySelector('.media-panel-library');
  const btns=[...document.querySelectorAll('.media-modal button,.media-panel-library button,.micromodal button,a.modal-button')].map(e=>({t:(e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,20),r:r(e),cls:e.className.toString().slice(0,40)}));
  return JSON.stringify({panelParent:panel?panel.parentElement.className.toString().slice(0,60):'',btns:btns.slice(0,20)})})()`);
 console.log(info.slice(0,1800));process.exit(0);
})();
