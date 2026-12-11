const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 await ev(`(()=>{const b=[...document.querySelectorAll('*')].find(e=>e.children.length===0&&(e.innerText||'').trim()==='Header');b&&b.click()})()`);
 await sleep(4000);
 console.log('CLICK '+await ev(`(()=>{const b=[...document.querySelectorAll('*')].filter(e=>e.children.length===0&&(e.innerText||'').trim()==='Navigation Links');if(!b.length)return 'no';b[b.length-1].click();return b.length})()`));
 await sleep(3500);
 console.log('TXT '+await ev(`document.body.innerText.replace(/\\n+/g,' | ').slice(0,1600)`));
 console.log('INPUTS '+await ev(`JSON.stringify([...document.querySelectorAll('input,select')].filter(e=>e.getBoundingClientRect().width>10).map(e=>e.getAttribute('name')+'='+e.value))`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
