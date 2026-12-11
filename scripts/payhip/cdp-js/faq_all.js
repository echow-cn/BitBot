const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
const QA=[
 ['What exactly do I get after payment?','A ZIP archive with the full prompt library, workflow JSON, model and LoRA links, and a setup guide. The download link appears on screen and in your email immediately after checkout, so you can start in under a minute.'],
 ['Will these work with the tools I already use?','Yes. ComfyUI workflows ship as importable JSON, LoRAs run in ComfyUI, Automatic1111 or Forge, prompt packs are plain text, and the automation templates run on current n8n 1.x. Every file ships with a version note.'],
 ['Can I sell the images and videos I make?','Yes. Every pack includes a commercial license: use the renders in paid ads, client work, product pages and print. The only restriction is reselling the source files themselves.'],
 ['Do I need an expensive GPU?','No. The packs are tuned for 8-12GB consumer cards, and each guide includes a low-VRAM path plus a free Colab fallback if you would rather not run anything locally.'],
 ['Are updates included?','Every purchase includes lifetime updates. When a model changes or a workflow improves, the pack is re-exported and you get the new version through the same download link, at no extra cost.'],
 ['What if it is not what I expected?','Email me within 7 days and I will help you get it running. If it still does not fit your workflow you get a refund, no argument.']
];
async function fillItem(p, idx, q, a){
  await p.ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${idx}];g.querySelector('.js-panel-heading').click();return 1})()`);
  await sleep(1600);
  await p.ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${idx}];const el=g.querySelector('input[placeholder="Type your heading..."]');el.focus();el.select();return 1})()`);
  await p.send('Input.insertText',{text:q});
  await sleep(400);
  await p.ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${idx}];const ed=g.querySelector('.ql-editor');ed.focus();document.execCommand('selectAll');document.execCommand('insertText',false,${JSON.stringify(a)});return 1})()`);
  await sleep(700);
  await p.ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${idx}];g.querySelector('input[placeholder="Type your heading..."]').blur();return 1})()`);
  await sleep(700);
}
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await clickByText(p,'Add section');await sleep(4000);
 await p.ev(`(()=>{const d=document.querySelector('.section-picker-iframe').contentDocument;const a=[...d.querySelectorAll('a.js-content-section-family-link')].find(e=>(e.innerText||'').trim()==='FAQs');a.click();return 1})()`);
 await sleep(3000);
 await p.ev(`(()=>{const d=document.querySelector('.section-picker-iframe').contentDocument;d.querySelectorAll('.builder-section-picker-modal-preview-item')[0].click();return 1})()`);
 await sleep(5000);
 const hsel='input[placeholder="Type your main heading..."]';
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(hsel)});el.focus();el.select();return 1})()`);
 await p.send('Input.insertText',{text:'Everything buyers ask before checkout'});
 await sleep(400);
 await p.ev(`(()=>{document.querySelector(${JSON.stringify(hsel)}).blur();return 1})()`);
 await sleep(900);
 for(let i=0;i<3;i++){await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a')].find(e=>(e.innerText||'').trim()==='Add Item'&&e.getBoundingClientRect().width>0);if(!b)return 0;b.click();return 1})()`);await sleep(1600);}
 console.log('items',await p.ev(`document.querySelectorAll('.js-group-item').length`));
 for(let i=0;i<QA.length;i++) await fillItem(p,i,QA[i][0],QA[i][1]);
 const sv=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-save-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0&&r.width>0});if(!b)return 'no';b.click();return 'saved'})()`);
 console.log(sv);await sleep(8000);
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log(pub);await sleep(9000);
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?g='+Date.now()});await sleep(9000);
 console.log((await p.ev('document.body.innerText')).replace(/\n+/g,' | ').slice(0,1400));
 process.exit(0);
})();
