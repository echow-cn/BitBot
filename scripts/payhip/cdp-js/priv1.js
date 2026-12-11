const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
const TEXT=`Privacy Policy
Last updated: December 2026

Wee Store sells digital products and delivers them by email. This page explains what data we collect, why we collect it, and what you can ask us to do with it.

1. What we collect
Order details: name, email address, country, product purchased and order amount. Payment confirmation from PayPal. Basic analytics such as page views and referrer.

2. Why we process it
To deliver your files and download links, to issue receipts and invoices, to answer support requests, and to meet tax and accounting obligations.

3. Payments
Payments are handled by PayPal. We do not receive or store your card, bank or full PayPal account details.

4. Email
We email order receipts and download links. If you opt in, we may send occasional product updates. Every marketing email contains an unsubscribe link.

5. Cookies
Cookies keep your cart, remember your language and measure store traffic. You can block cookies in your browser, but checkout may stop working.

6. Retention
Invoice and order records are kept as long as tax law requires. Other data is deleted on request.

7. Your rights
You may request access to your data, ask for correction or deletion, or ask for a portable copy. Write to the address below and we reply within 30 days.

8. Contact
support@echow.cn`;
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(70);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(900)};
 const key=async(k,code,vk)=>{await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:k,code:code,windowsVirtualKeyCode:vk});await send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:code,windowsVirtualKeyCode:vk});await sleep(120)};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(6000);
 await clickAt(152,28);await sleep(2500);await clickAt(168,226);await sleep(9000);
 console.log('P0 secs='+await ev("document.querySelectorAll('.section.js-section').length")+' ql='+await ev("document.querySelectorAll('.ql-editor').length"));
 if((await ev("document.querySelectorAll('.ql-editor').length"))==='0'){
  await clickAt(282,28);await sleep(1800);await clickAt(322,69);await sleep(6000);
  await clickAt(208,403);await sleep(5000);
  await ev("(function(){var f=[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)});if(!f)return 0;var d=f.contentDocument;var c=d.querySelector('[data-section-key=text-simple]');if(c)c.click();return 1})()");
  for(let i=0;i<12;i++){await sleep(3000);if((await ev("document.querySelectorAll('.ql-editor').length"))!=='0'){await sleep(2000);break}}
 }
 console.log('QL='+await ev("document.querySelectorAll('.ql-editor').length"));
 const pos=await ev("(function(){var e=document.querySelector('.ql-editor');if(!e)return 'NO';var r=e.getBoundingClientRect();return Math.round(r.left+60)+','+Math.round(r.top+20)})()");
 console.log('QPOS='+pos);
 if(pos!=='NO'){
  const xy=pos.split(',').map(Number);await clickAt(xy[0],xy[1]);await sleep(600);
  await send('Input.dispatchKeyEvent',{type:'rawKeyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await sleep(400);
  await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
  await sleep(600);
  const lines=TEXT.split('\n');
  for(const ln of lines){ if(ln.trim()!==''){await send('Input.insertText',{text:ln});await sleep(180);} await key('Enter','Enter',13); }
  await sleep(1500);
 }
 console.log('LEN='+await ev("(function(){var e=document.querySelector('.ql-editor');return e?(e.innerText||'').length:'NO'})()"));
 console.log('HEAD='+await ev("(function(){var e=document.querySelector('.ql-editor');return e?(e.innerText||'').replace(/\\s+/g,' ').slice(0,90):'NO'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
