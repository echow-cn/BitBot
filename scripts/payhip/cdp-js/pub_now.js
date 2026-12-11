const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await sleep(3000);
 const back=await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(e=>(e.innerText||'').trim()==='Back'&&e.offsetParent!==null);if(!b)return 'noback';b.click();return 'back'})()`);
 console.log(back);await sleep(3000);
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log(pub);await sleep(9000);
 const toast=await p.ev(`document.body.innerText.slice(0,120)`);
 console.log('top:',toast.replace(/\n/g,' | '));
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?t='+Date.now()});await sleep(9000);
 console.log((await p.ev('document.body.innerText')).replace(/\n/g,' | ').slice(0,700));
 process.exit(0);
})();
