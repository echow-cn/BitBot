const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
for(let k=0;k<24;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
const js=`(async()=>{const t=await (await fetch('/js/app/dist/editorv2-builder.bundle.js?v=dajbffuwm')).text();
function ctx(k,a,b){const i=t.indexOf(k);return i<0?'NA':t.slice(Math.max(0,i-a),i+b)}
return JSON.stringify({main:ctx('get_main_segment_contents',500,700),save:ctx("'builder_aux/save'",900,1100),save2:ctx('"builder_aux/save"',900,1100)})})()`;
const r=await ev(js);
console.log('CTX='+r);
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
