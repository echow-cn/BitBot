const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2000);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/About Me/.test(e.innerText));s.click();return 1})()`);
 await sleep(4000);
 const info=await p.ev(`(()=>{const vis=e=>e.offsetParent!==null;
  return JSON.stringify({body:document.body.innerText.replace(/\\n+/g,' | ').slice(0,900),
  inputs:[...document.querySelectorAll('input[type=text],input:not([type]),textarea')].filter(vis).map(i=>({ph:i.placeholder,v:i.value.slice(0,60),cls:i.className.slice(0,40)})),
  quill:[...document.querySelectorAll('.ql-editor')].filter(vis).map(q=>q.innerText.slice(0,150)),
  btns:[...document.querySelectorAll('button,a')].filter(vis).map(b=>(b.innerText||'').replace(/\\s+/g,' ').trim()).filter(x=>x&&x.length<28).slice(0,40)})})()`);
 p.save('ds',info);console.log(info.slice(0,3000));process.exit(0);
})();
