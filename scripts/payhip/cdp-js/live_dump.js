const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await sleep(1000);
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?k='+Date.now()});await sleep(9000);
 const t=await p.ev('document.body.innerText');
 console.log(t.replace(/\n+/g,' | ').slice(0,1600));
 p.shot('live_now');process.exit(0);
})();
