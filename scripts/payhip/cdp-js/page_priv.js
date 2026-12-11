const TEXT='Privacy Policy\nLast updated: December 2026\nWee Store sells digital products and delivers them by email. This page explains what data we collect, why we collect it, and what you can ask us to do with it.\n1. What we collect: order details (name, email, country, product, amount), payment confirmation from PayPal, and basic store analytics such as page views and referrer.\n2. Why we process it: to deliver files and download links, to issue receipts and invoices, to answer support requests, and to meet tax and accounting obligations.\n3. Payments: payments are handled by PayPal. We never receive or store your card, bank or full PayPal account details.\n4. Email: we email order receipts and download links. If you opt in we may send occasional product updates. Every marketing email contains an unsubscribe link.\n5. Cookies: cookies keep your cart, remember language and measure traffic. You can block cookies in your browser, but checkout may stop working.\n6. Retention: invoice and order records are kept as long as tax law requires. Other data is deleted on request.\n7. Your rights: you may request access, correction, deletion or a portable copy of your data. Write to the address below and we reply within 30 days.\n8. Contact: support@echow.cn';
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
 await clickAt(168,226);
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
