const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 await ev(`location.href='https://payhip.com/products'`);await sleep(7000);
 await ev(`(()=>{const a=[...document.querySelectorAll('a')].find(x=>/Add new product/i.test(x.innerText));a&&a.dispatchEvent(new MouseEvent('click',{bubbles:true}));return 1})()`);await sleep(5000);
 console.log('HIT '+await ev(`(()=>{const e=[...document.querySelectorAll('div,p,span,h1,h2,h3')].find(x=>x.children.length===0&&/^PHYSICAL PRODUCT$/i.test(x.innerText.trim()));if(!e)return 'NO';let p=e;for(let i=0;i<4;i++){p=p.parentElement;if(!p)break;}return (e.tagName+'|cls='+e.className+'|pw='+e.parentElement.className+'|hrefParent='+(p.querySelector('a')?p.querySelector('a').href:'none')+'|HTML='+p.outerHTML.slice(0,900))})()`));
 console.log('ALLPHYS '+await ev(`[...document.querySelectorAll('a')].map(a=>a.innerText.replace(/\\s+/g,' ').trim().slice(0,30)+'='+a.href).filter(x=>/physical|product/i.test(x)).slice(0,20).join(' | ')`));
 ws.close();process.exit(0)})();
