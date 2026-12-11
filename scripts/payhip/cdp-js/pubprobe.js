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
 console.log('click '+await ev(`(()=>{const b=document.querySelector('.js-publish-button')||[...document.querySelectorAll('button')].find(e=>(e.innerText||'').trim()==='Publish');if(!b)return 0;b.click();return b.className})()`));
 await sleep(3000);
 console.log('modal '+await ev(`(()=>{const m=[...document.querySelectorAll('.modal,.swal2-popup,.publish-modal')].filter(e=>e.offsetParent!==null);return JSON.stringify(m.map(e=>({cls:e.className.slice(0,30),txt:(e.innerText||'').replace(/\\s+/g,' ').slice(0,220)})))`));
 await sleep(500);
 console.log('bodybtn '+await ev(`JSON.stringify([...document.querySelectorAll('button,a')].filter(e=>e.offsetParent!==null).map(e=>(e.innerText||'').trim()).filter(Boolean).slice(-14))`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
