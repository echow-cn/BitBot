const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+process.argv[2]),{method:'PUT'})).json();
 await sleep(12000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('INFO '+await ev(`JSON.stringify({price:(document.querySelector('input[name=p_price]')||{}).value,pwyw:[...document.querySelectorAll('input')].filter(i=>/name_your|pay_what|pwyw/i.test(i.name+i.id)).map(i=>i.name+'='+i.checked),file:[...document.querySelectorAll('a.js-uploaddelete')].map(a=>a.parentElement.innerText.replace(/\\s+/g,' ').slice(0,60)),status:(()=>{const c=[...document.querySelectorAll('input[name=product_status]')].find(x=>x.checked);return c?c.value:'none'})()})`));
 console.log('IMG '+await ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image img')].map(i=>i.src.replace('https://pe56d.s3.amazonaws.com/','').slice(0,20)).filter(s=>s.startsWith('o_')))`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();
