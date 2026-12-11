const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await sleep(1200);
 const r=await p.ev(`(()=>{const h=document.querySelectorAll('.js-group-item .js-panel-heading');if(!h.length)return 'no';h[0].click();return h.length})()`);
 console.log('heads',r);await sleep(2500);
 const info=await p.ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[0];const vis=e=>e.offsetParent!==null;
  return JSON.stringify({html:g.innerHTML.slice(0,1600),
   inputs:[...g.querySelectorAll('input,textarea')].map(i=>({ph:i.placeholder,cls:i.className.slice(0,40)})),
   ce:[...g.querySelectorAll('[contenteditable]')].map(x=>({cls:x.className.slice(0,25),t:x.innerText.slice(0,30)}))})})()`);
 console.log(info.slice(0,2500));process.exit(0);
})();
