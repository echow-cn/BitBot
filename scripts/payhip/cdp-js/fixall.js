const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(20000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(150);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});};
 const typeInto=async(rectExpr,text)=>{
   const b=await ev(rectExpr); if(!b||b==='null')return 'NORECT';
   const o=JSON.parse(b); await clickAt(o.x,o.y); await sleep(600);
   await send('Input.dispatchKeyEvent',{type:'keyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
   await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
   await sleep(300);
   await send('Input.insertText',{text}); await sleep(900); return 'ok';
 };
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(3000);
 // ---- HERO
 await ev("(function(){var s=[...document.querySelectorAll('.section.js-section')].find(function(e){return /ship real commercial work/.test(e.innerText)});if(!s)return 0;s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(6500);
 console.log('H1='+await typeInto("(()=>{const i=[...document.querySelectorAll('input[type=text]')].filter(x=>x.getBoundingClientRect().width>200)[0];if(!i)return 'null';const r=i.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()",'USB-C GaN chargers & power accessories'));
 console.log('CTAt='+await typeInto("(()=>{const i=[...document.querySelectorAll('input[type=text]')].find(x=>/free pack|charger/i.test(x.value));if(!i)return 'null';const r=i.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()",'Shop the charger'));
 console.log('VAL='+await ev("[].map.call(document.querySelectorAll('input[type=text]'),function(i){return i.value}).filter(function(v){return v}).slice(0,3).join(' | ')"));
 console.log('AP1='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
 await sleep(5000);
 // ---- ABOUT
 await ev("(function(){var s=[...document.querySelectorAll('.section.js-section')].find(function(e){return /Digital Assets for E-commerce/.test(e.innerText)});if(!s)return 0;s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(6500);
 console.log('AB='+await typeInto("(()=>{const i=[...document.querySelectorAll('input[type=text]')].filter(x=>x.getBoundingClientRect().width>100)[0];if(!i)return 'null';const r=i.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()",'Wee Store · Everyday Tech Essentials'));
 console.log('ABV='+await ev("[].map.call(document.querySelectorAll('input[type=text]'),function(i){return i.value}).filter(function(v){return v}).slice(0,2).join(' | ')"));
 console.log('AP2='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
 await sleep(5000);
 // ---- GALLERY delete
 console.log('GOPEN='+await ev("(function(){var s=[...document.querySelectorAll('.section.js-section')].find(function(e){return /Inside the pack/.test(e.innerText)});if(!s)return 'NO';s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 'ok'})()"));
 await sleep(7000);
 console.log('GPANEL='+await ev("(function(){var ps=[...document.querySelectorAll('[class*=sidebar-menu]')].filter(function(x){return x.getBoundingClientRect().width>200});return ps.length?ps[ps.length-1].innerText.replace(/\\s+/g,' ').slice(0,40):'NO'})()"));
 console.log('GDEL='+await ev("(function(){var e=[...document.querySelectorAll('button,a')].find(function(x){return /^\\s*Delete Section\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
 await sleep(3500);
 console.log('GYES='+await ev("(function(){var b=[...document.querySelectorAll('button,a,div,span')].find(function(x){return /Yes,?\\s*Delete/i.test((x.innerText||'').trim())&&x.getBoundingClientRect().width>20});if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(7000);
 console.log('GHAS='+await ev("document.body.innerText.indexOf('Inside the pack')"));
 // ---- SAVE + PUBLISH
 console.log('SAVE='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(14000);
 console.log('PUB='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(14000);
 console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,80):'none'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
