const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
const T=[['What exactly do I get after payment?','A zip download with the full prompt pack, a quick-start PDF and the licence file. The download link appears on the confirmation page and in your email right after payment — no subscription, no waiting.'],
['Will these work with the tools I already use?','Yes. Every prompt is plain text, so it drops into Midjourney, SDXL, Flux, ComfyUI or any tool that takes a text prompt. The n8n and ComfyUI packs also ship ready-to-import workflow files.'],
['Can I sell the images and videos I make?','Yes. Every pack includes a commercial licence, so you can use the output in client work, ads, products and print. You may not resell or redistribute the prompt files themselves.'],
['Do I need an expensive GPU?','No. The prompts run on standard cloud tools such as Midjourney, and the ComfyUI pack includes a low-VRAM preset that works on 8 GB cards. Nothing here needs a workstation.'],
['Are updates included?','Yes. Once you own a pack, every future addition to it is free. You get an email when the pack is updated and your download link always points to the latest version.'],
['What if it is not what I expected?','Email us within 14 days and we refund you, no questions asked. If a file is broken or missing, we send a fixed copy the same day.']];
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(22000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(90);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(50);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(250)};
 const selAll=async()=>{await send('Input.dispatchKeyEvent',{type:'keyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65,nativeVirtualKeyCode:65});await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65,nativeVirtualKeyCode:65});await sleep(200)};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(3500);
 await ev("(function(){var s=[...document.querySelectorAll('.section.js-section')].find(function(e){return /Everything buyers ask/.test(e.innerText)});s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(9000);
 for(let i=0;i<6;i++){
  const st=await ev("(function(){var ps=[...document.querySelectorAll('[class*=sidebar-menu]')].filter(function(x){return x.getBoundingClientRect().width>200});var p=ps[ps.length-1];if(!p)return 'NOPANEL';var q=[...document.querySelectorAll('input[type=text]')].find(function(x){return /\\?$/.test(x.value||'')&&x.getBoundingClientRect().width>80});if(q){var hit=[...p.querySelectorAll('*')].find(function(x){return x.children.length===0&&(x.innerText||'').trim()===q.value});if(hit){hit.click();return 'fold'}}return 'list'})()");
  await sleep(2400);
  await ev("(function(){var ps=[...document.querySelectorAll('[class*=sidebar-menu]')].filter(function(x){return x.getBoundingClientRect().width>200});var p=ps[ps.length-1];var lf=[...p.querySelectorAll('*')].filter(function(x){return x.children.length===0&&/^\\s*Item\\s*$/.test(x.innerText||'')});if(lf["+i+"])lf["+i+"].click();return 1})()");
  await sleep(3200);
  const rq=JSON.parse(await ev("(function(){var i=[...document.querySelectorAll('input[type=text]')].find(function(x){return /\\?$/.test(x.value||'')&&x.getBoundingClientRect().width>80});if(!i)return 'null';var r=i.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),v:i.value})})()")||'null');
  if(!rq){console.log('I'+i+'=MISSQ');continue}
  await clickAt(rq.x,rq.y);await selAll();
  await send('Input.insertText',{text:T[i][0]});await sleep(300);
  await ev("(function(){document.activeElement&&document.activeElement.blur();return 1})()");await sleep(500);
  const re=JSON.parse(await ev("(function(){var e=[...document.querySelectorAll('.ql-editor')].filter(function(x){return x.getBoundingClientRect().width>80})[0];if(!e)return 'null';var r=e.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()")||'null');
  if(re){await clickAt(re.x,re.y);await selAll();await send('Input.insertText',{text:T[i][1]});await sleep(400);await ev("(function(){document.activeElement&&document.activeElement.blur();return 1})()");await sleep(500)}
  const ap1=await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()");
  console.log('I'+i+'='+st+' was['+(rq.v||'').slice(0,20)+'] AP1='+ap1);
  await sleep(3600);
 }
 console.log('AP2='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
 await sleep(6000);
 console.log('S='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(16000);
 console.log('P='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(15000);
 console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,40):'none'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
