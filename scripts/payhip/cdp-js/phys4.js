const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR'};
 await ev(`location.href='https://payhip.com/products'`);await sleep(7000);
 console.log('CLICK '+await ev(`(()=>{const a=[...document.querySelectorAll('a')].find(x=>/^Add new product$/i.test(x.innerText.trim()));if(!a)return 'NOA';a.click();return 'clicked'})()`));
 await sleep(4500);
 console.log('HAS '+await ev(`document.body.innerText.includes('CREATE NEW PRODUCT')`));
 console.log('CARD '+await ev(`(()=>{const e=[...document.querySelectorAll('*')].filter(x=>x.children.length===0&&/Sell clothes/i.test(x.innerText)).pop();if(!e)return 'NOCARD';let p=e;for(let i=0;i<3;i++)p=p.parentElement;return p.outerHTML.slice(0,1200)})()`));
 console.log('PARENT '+await ev(`(()=>{const e=[...document.querySelectorAll('*')].filter(x=>x.children.length===0&&/Sell clothes/i.test(x.innerText)).pop();if(!e)return 'NOCARD';let p=e;for(let i=0;i<4;i++)p=p.parentElement;return p.id||p.className||p.tagName})()`));
 ws.close();process.exit(0)})();
