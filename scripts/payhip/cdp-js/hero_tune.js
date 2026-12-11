const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Prompt packs that ship/i.test(e.innerText));s.click();return 1})()`);
 await sleep(4000);
 // open Background panel
 await p.ev(`(()=>{const b=[...document.querySelectorAll('button,.btn,div')].find(e=>(e.innerText||'').trim()==='Background'&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().width<400);if(!b)return 0;b.click();return 1})()`);
 await sleep(2500);
 const st=await p.ev(`(()=>{const rows=[...document.querySelectorAll('.color-picker-row, .form-group, .js-form-component-row')].map(r=>({t:(r.innerText||'').replace(/\\s+/g,' ').slice(0,60),inp:[...r.querySelectorAll('input')].map(i=>i.value)})).filter(r=>/overlay|opacity|width/i.test(r.t));return JSON.stringify(rows.slice(0,8))})()`);
 console.log(st);
 // try setting overlay opacity input
 const r=await p.ev(`(()=>{const lbl=[...document.querySelectorAll('*')].find(e=>/overlay opacity/i.test(e.innerText||'')&&e.children.length===0);if(!lbl)return 'nolabel';let box=lbl.closest('.form-group,.js-form-component-row')||lbl.parentElement.parentElement;const inp=box.querySelector('input');if(!inp)return 'noinput';inp.focus();inp.select();return 'ok:'+inp.value})()`);
 console.log(r);
 await p.send('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:65,key:'a',code:'KeyA',modifiers:2});
 await p.send('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:65,key:'a',code:'KeyA',modifiers:2});
 for(const ch of '45'){await p.send('Input.dispatchKeyEvent',{type:'keyDown',text:ch,unmodifiedText:ch,key:ch});await p.send('Input.dispatchKeyEvent',{type:'keyUp',key:ch});}
 await sleep(500);
 await p.ev(`document.activeElement.blur()`);
 await sleep(1500);
 console.log('opacity now',await p.ev(`(()=>{const el=[...document.querySelectorAll('input')].find(i=>/^\\d+%?$/.test(i.value)&&i.offsetParent!==null);return el?el.value:'?'})()`));
 const h=await p.ev(`(()=>{const f=document.querySelector('.preview-iframe');const s=f.contentDocument.querySelector('.js-builder-section');const all=[...f.contentDocument.querySelectorAll('section,div.js-section-wrapper')];return all.length})()`);
 console.log('prev sections',h);
 process.exit(0);
})();
