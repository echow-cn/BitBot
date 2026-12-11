const {connect,openBuilder,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);await sleep(2500);
 await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Prompt packs that ship/i.test(e.innerText));if(!s)return 0;s.click();return 1})()`);
 await sleep(4000);
 const info=await p.ev(`(()=>{const vis=e=>e.offsetParent!==null;return JSON.stringify({body:document.body.innerText.replace(/\\n+/g,' | ').slice(0,900),inputs:[...document.querySelectorAll('input,select,textarea')].filter(vis).map(i=>({tag:i.tagName,ph:i.placeholder,v:(i.value||'').slice(0,25),cls:i.className.slice(0,35)}))})})()`);
 console.log(info.slice(0,2600));process.exit(0);
})();
