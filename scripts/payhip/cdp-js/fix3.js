const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/product/edit/uT2rY'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 console.log('ALLSUB='+await ev(`[...document.querySelectorAll('input[type=submit],button')].map(x=>x.tagName+':'+(x.name||'-')+':'+(x.id||'-')+':'+((x.value||x.innerText||'').trim().slice(0,20))).slice(0,40).join(' | ')`));
 const st=await ev(`(()=>{const r=[...document.querySelectorAll('input[name=product_status]')];const t=r.find(x=>x.value==='invisible');if(!t)return 'NOOPT';t.click();t.dispatchEvent(new Event('change',{bubbles:true}));t.checked=true;return (r.find(x=>x.checked)||{}).value})()`);
 await sleep(1000);
 const sub=await ev(`(()=>{const b=document.querySelector('input[type=submit][name=edit]')||[...document.querySelectorAll('input[type=submit]')].find(x=>/save|update/i.test(x.value||''));if(!b)return 'NONE';b.scrollIntoView({block:'center'});b.click();return 'clicked:'+(b.value||'')})()`);
 await sleep(10000);
 console.log('RES st='+st+' sub='+sub+' url='+(await ev('location.href')).slice(0,70));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
