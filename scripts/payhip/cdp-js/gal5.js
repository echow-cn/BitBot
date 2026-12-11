const {connect,sleep}=require('./lib.js');
async function type(p,t){for(const ch of t){await p.send('Input.dispatchKeyEvent',{type:'keyDown',text:ch,unmodifiedText:ch,key:ch});await p.send('Input.dispatchKeyEvent',{type:'keyUp',key:ch});}}
(async()=>{
 const p=await connect();await sleep(800);
 for(let k=0;k<3;k++){
   const n=await p.ev(`document.querySelectorAll('.js-group-item').length`);
   const r=await p.ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${'n'}-1];const col=g.querySelector('.js-panel-collapse:not(.in)');if(col)g.querySelector('.js-panel-heading').click();return 1})()`);
   await sleep(1500);
   const rm=await p.ev(`(()=>{const n=document.querySelectorAll('.js-group-item').length;const g=document.querySelectorAll('.js-group-item')[n-1];const b=[...g.querySelectorAll('button,a')].find(e=>(e.innerText||'').trim()==='Remove item');if(!b)return 0;b.click();return 1})()`);
   await sleep(2000);
   console.log('removed',rm,'prev count',n,'now',await p.ev(`document.querySelectorAll('.js-group-item').length`));
 }
 const H='input[placeholder="Type your main heading..."]';
 await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(H)});el.focus();return 1})()`);
 await p.send('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:65,key:'a',code:'KeyA',modifiers:2});
 await p.send('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:65,key:'a',code:'KeyA',modifiers:2});
 await type(p,'What the prompts actually produce');
 await sleep(1200);
 console.log('heading',await p.ev(`document.querySelector(${JSON.stringify(H)}).value`));
 await p.ev(`document.activeElement.blur()`);await sleep(1500);
 const sv=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-save-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0&&r.width>0});if(!b)return 'no';b.click();return 'saved'})()`);
 console.log(sv);await sleep(8000);
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log(pub);await sleep(9000);
 await p.send('Page.navigate',{url:'https://payhip.com/WeeStore?g2='+Date.now()});await sleep(9000);
 console.log((await p.ev('document.body.innerText')).replace(/\n+/g,' | ').slice(0,700));
 process.exit(0);
})();
