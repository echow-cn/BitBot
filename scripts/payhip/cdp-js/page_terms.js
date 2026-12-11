const TEXT='Terms of Service\nLast updated: December 2026\nThese terms cover every purchase from Wee Store. By buying a product you agree to them.\n1. What you buy: a licence to download and use a digital file. No physical item is shipped. Prices are shown in USD and may change at any time.\n2. Delivery: after payment you receive an email with your download link. If the link fails, write to us and we send a fresh one. Files stay available for at least 12 months.\n3. Licence: a single purchase covers one person or one business. You may use the files in unlimited client projects, but you may not resell, redistribute or bundle them as your own product.\n4. Refunds: since files are delivered instantly, refunds are limited. If a file is broken, missing or clearly different from the description, contact us within 14 days and we replace it or refund it.\n5. Support: we answer support mail within two business days. Tools and third-party software are not included and their own terms apply.\n6. Liability: files are provided as-is. We are not liable for lost profit or indirect loss. Our total liability is limited to the amount you paid.\n7. Changes: we may update these terms. The version published at checkout applies to your order.\n8. Contact: support@echow.cn';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(100);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(800)};
 const key=async(k,code,vk)=>{await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:k,code:code,windowsVirtualKeyCode:vk});await send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:code,windowsVirtualKeyCode:vk});await sleep(140)};
 const F="[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)})";
 for(let i=0;i<12;i++){await sleep(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
 await sleep(3000);
 await ev("(function(){var b=document.querySelector('.select-page-button');if(b)b.click();return 1})()");
 await sleep(2500);
 await clickAt(168,254);
 await sleep(15000);
 console.log('P1='+await ev("(document.querySelector('.select-page-button')||{}).innerText"));
 let q=Number(await ev("document.querySelectorAll('.ql-editor').length"));
 console.log('P1QL='+q);
 if(q==0){
  console.log('ADD='+await ev("(function(){var c=[...document.querySelectorAll('a,button,div,span')].filter(function(x){var t=(x.innerText||'').trim();return t==='Add section'||t==='Add Section'});if(!c.length)return 'NO';c[c.length-1].click();return 'ok'})()"));
  await sleep(6000);
  let fam=0;for(let i=0;i<14;i++){fam=Number(await ev("(function(){var f="+F+";if(!f)return 0;return f.contentDocument.querySelectorAll('.js-content-section-family-link').length})()"));if(fam>10)break;await sleep(2500)}
  console.log('P2FAM='+fam);
  console.log('P2TXT='+await ev("(function(){var f="+F+";if(!f)return 'NOF';var e=[...f.contentDocument.querySelectorAll('.js-content-section-family-link')].find(function(x){return (x.innerText||'').trim()==='Text'});if(!e)return 'NOTXT';e.click();return 'ok'})()"));
  let cw=0;for(let i=0;i<20;i++){cw=Number(await ev("(function(){var f="+F+";if(!f)return 0;var c=f.contentDocument.querySelector('[data-section-key=text-simple]');return c?Math.round(c.getBoundingClientRect().width):0})()"));if(cw>100)break;await sleep(3000)}
  console.log('P3CARD='+cw);
  if(cw>100){await ev("(function(){var f="+F+";var c=f.contentDocument.querySelector('[data-section-key=text-simple]');c.click();return 1})()");await sleep(6000);}
  for(let i=0;i<12;i++){q=Number(await ev("document.querySelectorAll('.ql-editor').length"));if(q>0)break;await sleep(3000)}
 }
 console.log('P4QL='+await ev("document.querySelectorAll('.ql-editor').length"));
 const qp=await ev("(function(){var e=document.querySelector('.ql-editor');if(!e)return 'NO';var r=e.getBoundingClientRect();return Math.round(r.left+50)+','+Math.round(r.top+25)})()");
 console.log('P5QP='+qp);
 if(qp!=='NO'){
  const xy=qp.split(',').map(Number);await clickAt(xy[0],xy[1]);await sleep(600);
  await send('Input.dispatchKeyEvent',{type:'rawKeyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await sleep(400);await key('Backspace','Backspace',8);await sleep(800);
  for(const ln of TEXT.split('\n')){await send('Input.insertText',{text:ln});await sleep(240);await key('Enter','Enter',13);}
  await sleep(2500);
 }
 console.log('LEN='+await ev("(function(){var e=document.querySelector('.ql-editor');return e?String((e.innerText||'').length):'NO'})()"));
 console.log('HEAD='+await ev("(function(){var e=document.querySelector('.ql-editor');return e?(e.innerText||'').replace(/\\s+/g,' ').slice(0,50):'NO'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
