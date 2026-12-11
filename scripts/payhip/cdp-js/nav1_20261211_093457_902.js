const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,150);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
await s(12000);
console.log('POP='+String(await ev("(function(){var b=[].slice.call(document.querySelectorAll('button,a,div')).filter(function(x){return /^Start Editing All$|^Continue editing$/.test((x.innerText||'').trim())});return b.map(function(x){return x.tagName+'.'+x.className+'@'+(x.innerText||'').trim()}).join(' ; ').slice(0,300)})()")));
// click Start Editing All if present
const clicked=await ev("(function(){var b=[].slice.call(document.querySelectorAll('button,a')).filter(function(x){return /^Start Editing All$/.test((x.innerText||'').trim())});if(b.length){b[0].click();return 'CLICKED'}return 'NOPOP'})()");
console.log('CLK='+clicked);
await s(4000);
console.log('HEAD='+String(await ev("(function(){var h=document.querySelectorAll('header');var o=[];for(var i=0;i<h.length;i++){o.push(i+':'+(h[i].className||'')+':'+(h[i].innerText||'').replace(/\\s+/g,' ').slice(0,120))}return o.join(' || ').slice(0,500)})()")));
console.log('SEC='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('[class*=section],[data-section],section')).slice(0,25).forEach(function(e){o.push(e.tagName+'.'+(e.className||'').slice(0,40)+':'+(e.innerText||'').replace(/\\s+/g,' ').slice(0,40))});return o.join(' ; ').slice(0,1200)})()")));
console.log('TABID='+nt.id);
await w.close();process.exit(0)})();
