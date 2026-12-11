const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await sleep(1000);
 console.log('url',await p.ev('location.href'));
 const n=await p.ev(`document.querySelectorAll('.js-group-item').length`);console.log('items',n);
 const r=await p.ev(`(()=>{const h=document.querySelectorAll('.js-group-item .js-panel-heading');if(!h.length)return 'no';h[0].click();return h.length})()`);
 console.log('clicked',r);await sleep(2500);
 const info=await p.ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[0];return g?g.innerText.replace(/\\s+/g,' ').slice(0,300):'nog'})()`);
 console.log(info);
 const btns=await p.ev(`(()=>{const vis=e=>e.offsetParent!==null;return JSON.stringify([...document.querySelectorAll('.js-group-item')[0].querySelectorAll('button,a,input')].filter(vis).map(b=>({t:(b.innerText||b.value||b.type||'').trim().slice(0,20),ph:b.placeholder||''})))})()`);
 console.log(btns);process.exit(0);
})();
