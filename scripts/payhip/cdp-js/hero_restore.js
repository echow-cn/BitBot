const {connect,openBuilder,sleep}=require('./lib.js');
async function type(p,t){for(const ch of t){await p.send('Input.dispatchKeyEvent',{type:'keyDown',text:ch,unmodifiedText:ch,key:ch});await p.send('Input.dispatchKeyEvent',{type:'keyUp',key:ch});}}
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/45|Prompt packs/i.test(e.innerText));s.click();return 1})()`);
 await sleep(3500);
 const sel='input[placeholder="Type your heading..."]';
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});el.focus();return 1})()`);
 await p.send('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:65,key:'a',code:'KeyA',modifiers:2});
 await p.send('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:65,key:'a',code:'KeyA',modifiers:2});
 await type(p,'Prompt packs that ship real commercial work');
 await sleep(1200);
 console.log('val',await p.ev(`document.querySelector(${JSON.stringify(sel)}).value`));
 const sv=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-save-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0&&r.width>0});if(!b)return 'no';b.click();return 'saved'})()`);
 console.log(sv);await sleep(7000);
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log(pub);await sleep(8000);
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?r='+Date.now()});await sleep(8000);
 console.log((await p.ev('document.body.innerText')).replace(/\n+/g,' | ').slice(0,420));
 process.exit(0);
})();
