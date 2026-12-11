const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();
 console.log('url',await p.ev('location.href'));
 console.log('txt',(await p.ev('document.body.innerText')).replace(/\n+/g,' | ').slice(0,300));
 process.exit(0);
})();
