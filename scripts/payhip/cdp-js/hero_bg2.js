const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await sleep(1200);
 const cur=await p.ev(`(()=>{const el=document.querySelector('input[placeholder="Type your heading..."]');return el?el.value:'none'})()`);
 console.log('heading now:',cur);
 const dump=await p.ev(`(()=>{const box=[...document.querySelectorAll('.js-background, .background-panel, .js-panel')];const b=[...document.querySelectorAll('button,.btn')].find(e=>(e.innerText||'').trim()==='Background'&&e.getBoundingClientRect().width>0);
  if(b){b.click()}
  return 'clicked'})()`);
 console.log(dump);await sleep(2500);
 const rows=await p.ev(`(()=>{const out=[];document.querySelectorAll('input').forEach(i=>{if(i.offsetParent===null)return;const r=i.getBoundingClientRect();if(r.x<420)out.push({ph:i.placeholder,v:i.value.slice(0,20),y:Math.round(r.y)})});return JSON.stringify(out)})()`);
 console.log(rows);
 process.exit(0);
})();
