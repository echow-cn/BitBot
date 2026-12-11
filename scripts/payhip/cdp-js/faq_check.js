const {connect,openBuilder,sleep}=require('./lib.js');
async function typeChars(p, text){
  for(const ch of text){
    await p.send('Input.dispatchKeyEvent',{type:'char',text:ch,key:ch,unmodifiedText:ch});
  }
}
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/FAQs/i.test(e.innerText));s.click();return 1})()`);
 await sleep(4000);
 const h=await p.ev(`(()=>{const h=document.querySelectorAll('.js-group-item .js-panel-heading');h[0].click();return h.length})()`);
 console.log('heads',h);await sleep(1800);
 const selS=`input[placeholder="Type your heading..."]`;
 console.log('before',await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(selS)});return el?el.value:'none'})()`));
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(selS)});el.focus();el.select();return 1})()`);
 await p.send('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:219,modifiers:2,key:'Delete',code:'Delete'}); // noop
 await p.ev(`document.execCommand('delete')`);
 await typeChars(p,'What exactly do I get after payment?');
 await sleep(800);
 console.log('after',await p.ev(`(()=>{document.activeElement.blur();return 1})()`));
 await sleep(1500);
 console.log('val',await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(selS)});return el?el.value:'none'})()`));
 const prev=await p.ev(`(()=>{const f=document.querySelector('.preview-iframe');const s=[...f.contentDocument.querySelectorAll('.js-section-wrapper')].find(e=>/FAQ/i.test(e.innerText));return s.innerText.replace(/\\s+/g,' ').slice(0,180)})()`);
 console.log('prev',prev);
 process.exit(0);
})();
