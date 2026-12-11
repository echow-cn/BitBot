const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';return r.result.result.value}catch(e){return 'X'}};
for(let k=0;k<26;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
await s(4000);
const js="(async()=>{try{var j=await (await fetch('/builder_aux/get_page_navigation_data?offset=0&limit=50&searchTermProvided=0&type=custom&environmentIdEncrypted=ZjBLmReDGm',{headers:{'x-requested-with':'XMLHttpRequest'}})).json();return JSON.stringify(j).slice(0,3500)}catch(e){return 'ERR:'+e.message}})()";
console.log('C='+String(await ev(js)).slice(0,3600));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
