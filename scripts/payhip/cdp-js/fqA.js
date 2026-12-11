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
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(80);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(40);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});};
 const selAll=async()=>{await send('Input.dispatchKeyEvent',{type:'keyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});await sleep(160);};
 const CUR="(function(){var i=[...document.querySelectorAll('input[type=text]')].find(function(x){return /\\?$/.test(x.value||'')&&x.getBoundingClientRect().width>80});return i?i.value:'NONE'})()";
 const NEXTHIT="(function(){var ps=[...document.querySelectorAll('[class*=sidebar-menu]')].filter(function(x){return x.getBoundingClientRect().width>200});var p=ps[ps.length-1];if(!p)return 'NOPANEL';var lf=[...p.querySelectorAll('*')].filter(function(x){if(x.children.length!==0)return false;if(!/^\\s*Item\\s*$/.test(x.innerText||''))return false;var host=x.closest('li,[class*=item]');if(host&&/Heading/.test(host.innerText||''))return false;return true});if(!lf.length)return 'NOITEM';var row=lf[0].closest('.js-item,.item,li')||lf[0].parentElement;row.click();return 'clicked'})()";
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(3500);
 await ev("(function(){var s=[...document.querySelectorAll('.section.js-section')].find(function(e){return /Everything buyers ask/.test(e.innerText)});s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(9000);
 const used={};
 for(let step=0;step<16;step++){
  let cur=await ev(CUR);
  if(cur==='NONE'){await ev(NEXTHIT);await sleep(3200);continue}
  const inT=T.some(function(t){return t[0]===cur});
  if(inT&&!used[cur]){used[cur]=1;console.log('S'+step+'=KEEP '+cur.slice(0,34));await ev(NEXTHIT);await sleep(3200);continue}
  const tgt=T.find(function(t){return !used[t[0]]});
  if(!tgt){console.log('DONE');break}
  const qS=await ev("(function(){var i=[...document.querySelectorAll('input[type=text]')].find(function(x){return /\\?$/.test(x.value||'')&&x.getBoundingClientRect().width>80});if(!i)return 'null';var r=i.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()");
  const q=JSON.parse(qS||'null');
  if(q){await clickAt(q.x,q.y);await sleep(350);await selAll();await send('Input.insertText',{text:tgt[0]});await sleep(350);await ev("(function(){document.activeElement&&document.activeElement.blur();return 1})()");await sleep(500);}
  const eS=await ev("(function(){var e=[...document.querySelectorAll('[contenteditable]')].filter(function(x){return x.getBoundingClientRect().width>80})[0];if(!e)return 'null';var r=e.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()");
  const e=JSON.parse(eS||'null');
  if(e){await clickAt(e.x,e.y);await sleep(350);await selAll();await send('Input.insertText',{text:tgt[1]});await sleep(400);await ev("(function(){document.activeElement&&document.activeElement.blur();return 1})()");await sleep(500);}
  used[tgt[0]]=1;
  console.log('S'+step+'=SET '+cur.slice(0,26)+' -> '+tgt[0].slice(0,30));
  await ev(NEXTHIT);await sleep(3200);
 }
 console.log('USED='+Object.keys(used).length);
 console.log('AP='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
 await sleep(7000);
 console.log('S='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(14000);
 console.log('P='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(13000);
 console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,42):'none'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
