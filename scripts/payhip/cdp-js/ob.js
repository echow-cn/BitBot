const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(20000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:null};
 console.log('NEWTAB '+nt.id);
 console.log('T '+await ev('document.title'));
 console.log('IF '+await ev('document.querySelectorAll("iframe").length'));
 console.log('LIST '+await ev(`JSON.stringify([...document.querySelectorAll('*')].filter(e=>{const t=(e.innerText||'').trim();if(!t||t.length>45||t.includes('\\n'))return false;const r=e.getBoundingClientRect();return r.left>=0&&r.left<360&&r.width>80&&r.height>=16&&r.height<80}).map(e=>(e.innerText||'').trim().slice(0,40)).slice(0,40))`));
 ws.close();process.exit(0);
})();
