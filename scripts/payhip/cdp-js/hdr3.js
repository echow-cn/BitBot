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
 const click=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});};
 await click(650,95); await sleep(4000);
 console.log('PANEL '+await ev(`(()=>{const ps=[...document.querySelectorAll('[class*=panel],[class*=sidebar],[class*=inspector]')].filter(e=>e.getBoundingClientRect().width>150&&e.getBoundingClientRect().height>200);const e=ps.sort((a,b)=>b.innerText.length-a.innerText.length)[0];return e?e.innerText.replace(/\\n+/g,' | ').slice(0,900):'none'})()`));
 console.log('CTRLS '+await ev(`JSON.stringify([...document.querySelectorAll('button,input,select,a')].filter(e=>{const r=e.getBoundingClientRect();return r.width>20&&r.height>10&&r.left>640}).slice(0,40).map(e=>e.tagName+':'+((e.innerText||e.value||e.getAttribute('aria-label')||e.className)+'').replace(/\\s+/g,' ').slice(0,28)))`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
