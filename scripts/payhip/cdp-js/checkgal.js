const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore?x='+Date.now()),{method:'PUT'})).json();
 await sleep(12000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 for(let i=0;i<5;i++){await ev('window.scrollBy(0,900)');await sleep(1800);}
 console.log('GAL '+await ev(`(()=>{const imgs=[...document.images].filter(i=>/o_1/.test(i.src));return JSON.stringify(imgs.map(i=>({id:i.src.split('/').pop().slice(0,20),n:i.naturalWidth+'x'+i.naturalHeight,c:Math.round(i.clientWidth)+'x'+Math.round(i.clientHeight),top:Math.round(i.getBoundingClientRect().top+window.scrollY)})))})()`));
 console.log('TXT '+await ev(`document.body.innerText.replace(/\\n+/g,' | ').match(/Inside the pack[^|]{0,80}/)?.[0]||'-'`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
