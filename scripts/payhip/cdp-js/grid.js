const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore?g=1'),{method:'PUT'})).json();
 await sleep(9000);const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r&&r.result?r.result.value:null};
 await ev('window.scrollTo(0,document.body.scrollHeight/2)');await sleep(3000);
 console.log('G '+await ev(`JSON.stringify([...document.images].filter(i=>i.closest('a[href*="/b/"]')).map(i=>{const r=i.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height)+' '+i.naturalWidth+'x'+i.naturalHeight+' '+i.src.slice(-18)}))`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
