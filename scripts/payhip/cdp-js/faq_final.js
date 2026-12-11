const {connect,openBuilder,sleep}=require('./lib.js');
const QA=[
 ['What exactly do I get after payment?','A ZIP archive with the full prompt library, workflow JSON, model and LoRA links, and a setup guide. The download link appears on screen and in your email right after checkout, so you can start in under a minute.'],
 ['Will these work with the tools I already use?','Yes. ComfyUI workflows import as JSON, LoRAs run in ComfyUI, Automatic1111 or Forge, prompt packs are plain text, and the automation templates run on current n8n 1.x.'],
 ['Can I sell the images and videos I make?','Yes. Every pack includes a commercial license: use the renders in paid ads, client work, product pages and print. The only restriction is reselling the source files themselves.'],
 ['Do I need an expensive GPU?','No. The packs are tuned for 8-12GB consumer cards, and each guide includes a low-VRAM path plus a free Colab fallback if you would rather not run anything locally.'],
 ['Are updates included?','Yes. Lifetime updates. When a model changes or a workflow improves, the pack is re-exported and you get the new version through the same download link at no extra cost.'],
 ['What if it is not what I expected?','Email me within 7 days and I will help you get it running. If it still does not fit your workflow you get a refund, no argument.']
];
async function selectAll(p){
 await p.send('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:65,key:'a',code:'KeyA',modifiers:2});
 await p.send('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:65,key:'a',code:'KeyA',modifiers:2});
 await sleep(120);
}
async function typeText(p,text){
 for(const ch of text){
   await p.send('Input.dispatchKeyEvent',{type:'keyDown',text:ch,unmodifiedText:ch,key:ch});
   await p.send('Input.dispatchKeyEvent',{type:'keyUp',key:ch});
 }
}
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/FAQs/i.test(e.innerText));s.click();return 1})()`);
 await sleep(4000);
 const H='input[placeholder="Type your main heading..."]';
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(H)});el.focus();return 1})()`);
 await selectAll(p);await typeText(p,'Everything buyers ask before checkout');
 await sleep(800);
 for(let i=1;i<=6;i++){
   await p.ev(`(()=>{const g=document.querySelector('.js-group-item:nth-child(${i})');if(g.querySelector('.js-panel-collapse:not(.in)'))g.querySelector('.js-panel-heading').click();return 1})()`);
   await sleep(1300);
   const qs=`.js-group-item:nth-child(${i}) input[placeholder="Type your heading..."]`;
   await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(qs)});el.focus();return 1})()`);
   await selectAll(p);await typeText(p,QA[i-1][0]);
   await sleep(400);
   const as=`.js-group-item:nth-child(${i}) .ql-editor`;
   await p.ev(`(()=>{const ed=document.querySelector(${JSON.stringify(as)});ed.focus();return 1})()`);
   await selectAll(p);await typeText(p,QA[i-1][1]);
   await sleep(600);
   const chk=await p.ev(`(()=>{const g=document.querySelector('.js-group-item:nth-child(${i})');return (g.querySelector('input[placeholder="Type your heading..."]').value.slice(0,30))+' | '+(g.querySelector('.ql-editor').innerText.slice(0,30))})()`);
   console.log(i,chk);
 }
 await p.ev(`document.activeElement.blur()`);
 await sleep(1500);
 const sv=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-save-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0&&r.width>0});if(!b)return 'no';b.click();return 'saved'})()`);
 console.log(sv);await sleep(8000);
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log(pub);await sleep(9000);
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?j='+Date.now()});await sleep(9000);
 const out=await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section-wrapper')].find(e=>/FAQ/i.test(e.innerText));return s?s.innerText.replace(/\\s+/g,' ').slice(0,500):'nosection'})()`);
 console.log('LIVE:',out);process.exit(0);
})();
