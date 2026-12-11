const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore?g=2'),{method:'PUT'})).json();
 await sleep(10000);const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r&&r.result?r.result.value:null};
 for(let i=0;i<6;i++){await ev('window.scrollBy(0,600)');await sleep(900);}
 console.log('G '+await ev(`JSON.stringify([...document.images].filter(i=>i.naturalWidth>300).map(i=>{const r=i.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),i.naturalWidth,i.naturalHeight,i.src.slice(-16)].join('x')}).slice(0,14))`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
