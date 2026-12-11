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
 await ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Inside the pack/i.test(e.innerText));s&&s.click()})()`);
 await sleep(3500);
 console.log('toggles '+await ev(`JSON.stringify([...document.querySelectorAll('.bootstrap-select')].filter(e=>e.offsetParent!==null).map(e=>({label:(e.querySelector('.filter-option-inner-inner')||{}).innerText||'',x:e.getBoundingClientRect().left|0,y:e.getBoundingClientRect().top|0})))`));
 console.log('open '+await ev(`(()=>{const b=[...document.querySelectorAll('.bootstrap-select')].find(e=>/2:3/.test(e.innerText));if(!b)return 0;b.querySelector('button').click();return 1})()`));
 await sleep(1500);
 console.log('items '+await ev(`JSON.stringify([...document.querySelectorAll('.bootstrap-select.show .dropdown-menu li, .dropdown-menu.show li')].map(e=>(e.innerText||'').trim()).filter(Boolean))`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
