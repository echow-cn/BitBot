const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await sleep(1500);
 const sel=`input[placeholder="Type your heading..."]`;
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});el.focus();el.select();return 1})()`);
 // select all via ctrl+a
 await p.send('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:65,key:'a',code:'KeyA',modifiers:2});
 await p.send('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:65,key:'a',code:'KeyA',modifiers:2});
 await sleep(200);
 for(const ch of 'TEST QUESTION?'){
   await p.send('Input.dispatchKeyEvent',{type:'keyDown',text:ch,unmodifiedText:ch,key:ch});
   await p.send('Input.dispatchKeyEvent',{type:'keyUp',key:ch});
   await sleep(40);
 }
 await sleep(1500);
 console.log('val',await p.ev(`document.querySelector(${JSON.stringify(sel)}).value`));
 const prev=await p.ev(`(()=>{const f=document.querySelector('.preview-iframe');const s=[...f.contentDocument.querySelectorAll('.js-section-wrapper')].find(e=>/FAQ/i.test(e.innerText));return s.innerText.replace(/\\s+/g,' ').slice(0,150)})()`);
 console.log('prev',prev);
 process.exit(0);
})();
