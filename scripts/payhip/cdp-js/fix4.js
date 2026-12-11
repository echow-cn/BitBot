const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/product/edit/uT2rY'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 const st=await ev(`(()=>{const r=[...document.querySelectorAll('input[name=product_status]')];const t=r.find(x=>x.value==='invisible');if(!t)return 'NOOPT';t.click();t.dispatchEvent(new Event('change',{bubbles:true}));t.checked=true;return (r.find(x=>x.checked)||{}).value})()`);
 await sleep(1200);
 const sub=await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Save Changes/i.test(x.innerText||''));if(!b)return 'NONE';b.scrollIntoView({block:'center'});b.click();return 'clicked'})()`);
 await sleep(12000);
 console.log('RES st='+st+' sub='+sub+' url='+(await ev('location.href')).slice(0,70));
 await ev(`location.href='https://payhip.com/product/edit/uT2rY'`);await sleep(9000);
 console.log('VERIFY '+await ev(`(()=>{const r=[...document.querySelectorAll('input[name=product_status]')];return r.map(x=>x.value+(x.checked?'*':'')).join(',')})()`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
