const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
const TEXT=`Privacy Policy
Last updated: December 2026
Wee Store sells digital products and delivers them by email. This page explains what data we collect, why we collect it, and what you can ask us to do with it.
1. What we collect: order details (name, email, country, product, amount), payment confirmation from PayPal, and basic store analytics such as page views and referrer.
2. Why we process it: to deliver files and download links, to issue receipts and invoices, to answer support requests, and to meet tax and accounting obligations.
3. Payments: payments are handled by PayPal. We never receive or store your card, bank or full PayPal account details.
4. Email: we email order receipts and download links. If you opt in we may send occasional product updates. Every marketing email contains an unsubscribe link.
5. Cookies: cookies keep your cart, remember language and measure traffic. You can block cookies in your browser, but checkout may stop working.
6. Retention: invoice and order records are kept as long as tax law requires. Other data is deleted on request.
7. Your rights: you may request access, correction, deletion or a portable copy of your data. Write to the address below and we reply within 30 days.
8. Contact: support@echow.cn`;
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 const key=async(k,code,vk)=>{await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:k,code:code,windowsVirtualKeyCode:vk});await send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:code,windowsVirtualKeyCode:vk});await sleep(150)};
 const F="[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)})";
 for(let i=0;i<12;i++){await sleep(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
 console.log('LOADED secs='+await ev("document.querySelectorAll('.js-section,.section').length"));
 await sleep(3000);
 // open page selector
 console.log('SEL='+await ev("(function(){var b=document.querySelector('.select-page-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(3000);
 console.log('MODALITEMS='+await ev("(function(){var m=document.querySelector('.modal.fade');if(!m)return 'NOM';return [...m.querySelectorAll('a,li,div')].map(function(x){return (x.innerText||'').trim()}).filter(function(t){return t&&t.length<40}).slice(0,25).join(' / ')})()"));
 console.log('PICK='+await ev("(function(){var m=document.querySelector('.modal.fade');if(!m)return 'NOM';var el=[...m.querySelectorAll('a,li,span,button')].find(function(x){return (x.innerText||'').trim()==='Privacy Policy'});if(!el)return 'NOPP';el.click();return 'ok'})()"));
 await sleep(12000);
 console.log('PAGE='+await ev("(document.querySelector('.select-page-button')||{}).innerText")+' ql='+await ev("document.querySelectorAll('.ql-editor').length"));
 // find add section trigger
 console.log('ADDTRIG='+await ev("(function(){var cands=[...document.querySelectorAll('a,button,div,span')].filter(function(x){var t=(x.innerText||'').trim();return t==='Add section'||t==='Add Section'||t==='Add a section'});if(!cands.length)return 'NO';var e=cands[cands.length-1];e.click();return 'ok-'+cands.length})()"));
 await sleep(6000);
 console.log('FRAME='+await ev("(function(){var f="+F+";return f?'yes':'no'})()"));
 let fam=0;for(let i=0;i<14;i++){fam=Number(await ev("(function(){var f="+F+";if(!f)return 0;return f.contentDocument.querySelectorAll('.js-content-section-family-link').length})()"));if(fam>10)break;await sleep(2500)}
 console.log('FAM='+fam);
 console.log('TXT='+await ev("(function(){var f="+F+";if(!f)return 'NOF';var e=[...f.contentDocument.querySelectorAll('.js-content-section-family-link')].find(function(x){return (x.innerText||'').trim()==='Text'});if(!e)return 'NOTXT';e.click();return 'ok'})()"));
 let cw=0;for(let i=0;i<20;i++){cw=Number(await ev("(function(){var f="+F+";if(!f)return 0;var c=f.contentDocument.querySelector('[data-section-key=text-simple]');return c?Math.round(c.getBoundingClientRect().width):0})()"));if(cw>100)break;await sleep(3000)}
 console.log('CARDW='+cw);
 if(cw>100){console.log('CC='+await ev("(function(){var f="+F+";var c=f.contentDocument.querySelector('[data-section-key=text-simple]');c.click();return 'ok'})()"));
  for(let i=0;i<15;i++){if((await ev("document.querySelectorAll('.ql-editor').length"))>0)break;await sleep(3000)}}
 console.log('QLN='+await ev("document.querySelectorAll('.ql-editor').length"));
 const qp=await ev("(function(){var e=document.querySelector('.ql-editor');if(!e)return 'NO';var r=e.getBoundingClientRect();return Math.round(r.left+50)+','+Math.round(r.top+25)})()");
 console.log('QP='+qp);
 if(qp!=='NO'){
  const xy=qp.split(',').map(Number);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:xy[0],y:xy[1],button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:xy[0],y:xy[1],button:'left',clickCount:1});
  await sleep(900);
  await send('Input.dispatchKeyEvent',{type:'rawKeyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
  await sleep(500);await key('Backspace','Backspace',8);await sleep(900);
  for(const ln of TEXT.split('\n')){await send('Input.insertText',{text:ln});await sleep(260);await key('Enter','Enter',13);}
  await sleep(2500);
 }
 console.log('LEN='+await ev("(function(){var e=document.querySelector('.ql-editor');return e?String((e.innerText||'').length):'NO'})()"));
 console.log('HEAD='+await ev("(function(){var e=document.querySelector('.ql-editor');return e?(e.innerText||'').replace(/\\s+/g,' ').slice(0,60):'NO'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
