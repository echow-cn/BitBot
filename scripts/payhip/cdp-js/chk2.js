const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();
 await p.send('Page.navigate',{url:'https://payhip.com/builder/public'});await sleep(14000);
 console.log('url',await p.ev('location.href'));
 console.log('txt',(await p.ev('document.body.innerText')||'').replace(/\n+/g,' | ').slice(0,400));
 process.exit(0);
})();
