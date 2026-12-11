const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
const T=[['What exactly do I get after payment?','A retail-boxed 65W GaN charger with an EU plug, a 1 m USB-C cable and a quick-start guide. Orders placed before 14:00 CET leave our EU warehouse the same business day, tracking sent by email.'],
['Will it work with my devices?','Yes, as long as the device charges over USB-C Power Delivery. It powers laptops up to 65W, tablets, phones and handheld consoles, and drops to a safe wattage automatically for smaller devices.'],
['Which plug and voltage does it use?','EU Type-C/F plug with 100-240V input, so it works across most of Europe and with a travel adapter elsewhere. Output is USB-C PD 3.0, up to 65W.'],
['How fast is shipping?','We hold stock and ship ourselves. Most EU addresses receive the parcel in 2-5 business days, and you get a tracking number as soon as it leaves the warehouse.'],
['Is there a warranty and return policy?','24 months warranty on manufacturing faults, plus 30 days to return an unused item in its original packaging for a refund.'],
['What if it is not what I expected?','Email us and we will sort it out. Within 30 days you can return it for a refund, and within the 24-month warranty period we replace faulty units.']];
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
