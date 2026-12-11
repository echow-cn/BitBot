const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
const TEXT=`Refund & Return Policy
Last updated: 11 December 2026
All products sold by Wee Store are digital files delivered by email as download links. Because delivery starts immediately after payment, this policy explains when we can refund an order.
1. Delivery: download links are emailed to the address given at checkout, normally within minutes of payment clearing. If you have not received the email, check the spam folder and contact us before opening a dispute.
2. 7-day guarantee: if a file is corrupted, does not match the description, or the download link fails and we cannot fix it, contact us within 7 days of purchase and we will refund the full amount.
3. Faulty or missing files: we will first try to resend the files or provide a working alternative. If that is not possible, the order is refunded in full.
4. Duplicate purchase: if you bought the same product twice by mistake and have not used both copies, contact us within 7 days and we will refund the duplicate.
5. Non-refundable cases: refunds are not available once the files have been downloaded and used, when the product matches its description, when the request is based on a change of mind, or when the buyer lacks the software the product is designed for. Please read the product page and requirements before buying.
6. How to request: email support@echow.cn with your PayPal transaction ID, the product name and a short description of the problem. We reply within 2 business days and aim to resolve every request within 7 days.
7. Refund method: approved refunds are sent back through PayPal to the original payment source. Processing time depends on PayPal and your bank, usually 3 to 10 business days.
8. Chargebacks: please contact us before opening a PayPal dispute. A dispute opened without contacting us may delay resolution.
9. Your statutory rights: nothing in this policy limits rights you may have under the consumer law of your country of residence.
10. Contact: support@echow.cn`;
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
const clk=async(x,y)=>{await sd('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await s(120);await sd('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await s(70);await sd('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await s(1000)};
const clickEl=async(sel,txt)=>{const p0=await ev("(function(){var es=[...document.querySelectorAll('"+sel+"')].filter(function(x){return !"+JSON.stringify(txt)+"||(x.innerText||'').trim()==="+JSON.stringify(txt)+"});var e=es.find(function(x){return x.getBoundingClientRect().width>0})||es[0];if(!e)return 'NO';e.scrollIntoView({block:'center'});var r=e.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()");if(p0.indexOf('{')===0){const o=JSON.parse(p0);await clk(o.x,o.y);return 'ok'}return p0};
for(let k=0;k<24;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
await s(4000);
await clickEl('.js-select-page-button','');await s(1500);
const rp=await ev("(function(){var e=[...document.querySelectorAll('li.js-row')].find(function(x){return (x.innerText||'').indexOf('Refund')>=0});if(!e)return 'NO';e.scrollIntoView({block:'center'});var r=e.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()");
console.log('RPOS='+rp);if(rp.indexOf('{')===0){const o=JSON.parse(rp);await clk(o.x,o.y)}
await s(14000);
console.log('PAGE='+String(await ev("(document.querySelector('.select-page-button')||{}).innerText")));
console.log('ADD='+await clickEl('a,button,div,span','Add section'));
await s(7000);
const F="[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)})";
for(let k=0;k<14;k++){const n=await ev("(function(){var f="+F+";if(!f)return '0';try{return String(f.contentDocument.querySelectorAll('.js-content-section-family-link').length)}catch(e){return '0'}})()");if(Number(n)>10)break;await s(2500)}
console.log('FAMTXT='+await ev("(function(){var f="+F+";if(!f)return 'NOF';try{var e=[...f.contentDocument.querySelectorAll('.js-content-section-family-link')].find(function(x){return (x.innerText||'').trim()==='Text'});if(!e)return 'NOTXT';e.click();return 'ok'}catch(x){return 'X'}})()"));
let cw=0;for(let k=0;k<16;k++){cw=Number(await ev("(function(){var f="+F+";if(!f)return 0;try{var c=f.contentDocument.querySelector('[data-section-key=text-simple]');return c?Math.round(c.getBoundingClientRect().width):0}catch(e){return 0}})()"));if(cw>100)break;await s(2500)}
console.log('CARDW='+cw);
if(cw>100){console.log('CARD='+await ev("(function(){var f="+F+";var c=f.contentDocument.querySelector('[data-section-key=text-simple]');c.click();return 'ok'})()"))}
let qn=0;for(let k=0;k<16;k++){await s(2500);qn=Number(await ev("document.querySelectorAll('.ql-editor').length"));if(qn>0)break}
console.log('QLN='+qn);
if(qn>0){
 await ev("(function(){var e=document.querySelector('.ql-editor');e.focus();return 'ok'})()");
 await s(600);
 await sd('Input.dispatchKeyEvent',{type:'rawKeyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
 await sd('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
 await s(400);
 await sd('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
 await sd('Input.dispatchKeyEvent',{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
 await s(800);
 for(let k=0;k<TEXT.length;k+=400){await sd('Input.insertText',{text:TEXT.slice(k,k+400)});await s(500)}
 await s(2500);
}
console.log('LEN='+String(await ev("(function(){var e=document.querySelector('.ql-editor');return e?String((e.innerText||'').length):'NO'})()")));
console.log('HEAD='+String(await ev("(function(){var e=document.querySelector('.ql-editor');return e?(e.innerText||'').replace(/\\s+/g,' ').slice(0,80):'NO'})()")));
console.log('APPLY='+await clickEl('a,button,div,span','Apply Changes'));
await s(12000);
console.log('SAVE='+await clickEl('.js-save-button',''));
await s(14000);
console.log('PUB='+await clickEl('.js-publish-button',''));
await s(15000);
console.log('MODAL='+String(await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(x=>x.getBoundingClientRect().width>200);return m.length?(m[0].innerText||'').replace(/\\s+/g,' ').slice(0,150):'none'})()")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
