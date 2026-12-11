const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore?g=3'),{method:'PUT'})).json();
 await sleep(10000);const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true});return r&&r.result?r.result.value:null};
 for(let i=0;i<6;i++){await ev('window.scrollBy(0,700)');await sleep(800);}
 console.log('D '+await ev(`JSON.stringify([...document.images].filter(i=>/9v1ak913rt1a|gb14tf1je71a/.test(i.src)).map(i=>{const r=i.getBoundingClientRect();const cs=getComputedStyle(i);const par=i.parentElement;return {src:i.src.slice(-14),w:Math.round(r.width),h:Math.round(r.height),fit:cs.objectFit,pos:cs.objectPosition,cls:(i.className+'').slice(0,40),pw:Math.round(par.getBoundingClientRect().width),ph:Math.round(par.getBoundingClientRect().height),pcls:(par.className+'').slice(0,40)}}))`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
