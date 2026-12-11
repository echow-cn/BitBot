const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const val=process.argv[2];
 console.log(await evalJs(c,`(()=>{
  const inp=[...document.querySelectorAll('input[type=text]')].find(e=>/What the prompts actually produce/.test(e.value||'')||/heading/i.test(e.placeholder||''));
  if(!inp)return 'NF';
  const setter=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
  setter.call(inp,${JSON.stringify(val)});
  inp.dispatchEvent(new Event('input',{bubbles:true}));
  inp.dispatchEvent(new Event('change',{bubbles:true}));
  inp.dispatchEvent(new KeyboardEvent('keyup',{bubbles:true,key:'e'}));
  return 'set:'+inp.value;
 })()`));
 await sleep(1500);
 console.log('APPLY',await evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const b=[...document.querySelectorAll('button')].filter(vis).find(e=>/^Apply Changes$/.test((e.innerText||'').trim()));if(!b)return 'NF';b.click();return 'ok'})()`));
 await sleep(2500);
 console.log('SAVE',await evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const b=[...document.querySelectorAll('button')].filter(vis).find(e=>/^Save Changes$/.test((e.innerText||'').trim()));if(!b)return 'NF';b.click();return 'ok'})()`));
 await sleep(4000);
 console.log(await evalJs(c,`(()=>{const t=e=>((e.innerText||'')+'').trim().replace(/\\s+/g,' ');return JSON.stringify([...document.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().height>0&&/saved/i.test(t(e))&&t(e).length<50).map(t).slice(0,3))})()`));
 c.close();
})();
