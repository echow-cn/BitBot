const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(6000);
for(let k=0;k<6;k++){await ev("window.scrollBy(0,700)");await s(1500)}
await ev("window.scrollTo(0,0)");await s(2000);
console.log('IMG='+String(await ev("(function(){return [...document.querySelectorAll('img')].map(function(x){var r=x.getBoundingClientRect();return (x.currentSrc||x.src||'EMPTY').slice(-28)+'|ds:'+(x.getAttribute('data-src')||'-').slice(-18)+'|nat:'+x.naturalWidth+'|'+Math.round(r.width)+'x'+Math.round(r.height)+'|alt:'+(x.alt||'').slice(0,18)}).join(' ~~ ')})()")).slice(0,1600));
console.log('GAL='+String(await ev("(function(){var secs=[...document.querySelectorAll('section,div')].filter(function(x){var t=(x.className||'').toString();return /gallery/i.test(t)});return secs.length?secs.map(function(x){return (x.className||'').toString().slice(0,40)+' n='+x.querySelectorAll('img').length}).join(' | '):'NOGALLERY'})()")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
