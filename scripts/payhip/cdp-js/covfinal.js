const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 const t=list.find(z=>z.type==='page');
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={},chooser=null;
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened')chooser=d.params;if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC:'+(r.exceptionDetails.text||'');return r&&r.result?r.result.value:undefined};
 await send('Page.enable');await send('DOM.enable');await send('Page.setInterceptFileChooserDialog',{enabled:true});
 await ev("location.href='https://payhip.com/product/edit/uT2rY'");
 for(let i=0;i<15;i++){await sleep(3000);const s=await ev('document.readyState');if(s==='complete'){console.log('LOADED at '+(i*3)+'s');break}}
 await sleep(5000);
 console.log('T='+await ev('document.title'));
 console.log('PREV='+await ev("[].map.call(document.querySelectorAll('.js-preview-image img'),function(x){return x.src.slice(-20)}).join(',')"));
 const box=JSON.parse(await ev("(function(){var ss=[...document.querySelectorAll('.moxie-shim')].filter(function(s){var r=s.getBoundingClientRect();return r.width>20&&r.height>20});var s=ss[0];if(!s)return 'null';s.scrollIntoView({block:'center'});var r=s.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()")||'null');
 console.log('BOX='+JSON.stringify(box));
 if(box){
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:box.x,y:box.y,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:box.x,y:box.y,button:'left',clickCount:1});
  for(let i=0;i<10&&!chooser;i++)await sleep(1000);
  console.log('CHOOSER='+(chooser?'yes':'no'));
  if(chooser){
   await send('DOM.setFileInputFiles',{files:['C:\\Users\\We\\physical-cover.png'],backendNodeId:chooser.backendNodeId});
   for(let i=0;i<12;i++){await sleep(4000);const s=await ev("[].map.call(document.querySelectorAll('.js-preview-image img'),function(x){return x.src.split('/').pop()}).join(',')");console.log('UP'+i+'='+s);if(/png$/.test(s)&&!/loading/.test(s))break}
  }
 }
 await sleep(4000);
 console.log('SAVE1='+await ev("(function(){var b=[...document.querySelectorAll('form input[type=submit],form button[type=submit]')].filter(function(x){return /^save$/i.test((x.value||x.innerText||'').trim())});if(!b.length)return 'NONE';b[b.length-1].click();return 'ok('+b.length+')'})()"));
 await sleep(15000);
 console.log('AFTER='+await ev('location.href')+' | '+await ev("document.body.innerText.replace(/[\\r\\n\\t ]+/g,' ').slice(0,120)"));
 await ev("location.reload()");await sleep(12000);
 console.log('RELOAD_PREV='+await ev("[].map.call(document.querySelectorAll('.js-preview-image img'),function(x){return x.src.split('/').pop()}).join(',')"));
 ws.close();process.exit(0)})();
