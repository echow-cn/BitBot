const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await sleep(1500);
 const info=await p.ev(`(()=>{const w=[...document.querySelectorAll('.js-section-wrapper')].find(e=>/Prompt packs/.test(e.innerText||''));
  if(!w)return 'none';
  const bg=w.querySelector('.section-background-image');
  const ov=w.querySelector('.section-background-overlay');
  const h=w.querySelector('h1,h2,.section-heading,[class*=heading]');
  const t=w.querySelectorAll('p,div');
  const cs=e=>e?getComputedStyle(e):{};
  return JSON.stringify({bgImg:bg?cs(bg).backgroundImage.slice(0,160):'',ovOpacity:ov?cs(ov).opacity+' '+cs(ov).backgroundColor:'',h:{txt:h?h.innerText.slice(0,50):'',fs:h?cs(h).fontSize:'',color:h?cs(h).color:'',lh:h?cs(h).lineHeight:''}, pad:cs(w).padding, imgSize:bg?bg.getBoundingClientRect().height:0, secH:w.getBoundingClientRect().height, html:w.innerHTML.slice(0,600)})})()`);
 p.save('hs',info);console.log(info.slice(0,2500));process.exit(0);
})();
