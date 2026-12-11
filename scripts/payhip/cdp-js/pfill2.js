const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
const TEXT=`Terms of Service
Last updated: 11 December 2026
These terms govern your purchase and use of digital products sold by Wee Store ("we", "us"). By placing an order you accept them.
1. Products: we sell digital files such as prompt packs, workflow templates and asset packs. Nothing is shipped physically. Files are delivered by email as download links after payment clears.
2. Licence: you receive a non-exclusive, non-transferable licence to use the purchased files for your own personal or commercial projects, including client work. You may not resell, redistribute, sublicense or publish the files as your own product, nor include them in a competing template or asset pack.
3. Delivery: download links are sent to the email address supplied at checkout, normally within minutes. Check your spam folder before contacting us. Links stay active for at least 30 days.
4. Pricing and taxes: prices are shown at checkout. Where required, applicable taxes are added and shown before payment. Payments are processed by PayPal.
5. Refunds: digital products are covered by the policy published on our Refund & Return Policy page, which forms part of these terms.
6. Acceptable use: you agree not to use our files in a way that breaks the law, infringes third-party rights or breaches the terms of any platform the files are designed for, including ComfyUI, n8n or AI model licences.
7. No warranty: files are provided as described and "as is". We do not guarantee that they will meet every specific requirement, or that third-party tools they depend on will keep working.
8. Limitation of liability: to the extent permitted by law, our total liability for any order is limited to the amount you paid for it. We are not liable for lost profits or indirect losses.
9. Support: reasonable support for setup questions is provided by email for 30 days after purchase.
10. Changes: we may update these terms; the version in force is the one published when you place your order.
11. Contact: support@echow.cn`;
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
await clickEl('li.js-row','Terms of Service');await s(14000);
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
