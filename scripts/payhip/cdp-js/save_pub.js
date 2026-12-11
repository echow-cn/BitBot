const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(3000);
 const sv=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-save-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0&&r.width>0});if(!b)return 'no';b.click();return 'saved'})()`);
 console.log('save',sv);await sleep(6000);
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log('pub',pub);await sleep(9000);
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?v='+Date.now()});await sleep(9000);
 const info=await p.ev(`(()=>{const w=[...document.querySelectorAll('.js-section-wrapper')].find(e=>/art director/i.test(e.innerText));if(!w)return 'nosection';const im=w.querySelector('.section-image img')||w.querySelector('img');return JSON.stringify({txt:w.innerText.replace(/\\s+/g,' ').slice(0,180),img:im?im.currentSrc.slice(0,150):''})})()`);
 console.log(info);process.exit(0);
})();
