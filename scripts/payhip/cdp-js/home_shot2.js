const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?s3='+Date.now()});await sleep(8000);
 await p.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1200,deviceScaleFactor:1,mobile:false});
 for(let y=0;y<3000;y+=600){await p.ev(`window.scrollTo(0,${y})`);await sleep(900);}
 await p.ev('window.scrollTo(0,0)');await sleep(1500);
 const h=await p.ev('document.body.scrollHeight');
 await p.send('Emulation.setDeviceMetricsOverride',{width:1440,height:Math.min(h,3500),deviceScaleFactor:1,mobile:false});await sleep(1500);
 for(let y=0;y<h;y+=600){await p.ev(`window.scrollTo(0,${y})`);await sleep(500);}
 await p.ev('window.scrollTo(0,0)');await sleep(1200);
 const s=await p.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
 require('fs').writeFileSync('C:\\Users\\We\\home3.png',Buffer.from(s.data,'base64'));
 console.log('done',h);process.exit(0);
})();
