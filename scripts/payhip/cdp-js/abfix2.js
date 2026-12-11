const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(33000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(150);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(80);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});};
 const typeAt=async(o,text)=>{await clickAt(o.x,o.y);await sleep(600);
  await send('Input.dispatchKeyEvent',{type:'keyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await sleep(350);await send('Input.insertText',{text});await sleep(1000);
  await ev("(function(){if(document.activeElement)document.activeElement.blur();return 1})()");await sleep(1200);return 'ok'};
 const panel=async()=>await ev("[].map.call(document.querySelectorAll('input[type=text]'),function(i){var r=i.getBoundingClientRect();if(r.width<100)return null;return String(i.value).replace(/\\s+/g,' ').slice(0,42)}).filter(function(v){return v!==null}).join(' ~ ')");
 const ql=async()=>await ev("String((document.querySelector('div.ql-editor')||{}).innerText||'').replace(/\\s+/g,' ').slice(0,60)");
 const rectN=async(n)=>JSON.parse(await ev(`(function(){var a=[...document.querySelectorAll('input[type=text]')].filter(function(i){return i.getBoundingClientRect().width>100});var i=a[${n}];if(!i)return 'null';var r=i.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()`));
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(5000);
 console.log('SECS='+await ev("[].map.call(document.querySelectorAll('.section.js-section'),function(s,i){return i+':'+(s.innerText||'').replace(/\\s+/g,' ').slice(0,35)}).join(' || ')"));
 const o=await ev("(function(){var s=document.querySelectorAll('.section.js-section')[3];if(!s)return 'null';s.scrollIntoView({block:'center'});var r=s.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+Math.min(160,r.height/3))})})()");
 console.log('BOX='+o);
 if(o&&o!=='null'){const b=JSON.parse(o);await sleep(1500);await clickAt(b.x,b.y);await sleep(10000);}
 console.log('P='+await panel()+' | QL='+await ql());
 if(/Wee Store|Everyday|Digital Assets/.test(await panel())){
  const a0=await rectN(0);
  console.log('ABT='+await typeAt(a0,'Wee Store · Digital Assets for E-commerce'));
  const q=JSON.parse(await ev("(function(){var e=document.querySelector('div.ql-editor');var r=e.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+20)})})()"));
  console.log('ABB='+await typeAt(q,'I am a working e-commerce art director shipping product visuals, ad creatives and short-form video for DTC brands every week. Every pack here is the exact prompt set I use on client work — copy-paste ready, no filler and no theory.'));
  console.log('CHK='+await panel()+' | QL2='+await ql());
  console.log('AP='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
  await sleep(12000);
  console.log('SAVE='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
  await sleep(13000);
  console.log('PUB='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
  await sleep(14000);
  console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,45):'none'})()"));
 }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
