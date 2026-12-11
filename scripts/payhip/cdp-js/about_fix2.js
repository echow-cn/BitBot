const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2000);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/About Me/.test(e.innerText));s.click();return 1})()`);
 await sleep(4000);
 const sel='input[placeholder="Type your name or company name..."]';
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});el.focus();el.select();return 1})()`);
 await p.send('Input.insertText',{text:'Wee Store · Digital Assets for E-commerce'});
 await sleep(300);
 await p.send('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:13,key:'Enter',code:'Enter',text:'\r'});
 await p.send('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:13,key:'Enter',code:'Enter'});
 await sleep(1500);
 const prev=await p.ev(`(()=>{const f=document.querySelector('.preview-iframe');try{const w=[...f.contentDocument.querySelectorAll('.js-section-wrapper')].find(e=>/art director/i.test(e.innerText));const im=w.querySelector('.section-image img,.section-image');return JSON.stringify({txt:w.innerText.replace(/\\s+/g,' ').slice(0,160),img:im?(im.src||im.getAttribute('style')||'').slice(0,120):''})}catch(e){return 'ERR'+e.message}})()`);
 console.log(prev);
 p.shot('about_prev');
 process.exit(0);
})();
