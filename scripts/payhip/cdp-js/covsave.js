const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/product/edit/uT2rY'),{method:'PUT'})).json();
 await sleep(13000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={},chooser=null;
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened')chooser=d.params;if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 console.log('FORMD '+await ev("[...document.querySelectorAll('form')].map(function(f){return f.action+' >> '+[...f.querySelectorAll('input[type=submit],button[type=submit]')].map(function(b){return (b.value||b.innerText||'').trim()+'/'+b.type+'/vis'+(b.offsetParent!==null)}).join(',')}).join(' ~ ')"));
 console.log('SHIM '+await ev("[...document.querySelectorAll('.moxie-shim')].map(function(s,i){var r=s.getBoundingClientRect();return i+':'+Math.round(r.width)+'x'+Math.round(r.height)}).join(' ')"));
 await send('Page.enable');await send('DOM.enable');await send('Page.setInterceptFileChooserDialog',{enabled:true});
 const box=JSON.parse(await ev("(function(){var ss=[...document.querySelectorAll('.moxie-shim')].filter(function(s){var r=s.getBoundingClientRect();return r.width>20&&r.height>20});var s=ss[0];if(!s)return 'null';s.scrollIntoView({block:'center'});var r=s.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()")||'null');
 console.log('BOX '+(box?'ok':'none'));
 if(box){
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
  for(let i=0;i<10&&!chooser;i++)await sleep(1000);
  console.log('CHOOSER '+(chooser?'yes':'no'));
  if(chooser){
   await send('DOM.setFileInputFiles',{files:['C:\\Users\\We\\physical-cover.png'],backendNodeId:chooser.backendNodeId});
   for(let i=0;i<10;i++){await sleep(4000);const st=await ev("(function(){var a=[...document.querySelectorAll('.js-preview-image img')].map(function(x){return x.src.slice(-18)});var ld=document.querySelectorAll('.js-preview-image img[src*=\"loading\"]').length;return JSON.stringify({a:a,ld:ld})})()");console.log('UP'+i+' '+st);if(st.indexOf('loading')<0&&st.indexOf('.png')>0)break;}
  }
 }
 await sleep(3000);
 console.log('SAVEBTN '+await ev("(function(){var b=[...document.querySelectorAll('form input[type=submit],form button[type=submit]')].filter(function(x){return /^save( changes)?$/i.test((x.value||x.innerText||'').trim())});return b.map(function(x){return x.tagName+'|'+(x.value||x.innerText)+'|vis'+(x.offsetParent!==null)}).join(',')||'NONE'})()"));
 console.log('CLicksave '+await ev("(function(){var b=[...document.querySelectorAll('form input[type=submit],form button[type=submit]')].filter(function(x){return /^save( changes)?$/i.test((x.value||x.innerText||'').trim())});if(!b.length)return 'NO';var t=b[b.length-1];t.scrollIntoView({block:'center'});t.click();return 'ok'})()"));
 await sleep(16000);
 console.log('URL '+await ev('location.href'));
 console.log('MSG '+Buffer.from(await ev("document.body.innerText.replace(/[\\r\\n\\t ]+/g,' ').slice(0,200)")||'none','utf8').toString('base64'));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
