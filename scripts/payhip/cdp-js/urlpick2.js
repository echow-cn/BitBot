const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(70);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(400)};
 const selAll=async()=>{await send('Input.dispatchKeyEvent',{type:'rawKeyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});await sleep(200)};
 const typeChars=async(t)=>{for(const ch of t){await send('Input.dispatchKeyEvent',{type:'rawKeyDown',text:ch,unmodifiedText:ch,key:ch});await send('Input.dispatchKeyEvent',{type:'char',text:ch,unmodifiedText:ch,key:ch});await send('Input.dispatchKeyEvent',{type:'keyUp',text:ch,unmodifiedText:ch,key:ch});}await sleep(500)};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 console.log('READY='+cnt);
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(4000);
 await ev("(function(){var s=document.querySelectorAll('.section.js-section')[1];s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(11000);
 console.log('CUR='+await ev("(function(){var e=document.querySelector('.js-url-picker-input-text');return e?e.innerText.trim().slice(0,50):'NO'})()"));
 console.log('CLR='+await ev("(function(){var b=document.querySelector('.js-url-picker-clear-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(2000);
 const r=JSON.parse(await ev("(function(){var i=document.querySelector('.js-url-picker-input');if(!i)return 'null';var b=i.getBoundingClientRect();return JSON.stringify({x:Math.round(b.left+b.width/2),y:Math.round(b.top+b.height/2),dis:i.disabled})})()")||'null');
 console.log('INP='+JSON.stringify(r));
 if(r){await clickAt(r.x,r.y);await sleep(500);await selAll();await typeChars('20 Free Commercial');await sleep(5000);
  const it=await ev("(function(){var c=[].slice.call(document.querySelectorAll('[class*=url-picker] a,[class*=url-picker] li,[class*=url-picker] [data-url],[class*=result] a')).filter(function(x){var b=x.getBoundingClientRect();return b.width>60&&b.height>10&&/20 Free Commercial/i.test(x.innerText||'')});if(!c.length)return 'NOITEM';var b=c[0].getBoundingClientRect();return JSON.stringify({x:Math.round(b.left+b.width/2),y:Math.round(b.top+b.height/2)})})()");
  console.log('ITEM='+it);
  if(it&&it!=='NOITEM'){const q=JSON.parse(it);await clickAt(q.x,q.y);await sleep(3500);console.log('CUR1='+await ev("(function(){var e=document.querySelector('.js-url-picker-input-text');return e?e.innerText.trim().slice(0,50):'NO'})()"))}
  console.log('LIST::'+await ev("(function(){var c=[].slice.call(document.querySelectorAll('[class*=url-picker] a,[class*=url-picker] li,[class*=url-picker] [data-url],[class*=result] a')).filter(function(x){var b=x.getBoundingClientRect();return b.width>60&&b.height>10});return c.map(function(x){return (x.innerText||'').replace(/\\s+/g,' ').slice(0,45)}).filter(function(v){return v}).slice(0,12).join(' || ')||'EMPTY'})()"));
 }
 console.log('AP='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
 await sleep(12000);
 console.log('SAVE='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(14000);
 console.log('PUB='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(15000);
 console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,40):'none'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
