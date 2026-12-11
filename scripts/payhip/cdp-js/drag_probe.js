const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2000);
 const info=await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')];return JSON.stringify(s.map(e=>({txt:(e.innerText||'').replace(/\\s+/g,' ').slice(0,30),cls:e.className.slice(0,60),html:e.innerHTML.slice(0,220)})))})()`);
 p.save('dp',info);console.log(info.slice(0,3000));process.exit(0);
})();
