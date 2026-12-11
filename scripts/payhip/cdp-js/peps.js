const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';return r.result.result.value}catch(e){return 'X:'+e.message}};
for(let k=0;k<24;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
const js=`(async()=>{try{
 const t=await (await fetch('/js/app/dist/editorv2-builder.bundle.js?v=dajbffuwm')).text();
 const m=[...new Set((t.match(/builder_aux\\/[a-zA-Z0-9_\\-]+/g)||[]))];
 const sec=(t.match(/section[a-zA-Z_]*\\s*[:=]\\s*\\{[^}]{0,60}/g)||[]).slice(0,5);
 return JSON.stringify({n:t.length,eps:m.slice(0,60)});
}catch(e){return 'ERR:'+e.message}})()`;
console.log('EPS='+await ev(js));
console.log('METH='+await ev("Object.keys(window.payhipBuilder||{}).filter(k=>typeof window.payhipBuilder[k]==='function').join(',')").slice(0,600));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
