const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/product/edit/uT2rY'),{method:'PUT'})).json();
 await sleep(16000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={},chooser=null;
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened')chooser=d.params;if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 console.log('FORMS='+await ev("[].map.call(document.querySelectorAll('form'),function(f,i){return i+'|'+f.action+'|'+f.elements.length}).join(' ~ ')"));
 await send('Page.enable');await send('DOM.enable');await send('Page.setInterceptFileChooserDialog',{enabled:true});
 const boxS=await ev("(function(){var ss=[...document.querySelectorAll('.moxie-shim')].filter(function(s){var r=s.getBoundingClientRect();return r.width>20&&r.height>20});var s=ss[0];if(!s)return 'null';s.scrollIntoView({block:'center'});var r=s.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()");
 const box=JSON.parse(boxS||'null');
 if(box){
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:box.x,y:box.y,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:box.x,y:box.y,button:'left',clickCount:1});
  for(let i=0;i<10&&!chooser;i++)await sleep(1000);
  if(chooser){await send('DOM.setFileInputFiles',{files:['C:\\Users\\We\\physical-cover.png'],backendNodeId:chooser.backendNodeId});}
 }
 for(let i=0;i<14;i++){await sleep(4000);const s=await ev("[].map.call(document.querySelectorAll('.js-preview-image img'),function(x){return x.src.split('/').pop()}).join(',')");console.log('UP'+i+'='+s);if(/\.png/.test(s)&&!/loading\.gif/.test(s))break}
 console.log('HID='+await ev("[].map.call(document.querySelectorAll('form input[type=hidden]'),function(h){var v=String(h.value);return h.name+':'+(v.length>40?v.slice(0,40):v)}).filter(function(x){return /image|img|cover|photo|o_1/.test(x)}).join(' ~ ')"));
 console.log('ALLHID='+await ev("[].map.call(document.querySelectorAll('form input[type=hidden]'),function(h){return h.name}).join(',')"));
 console.log('SUBMITFORM='+await ev("(function(){var fs=[...document.querySelectorAll('form')].filter(function(f){return /edit\\/uT2rY/.test(f.action)});if(!fs.length)return 'NO';fs[0].submit();return 'submitted('+fs.length+')'})()"));
 await sleep(16000);
 console.log('URL='+await ev('location.href'));
 console.log('BODY='+await ev("document.body.innerText.replace(/[\\r\\n\\t ]+/g,' ').slice(0,150)"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
