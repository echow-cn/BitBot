const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/product/edit/uT2rY'),{method:'PUT'})).json();
 await sleep(16000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={},chooser=null;
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened')chooser=d.params;if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 await send('Page.enable');await send('DOM.enable');await send('Page.setInterceptFileChooserDialog',{enabled:true});
 const boxS=await ev("(function(){var ss=[...document.querySelectorAll('.moxie-shim')].filter(function(s){var r=s.getBoundingClientRect();return r.width>20&&r.height>20});var s=ss[0];if(!s)return 'null';s.scrollIntoView({block:'center'});var r=s.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()");
 const box=JSON.parse(boxS||'null');
 if(box){await send('Input.dispatchMouseEvent',{type:'mousePressed',x:box.x,y:box.y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:box.x,y:box.y,button:'left',clickCount:1});for(let i=0;i<10&&!chooser;i++)await sleep(1000);if(chooser)await send('DOM.setFileInputFiles',{files:['C:\\Users\\We\\physical-cover.png'],backendNodeId:chooser.backendNodeId});}
 await sleep(14000);
 console.log('AFTERUP='+await ev("[].map.call(document.querySelectorAll('.js-preview-image img'),function(x){return x.src.split('/').pop()}).join(',')"));
 console.log('OCCUR='+await ev("(function(){var h=document.documentElement.innerHTML;var i=h.indexOf('o_1');if(i<0)return 'none';return h.slice(Math.max(0,i-160),i+80).replace(/\\s+/g,' ')})()"));
 const sb=JSON.parse(await ev("(function(){var f=document.querySelector('form');var b=[].filter.call(document.querySelectorAll('form input[type=submit],form button[type=submit]'),function(x){return /^save$/i.test((x.value||x.innerText||'').trim())})[0];if(!b)return 'null';b.scrollIntoView({block:'center'});var r=b.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),w:Math.round(r.width)})})()")||'null');
 console.log('SAVEBTN='+JSON.stringify(sb));
 if(sb&&sb.w>2){
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:sb.x,y:sb.y});
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:sb.x,y:sb.y,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:sb.x,y:sb.y,button:'left',clickCount:1});
 }
 await sleep(18000);
 console.log('URL2='+await ev('location.href'));
 console.log('ERR='+await ev("[].map.call(document.querySelectorAll('.error,.alert,[class*=error-msg],[class*=notice]'),function(e){return e.innerText.replace(/\\s+/g,' ').slice(0,60)}).filter(function(t){return t}).join(' ~ ')"));
 console.log('BODY2='+await ev("document.body.innerText.replace(/[\\r\\n\\t ]+/g,' ').slice(0,160)"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
