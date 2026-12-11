const {connect,openBuilder,sleep}=require('./lib.js');
const QA=[
 ['What exactly do I get after payment?','A ZIP archive with the full prompt library, workflow JSON, model and LoRA links, and a setup guide. The download link appears on screen and in your email right after checkout, so you can start in under a minute.'],
 ['Will these work with the tools I already use?','Yes. ComfyUI workflows import as JSON, LoRAs run in ComfyUI, Automatic1111 or Forge, prompt packs are plain text, and the automation templates run on current n8n 1.x.'],
 ['Can I sell the images and videos I make?','Yes. Every pack includes a commercial license: use the renders in paid ads, client work, product pages and print. The only restriction is reselling the source files themselves.'],
 ['Do I need an expensive GPU?','No. The packs are tuned for 8-12GB consumer cards, and each guide includes a low-VRAM path plus a free Colab fallback if you would rather not run anything locally.'],
 ['Are updates included?','Yes. Lifetime updates. When a model changes or a workflow improves, the pack is re-exported and you get the new version through the same download link at no extra cost.'],
 ['What if it is not what I expected?','Email me within 7 days and I will help you get it running. If it still does not fit your workflow you get a refund, no argument.']
];
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 const s=await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/FAQs/i.test(e.innerText));if(!s)return 0;s.click();return 1})()`);
 console.log('sec',s);await sleep(4000);
 // main heading
 const H='input[placeholder="Type your main heading..."]';
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(H)});el.focus();el.select();return 1})()`);
 await p.send('Input.insertText',{text:'Everything buyers ask before checkout'});
 await sleep(400);
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(H)});el.dispatchEvent(new Event('change',{bubbles:true}));el.blur();return 1})()`);
 await sleep(1200);
 for(let i=1;i<=6;i++){
   await p.ev(`(()=>{const g=document.querySelector('.js-group-item:nth-child(${i})');const collapsed=g.querySelector('.js-panel-collapse:not(.in)');if(collapsed){g.querySelector('.js-panel-heading').click()}return 1})()`);
   await sleep(1400);
   const qs=`.js-group-item:nth-child(${i}) input[placeholder="Type your heading..."]`;
   await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(qs)});if(!el)return 0;el.focus();el.select();return 1})()`);
   await p.send('Input.insertText',{text:QA[i-1][0]});
   await sleep(300);
   await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(qs)});el.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`);
   await sleep(200);
   const as=`.js-group-item:nth-child(${i}) .ql-editor`;
   await p.ev(`(()=>{const ed=document.querySelector(${JSON.stringify(as)});if(!ed)return 0;ed.focus();document.execCommand('selectAll');document.execCommand('insertText',false,${JSON.stringify(QA[i-1][1])});return 1})()`);
   await sleep(700);
   const check=await p.ev(`(()=>{const g=document.querySelector('.js-group-item:nth-child(${i})');const el=g.querySelector('input[placeholder="Type your heading..."]');const q=g.querySelector('.ql-editor');return JSON.stringify({q:el?el.value.slice(0,40):'',a:q?q.innerText.slice(0,40):''})})()`);
   console.log(i,check);
 }
 const sv=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-save-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0&&r.width>0});if(!b)return 'no';b.click();return 'saved'})()`);
 console.log(sv);await sleep(8000);
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log(pub);await sleep(9000);
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?h='+Date.now()});await sleep(9000);
 const out=await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section-wrapper')].find(e=>/FAQ/i.test(e.innerText));return s?s.innerText.replace(/\\s+/g,' ').slice(0,700):'nosection'})()`);
 console.log('LIVE:',out);process.exit(0);
})();
