const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('HIT '+await ev(`(()=>{const e=document.elementFromPoint(167,167);return e?e.tagName+'.'+e.className+'|'+(e.innerText||'').slice(0,30):'none'})()`));
 console.log('OVER '+await ev(`JSON.stringify([...document.querySelectorAll('div')].filter(d=>{const s=getComputedStyle(d);const r=d.getBoundingClientRect();return r.width>800&&r.height>500&&(s.position==='fixed'||s.position==='absolute')&&s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>0.1}).map(d=>d.className.slice(0,40)))`));
 console.log('DISP '+await ev(`JSON.stringify([...document.querySelectorAll('.section.js-section')].slice(0,3).map(e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return [e.innerText.slice(0,12),Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),s.pointerEvents,s.display]}))`));
 ws.close();process.exit(0)})();
