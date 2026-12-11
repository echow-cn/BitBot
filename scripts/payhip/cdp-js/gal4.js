const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await sleep(800);
 const info=await p.ev(`(()=>{const f=document.querySelector('.preview-iframe');const d=f.contentDocument;const imgs=[...d.querySelectorAll('img')].map(i=>i.src.slice(-45));return JSON.stringify({n:imgs.length,imgs:imgs.slice(0,15)})})()`);
 console.log(info);
 process.exit(0);
})();
