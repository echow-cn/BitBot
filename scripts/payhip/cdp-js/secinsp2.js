const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(13000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const click=async expr=>{const b=JSON.parse(await ev(`(()=>{const el=${expr};if(!el)return 'null';el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');if(!b)return 'null';
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(b.x),y:Math.round(b.y)});
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(b.x),y:Math.round(b.y),button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(b.x),y:Math.round(b.y),button:'left',clickCount:1});return 'ok'};
 console.log('S '+await click(`[...document.querySelectorAll('li')].find(e=>e.innerText.trim()==='Collection'&&e.getBoundingClientRect().width>0)`));
 await sleep(7000);
 console.log('TXT '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,700)`));
 console.log('SEL '+await ev(`JSON.stringify([...document.querySelectorAll('select')].map(s=>({n:s.name,v:s.value,o:[...s.options].map(o=>o.value).slice(0,8)})))`));
 console.log('BTN '+await ev(`JSON.stringify([...document.querySelectorAll('button,a')].map(b=>b.innerText.replace(/\\s+/g,' ').trim()).filter(t=>/color|scheme|style|edit/i.test(t)&&t.length<40).slice(0,10))`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
