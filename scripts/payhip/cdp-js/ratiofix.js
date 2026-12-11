const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:null};
 const gal=async()=>await ev(`(()=>{const f=document.querySelector('.js-preview-iframe');return JSON.stringify([...f.contentDocument.querySelectorAll('img')].filter(i=>/o_1/.test(i.src)).slice(-3).map(i=>i.src.split('/').pop().slice(0,12)+'|'+i.clientWidth+'x'+i.clientHeight))})()`);
 await ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Inside the pack/i.test(e.innerText));s&&s.click()})()`);
 await sleep(3500);
 console.log('before '+await gal());
 console.log('set '+await ev(`(()=>{const sel=[...document.querySelectorAll('select')].find(s=>s.value==='standardVertical');if(!sel)return 0;
  const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set;setter.call(sel,'fourThree');
  sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));
  const wrapper=sel.closest('.bootstrap-select');if(wrapper){const t=wrapper.querySelector('.filter-option-inner-inner');if(t)t.textContent='4:3 Four-Three';}
  return sel.value})()`));
 await sleep(4000);
 console.log('after '+await gal());
 await ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Inside the pack/i.test(e.innerText));s&&s.click()})()`);
 await sleep(1000);
 console.log('pub '+await ev(`(()=>{const b=document.querySelector('.js-publish-button');if(!b)return 0;b.click();return 1})()`));
 await sleep(9000);
 console.log('prev '+await gal());
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
