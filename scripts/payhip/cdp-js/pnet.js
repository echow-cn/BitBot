const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,120);return r.result.result.value}catch(e){return 'X'}};
for(let k=0;k<24;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
await s(4000);
console.log('RES='+await ev("performance.getEntriesByType('resource').map(r=>r.name).filter(n=>/api|graphql|page|builder|section/i.test(n)).filter((v,i,a)=>a.indexOf(v)===i).slice(-30).join(' | ')"));
console.log('LS='+await ev("Object.keys(localStorage).slice(0,20).join(',')"));
console.log('GLOBALS='+await ev("Object.keys(window).filter(k=>/payhip|store|builder|app/i.test(k)).slice(0,25).join(',')"));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
