const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(25000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX'}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});};
 const rect=async expr=>{const b=await ev(`(()=>{const el=${expr};if(!el)return 'null';const r=el.getBoundingClientRect();if(r.width<5)return 'null';return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()`);return b&&b!=='null'?JSON.parse(b):null};
 const typeInto=async(expr,text)=>{const o=await rect(expr);if(!o)return 'NORECT';await clickAt(o.x,o.y);await sleep(500);
  await send('Input.dispatchKeyEvent',{type:'keyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await sleep(300);await send('Input.insertText',{text});await sleep(900);
  await ev("(function(){if(document.activeElement)document.activeElement.blur();return 1})()");await sleep(1200);return 'ok'};
 const apply=async()=>{const r=await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()");await sleep(6500);return r};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(4000);
 // HERO
 await ev("(function(){var s=document.querySelectorAll('.section.js-section')[1];s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(9000);
 console.log('H1='+await typeInto("[...document.querySelectorAll('input[type=text]')].find(x=>/chargers|power accessories|ship real/i.test(x.value))",'Prompt packs that ship real commercial work'));
 console.log('SUB='+await typeInto("document.querySelector('div.ql-editor')",'160 tested prompts for e-commerce imagery, portrait lighting and architectural space — the same ones I use on paid client work.'));
 console.log('CTA='+await typeInto("[...document.querySelectorAll('input[type=text]')].find(x=>/Shop the charger|free pack/i.test(x.value))",'Get the free pack'));
 const linkIn=await ev("[].map.call(document.querySelectorAll('input'),function(i){return i.value}).filter(function(v){return /payhip\\.com\\/b\\//.test(v)}).join(',')");
 console.log('LINKFIELD='+linkIn);
 if(/uT2rY/.test(linkIn||'')) console.log('LNK='+await typeInto("[...document.querySelectorAll('input')].find(x=>/uT2rY/.test(x.value||''))",'https://payhip.com/b/JzTcD'));
 console.log('AP1='+await apply());
 console.log('P1='+await ev("[].map.call(document.querySelectorAll('.section.js-section'),function(s,i){return i+':'+(s.innerText||'').replace(/\\s+/g,' ').slice(0,55)}).join(' || ')"));
 // ABOUT
 await ev("(function(){var s=document.querySelectorAll('.section.js-section')[3];s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(9000);
 console.log('D3='+await ev("[].map.call(document.querySelectorAll('input[type=text],div.ql-editor'),function(i){return i.tagName+'='+String(i.value!==undefined?i.value:i.innerText).replace(/\\s+/g,' ').slice(0,40)}).join(' ~ ')"));
 console.log('ABT='+await typeInto("[...document.querySelectorAll('input[type=text]')].find(x=>/Essentials|Digital Assets|Wee Store/i.test(x.value))",'Wee Store · Digital Assets for E-commerce'));
 console.log('ABB='+await typeInto("document.querySelector('div.ql-editor')",'I am a working e-commerce art director shipping product visuals, ad creatives and short-form video for DTC brands every week. Every pack here is the exact prompt set I use on client work — copy-paste ready for Midjourney, SDXL, Flux and n8n, with no filler and no theory.'));
 console.log('AP2='+await apply());
 // GALLERY
 await ev("(function(){var s=document.querySelectorAll('.section.js-section')[5];s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(9000);
 console.log('D5='+await ev("[].map.call(document.querySelectorAll('input[type=text],div.ql-editor'),function(i){return i.tagName+'='+String(i.value!==undefined?i.value:i.innerText).replace(/\\s+/g,' ').slice(0,40)}).join(' ~ ')"));
 console.log('GT='+await typeInto("[...document.querySelectorAll('input[type=text]')].find(x=>/Real-world power setups|Inside the pack/i.test(x.value))",'Inside the pack: prompt cards, not filler'));
 console.log('AP3='+await apply());
 console.log('P2='+await ev("[].map.call(document.querySelectorAll('.section.js-section'),function(s,i){return i+':'+(s.innerText||'').replace(/\\s+/g,' ').slice(0,55)}).join(' || ')"));
 console.log('SAVE='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(13000);
 console.log('PUB='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(13000);
 console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,60):'none'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
