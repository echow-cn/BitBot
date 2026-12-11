const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(22000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 const clickAt=async(x,y,c=1)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:c});await sleep(50);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:c});};
 const typeVal=async(selExpr,text)=>{
  const b=await ev(selExpr); if(!b||b==='null')return 'NORECT';
  const o=JSON.parse(b); await clickAt(o.x,o.y); await sleep(500);
  await send('Input.dispatchKeyEvent',{type:'keyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await sleep(250); await send('Input.insertText',{text}); await sleep(700);
  await ev("(function(){if(document.activeElement)document.activeElement.blur();return 1})()");
  await sleep(1200);
  return await ev("(function(){var a=[...document.querySelectorAll('input[type=text]')];return a.map(function(i){return i.value}).filter(function(v){return v}).slice(0,3).join(' | ')})()");
 };
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(3500);
 const PIF="(function(){var f=document.querySelector('iframe');try{var d=f.contentDocument;return d.querySelector('h1')?d.querySelector('h1').innerText:'NOH1'}catch(e){return 'X'}})()";
 // HERO
 await ev("(function(){var s=document.querySelectorAll('.section.js-section')[1];if(!s)return 0;s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(7000);
 console.log('H1='+await typeVal("(()=>{const i=[...document.querySelectorAll('input[type=text]')].find(x=>/ship real|power accessories/i.test(x.value));if(!i)return 'null';const r=i.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()",'USB-C GaN chargers & power accessories'));
 console.log('CTA='+await typeVal("(()=>{const i=[...document.querySelectorAll('input[type=text]')].find(x=>/free pack|Shop the charger/i.test(x.value));if(!i)return 'null';const r=i.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()",'Shop the charger'));
 console.log('AP1='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
 await sleep(6000);
 console.log('PIF1='+await ev(PIF));
 // ABOUT
 await ev("(function(){var s=document.querySelectorAll('.section.js-section')[3];if(!s)return 0;s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(7000);
 console.log('AB='+await typeVal("(()=>{const i=[...document.querySelectorAll('input[type=text]')].find(x=>/Digital Assets|Everyday Tech/i.test(x.value));if(!i)return 'null';const r=i.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()",'Wee Store · Everyday Tech Essentials'));
 console.log('AP2='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
 await sleep(6000);
 console.log('SAVE='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(14000);
 console.log('PUB='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(14000);
 console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,60):'none'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
