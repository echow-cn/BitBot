const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?x='+Date.now()});await sleep(9000);
 const info=await p.ev(`(()=>{const vis=e=>e.offsetParent!==null;
  const cardSel=['.product-item','.js-product-item','.collection .product','[class*=product-card]'];
  const counts=cardSel.map(s=>s+'='+document.querySelectorAll(s).length).join(',');
  const secs=[...document.querySelectorAll('section,[class*=section]')].filter(vis).slice(0,20).map(e=>e.className.toString().slice(0,40)+' :: '+(e.innerText||'').replace(/\\s+/g,' ').slice(0,60));
  return JSON.stringify({counts,secs,text:document.body.innerText.replace(/\\n+/g,' | ').slice(0,1200)})})()`);
 p.save('ip',info);console.log(info.slice(0,3000));process.exit(0);
})();
