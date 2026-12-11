const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 // click the Headline Section in left list
 const secs=await p.ev(`JSON.stringify([...document.querySelectorAll('.js-section')].map((e,i)=>({i,t:(e.innerText||'').replace(/\\s+/g,' ').slice(0,40),cls:e.className.slice(0,60)})))`);
 console.log(secs);
 const r=await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Headline Section/i.test(e.innerText||''));if(!s)return 'none';s.click();return 'ok'})()`);
 console.log(r);await sleep(3000);
 const info=await p.ev(`(()=>{const panel=document.querySelector('.js-section-settings-panel,[class*=section-settings]')||document.body;
   const ce=[...document.querySelectorAll('[contenteditable=true]')].map(d=>({cls:d.className.slice(0,50),html:d.innerHTML.slice(0,120),vis:d.offsetParent!==null}));
   const inp=[...document.querySelectorAll('input[type=text],textarea')].filter(i=>i.offsetParent!==null).map(i=>({ph:i.placeholder,v:i.value,cls:i.className.slice(0,50)}));
   const radios=[...document.querySelectorAll('select')].map(s=>s.className.slice(0,40)+'='+s.value);
   return JSON.stringify({ce,inp,radios})})()`);
 p.save('hp',info);await p.shot('hp');console.log(info.slice(0,2500));process.exit(0);
})();
