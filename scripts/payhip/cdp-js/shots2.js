const http=require('http'),fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function cdp(path,method){return new Promise(res=>{const r=http.request({host:'127.0.0.1',port:9222,path,method,timeout:20000},rr=>{let d='';rr.on('data',c=>d+=c);rr.on('end',()=>res(d))});r.on('error',()=>res(''));r.end();});}
(async()=>{
 const raw=await cdp('/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),'PUT');
 let id='';try{id=JSON.parse(raw).id}catch(e){console.log('FAIL');return;}
 await sleep(9000);
 const list=JSON.parse(await cdp('/json/list','GET')||'[]');const t=list.find(x=>x.id===id);
 const ws=new WebSocket(t.webSocketDebuggerUrl);let n=0;const p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,pa={})=>new Promise(r=>{const i=++n;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:pa}))});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await send('Runtime.evaluate',{expression:`window.scrollTo(0,0);1`});
 await sleep(2500);
 let r=await send('Page.captureScreenshot',{format:'png'});
 fs.writeFileSync('C:/Users/We/shot_hero.png',Buffer.from(r.data,'base64'));
 await send('Runtime.evaluate',{expression:`(()=>{const g=[...document.querySelectorAll('*')].find(e=>e.children.length===0&&/Inside the pack/.test(e.innerText||''));if(g)g.scrollIntoView({block:'start'});return 1})()`});
 await sleep(3500);
 r=await send('Page.captureScreenshot',{format:'png'});
 fs.writeFileSync('C:/Users/We/shot_gallery.png',Buffer.from(r.data,'base64'));
 console.log('OK');
 ws.close();await cdp('/json/close/'+id,'GET');
})();
