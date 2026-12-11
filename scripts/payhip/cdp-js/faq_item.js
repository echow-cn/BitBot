const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await sleep(1500);
 const r=await p.ev(`(()=>{const it=[...document.querySelectorAll('*')].filter(e=>(e.innerText||'').trim()==='Item'&&e.getBoundingClientRect().width>0&&e.children.length<3);if(!it.length)return 'no';it[0].click();return it.length})()`);
 console.log('item click',r);await sleep(3000);
 const info=await p.ev(`(()=>{const vis=e=>e.offsetParent!==null;return JSON.stringify({body:document.body.innerText.replace(/\\n+/g,' | ').slice(0,900),inputs:[...document.querySelectorAll('input,textarea')].filter(vis).map(i=>({ph:i.placeholder,v:i.value.slice(0,30)})),ce:[...document.querySelectorAll('[contenteditable]')].filter(vis).map(x=>({cls:x.className.slice(0,25),t:x.innerText.slice(0,40)}))})})()`);
 console.log(info.slice(0,2000));process.exit(0);
})();
