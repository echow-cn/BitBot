const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore/collection/a'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(7000);
for(let k=0;k<4;k++){await ev('window.scrollBy(0,600)');await s(1200)}
const q1='(function(){var as=[].slice.call(document.querySelectorAll(String.fromCharCode(97)));var ls=as.filter(function(a){var h=a.getAttribute(String.fromCharCode(104,114,101,102))||String();return h.indexOf(String.fromCharCode(47,98,47))===0});var m={};ls.forEach(function(a){var h=a.getAttribute(String.fromCharCode(104,114,101,102));if(!m[h])m[h]=(a.innerText||String()).replace(/\\s+/g,String.fromCharCode(32)).trim().slice(0,50)});return ls.length+String.fromCharCode(124)+Object.keys(m).map(function(k){return k+String.fromCharCode(58,58)+m[k]}).join(String.fromCharCode(126,126)).slice(0,800)})()';
console.log('PL='+String(await ev(q1)));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
