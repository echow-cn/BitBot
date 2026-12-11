const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
for(let k=0;k<24;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
const js=`(async()=>{
 const base='/builder_aux/get_main_segment_contents';
 const tries=[
  '?pageType=custom&pageSpecificId=nKGvlKDazb&environmentIdEncrypted=ZjBLmReDGm',
  '?page_type=custom&page_specific_id=nKGvlKDazb&environmentIdEncrypted=ZjBLmReDGm',
  '?environmentIdEncrypted=ZjBLmReDGm&type=custom&specificId=nKGvlKDazb',
  '?environmentIdEncrypted=ZjBLmReDGm'
 ];
 const out=[];
 for(const t of tries){
  try{const r=await fetch(base+t,{headers:{'x-requested-with':'XMLHttpRequest'}});const x=await r.text();out.push(r.status+'|'+t+'|'+x.slice(0,400))}catch(e){out.push('ERR|'+t+'|'+e.message)}
 }
 return out.join('\\n###\\n')})()`;
console.log('GETS='+await ev(js));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
