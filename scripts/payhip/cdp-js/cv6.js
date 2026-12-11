const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 const t=list.find(z=>z.type==='page');
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={},chooser=null,loaded=false;
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened')chooser=d.params;if(d.method==='Page.loadEventFired')loaded=true;if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result?r.result.value:undefined};
 await send('Page.enable');await send('DOM.enable');
 await send('Page.setInterceptFileChooserDialog',{enabled:true});
 await send('Page.navigate',{url:'https://payhip.com/product/edit/uT2rY'});
 for(let i=0;i<20;i++){await sleep(2500);if(loaded)break}
 await sleep(5000);
 console.log('T='+await ev('document.title'));
 console.log('SHIM='+await ev("document.querySelectorAll('.moxie-shim').length")+' PREV='+await ev("[].map.call(document.querySelectorAll('.js-preview-image img'),function(x){return x.src.split('/').pop()}).join(',')"));
 const boxS=await ev("(function(){var ss=[...document.querySelectorAll('.moxie-shim')].filter(function(s){var r=s.getBoundingClientRect();return r.width>20&&r.height>20});var s=ss[0];if(!s)return 'null';s.scrollIntoView({block:'center'});var r=s.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()");
 console.log('BOX='+boxS);
 const box=JSON.parse(boxS||'null');
 if(box){
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:box.x,y:box.y,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:box.x,y:box.y,button:'left',clickCount:1});
  for(let i=0;i<10&&!chooser;i++)await sleep(1000);
  console.log('CHOOSER='+(chooser?'yes':'no'));
  if(chooser){
   await send('DOM.setFileInputFiles',{files:['C:\\Users\\We\\physical-cover.png'],backendNodeId:chooser.backendNodeId});
   for(let i=0;i<12;i++){await sleep(4000);const s=await ev("[].map.call(document.querySelectorAll('.js-preview-image img'),function(x){return x.src.split('/').pop()}).join(',')");console.log('UP'+i+'='+s);if(/\.png/.test(s)&&!/loading/.test(s))break}
  }
 }
 await sleep(5000);
 console.log('BTNS='+await ev("[].map.call(document.querySelectorAll('form input[type=submit],form button[type=submit]'),function(b){return (b.value||b.innerText||'').trim()+'/v'+(b.offsetParent!==null)}).join(' , ')"));
 console.log('SAVE='+await ev("(function(){var b=[...document.querySelectorAll('form input[type=submit],form button[type=submit]')].filter(function(x){return /^save$/i.test((x.value||x.innerText||'').trim())});if(!b.length)return 'NONE';b[0].click();return 'ok'})()"));
 await sleep(15000);
 console.log('URL='+await ev('location.href'));
 ws.close();process.exit(0)})();
