const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?f2='+Date.now()});await sleep(9000);
 const info=await p.ev(`(()=>{const h=document.body.innerText;const imgs=[...document.querySelectorAll('img')].map(i=>i.src.slice(-40));return JSON.stringify({hasGal:/What the prompts actually produce/.test(h), imgs:imgs.slice(0,12), h:document.body.scrollHeight})})()`);
 console.log(info);
 await p.send('Emulation.setDeviceMetricsOverride',{width:1440,height:3000,deviceScaleFactor:1,mobile:false});await sleep(2500);
 const s=await p.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
 require('fs').writeFileSync('C:\\Users\\We\\home2.png',Buffer.from(s.data,'base64'));
 process.exit(0);
})();
