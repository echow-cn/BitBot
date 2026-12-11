const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/FAQs/i.test(e.innerText));if(!s)return 0;s.click();return 1})()`);
 await sleep(4000);
 const r=await p.ev(`(()=>{const h=[...document.querySelectorAll('.js-group-item .js-panel-heading')];if(!h.length)return 'noheads';h[0].click();return h.length})()`);
 console.log('heads',r);await sleep(2000);
 const sel=`.js-group-item:nth-child(1) input[placeholder="Type your heading..."]`;
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});if(!el)return 0;el.focus();el.select();return 1})()`);
 await p.send('Input.insertText',{text:'What exactly do I get after payment?'});
 await sleep(500);
 // char-level real typing attempt on top
 await p.send('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:65,key:'a',modifiers:2});
 await p.send('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:65,key:'a',modifiers:2});
 await sleep(200);
 await p.send('Input.insertText',{text:'What exactly do I get after payment?'});
 await sleep(500);
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});el.dispatchEvent(new Event('change',{bubbles:true}));el.dispatchEvent(new KeyboardEvent('keyup',{bubbles:true}));el.blur();return 1})()`);
 await sleep(2000);
 console.log('val',await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});return el?el.value:'gone'})()`));
 const prev=await p.ev(`(()=>{const f=document.querySelector('.preview-iframe');try{const s=[...f.contentDocument.querySelectorAll('.js-section-wrapper')].find(e=>/FAQ/i.test(e.innerText));return s?s.innerText.replace(/\\s+/g,' ').slice(0,300):'nosection'}catch(e){return 'ERR'}})()`);
 console.log('PREVIEW',prev);
 process.exit(0);
})();
