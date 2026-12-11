const {connect,openBuilder,sleep}=require('./lib.js');
async function realType(p, sel, text){
  await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});el.focus();el.select();return 1})()`);
  await p.send('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:65,modifiers:2,key:'a'});
  await p.send('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:65,modifiers:2,key:'a'});
  await p.send('Input.insertText',{text});
  await sleep(300);
  await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});el.blur();return 1})()`);
  await sleep(600);
  return p.ev(`document.querySelector(${JSON.stringify(sel)}).value`);
}
(async()=>{
 const p=await connect();await openBuilder(p);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Make It Happen|Headline/i.test(e.innerText||''));if(s)s.click();return 1})()`);
 await sleep(4000);
 console.log('h:',await realType(p,'input[placeholder="Type your heading..."]','Prompt packs that ship real commercial work'));
 console.log('b:',await realType(p,'input[placeholder="Type your button text..."]','Browse the packs'));
 await sleep(2500);
 const prev=await p.ev(`(()=>{const f=document.querySelector('.preview-iframe');try{return f.contentDocument.body.innerText.slice(0,600)}catch(e){return 'ERR'}})()`);
 console.log('PREVIEW:',prev.replace(/\n/g,' | ').slice(0,400));
 process.exit(0);
})();
