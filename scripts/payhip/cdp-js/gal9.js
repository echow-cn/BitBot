const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(22000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(50);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(3500);
 await ev("(function(){var s=[...document.querySelectorAll('.section.js-section')].find(function(e){return /Inside the pack|prompt cards/.test(e.innerText)});if(!s)return 0;s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(9000);
 console.log('ALL='+await ev("[].map.call(document.querySelectorAll('input[type=text],textarea'),function(i){var r=i.getBoundingClientRect();if(r.width<40)return null;return i.tagName+'='+String(i.value).slice(0,42)}).filter(function(t){return t}).join(' ~ ')"));
 console.log('CE='+await ev("[].map.call(document.querySelectorAll('[contenteditable]'),function(x){var r=x.getBoundingClientRect();if(r.width<40)return null;return (x.innerText||'').replace(/\\s+/g,' ').slice(0,42)}).filter(function(t){return t}).join(' ~ ')"));
 const bS=await ev("(function(){var i=[...document.querySelectorAll('input[type=text]')].find(function(x){return /Inside the pack|prompt cards/.test(x.value)});if(!i)return 'null';var r=i.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()");
 console.log('BOX='+bS);
 const o=JSON.parse(bS||'null');
 if(o){
  await clickAt(o.x,o.y);await sleep(600);
  await send('Input.dispatchKeyEvent',{type:'keyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await sleep(250);await send('Input.insertText',{text:'Real-world power setups'});await sleep(800);
  await ev("(function(){if(document.activeElement)document.activeElement.blur();return 1})()");
  await sleep(1500);
  console.log('NOW='+await ev("[].map.call(document.querySelectorAll('input[type=text]'),function(i){return i.value}).filter(function(v){return v}).slice(0,2).join(' | ')"));
  console.log('AP='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
  await sleep(6000);
  console.log('S='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';var r=b.getBoundingClientRect();b.click();return 'ok '+Math.round(r.width)})()"));
  await sleep(13000);
  console.log('P='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
  await sleep(13000);
  console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,45):'none'})()"));
 }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
