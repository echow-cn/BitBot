const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(25000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX'}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(140);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(70);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});};
 const rect=async expr=>{const b=await ev(`(()=>{const el=${expr};if(!el)return 'null';const r=el.getBoundingClientRect();if(r.width<5)return 'null';return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()`);return b&&b!=='null'?JSON.parse(b):null};
 const typeInto=async(expr,text)=>{const o=await rect(expr);if(!o)return 'NORECT';await clickAt(o.x,o.y);await sleep(600);
  await send('Input.dispatchKeyEvent',{type:'keyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await sleep(350);await send('Input.insertText',{text});await sleep(1000);
  await ev("(function(){if(document.activeElement)document.activeElement.blur();return 1})()");await sleep(1300);return 'ok'};
 const dump="[].map.call(document.querySelectorAll('input[type=text],div.ql-editor'),function(i){var r=i.getBoundingClientRect();if(r.width<30)return null;return i.tagName+'='+String(i.value!==undefined?i.value:i.innerText).replace(/\\s+/g,' ').slice(0,45)}).filter(function(t){return t}).join(' ~ ')";
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(4000);
 for(let t=0;t<3;t++){
  await ev("(function(){var s=[...document.querySelectorAll('.section.js-section')].find(function(e){return /Wee Store/.test(e.innerText)&&!/Prompt packs/.test(e.innerText)});if(!s)return 0;var h=s.querySelector('h1,h2,h3')||s;var r=h.getBoundingClientRect();window.scrollBy(0,r.top-300);return 1})()");
  await sleep(1500);
  const o=await rect("[...document.querySelectorAll('.section.js-section')].find(function(e){return /Wee Store/.test(e.innerText)&&!/Prompt packs/.test(e.innerText)}).querySelector('h1,h2,h3')");
  if(o){await clickAt(o.x,o.y);}else{console.log('NOHDR');break}
  await sleep(9000);
  const d=await ev(dump);
  console.log('TRY'+t+'='+d.slice(0,160));
  if(/Everyday Tech|working e-commerce|digital/i.test(d)&&!/Prompt packs/.test(d))break;
 }
 console.log('ABT='+await typeInto("[...document.querySelectorAll('input[type=text]')].find(x=>/Everyday Tech|Wee Store ·|Digital Assets/i.test(x.value))",'Wee Store · Digital Assets for E-commerce'));
 console.log('ABB='+await typeInto("document.querySelector('div.ql-editor')",'I am a working e-commerce art director shipping product visuals, ad creatives and short-form video for DTC brands every week. Every pack here is the exact prompt set I use on client work — copy-paste ready, no filler and no theory.'));
 console.log('CHK='+await ev(dump));
 console.log('AP='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
 await sleep(7000);
 console.log('SAVE='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(13000);
 console.log('PUB='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(13000);
 console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,50):'none'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
