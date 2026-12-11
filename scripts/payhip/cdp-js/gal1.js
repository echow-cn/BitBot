const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
let n=0;for(let k=0;k<20;k++){await s(3000);n=Number(await ev("document.querySelectorAll('img').length"));if(n>3)break}
await s(3000);
console.log('IMGS='+String(await ev("(function(){return [...document.querySelectorAll('img')].map(function(x){var r=x.getBoundingClientRect();return (x.currentSrc||x.src).split('?')[0]+'@'+Math.round(r.width)+'x'+Math.round(r.height)}).join(' ~~ ')})()")).slice(0,1500));
console.log('SECS='+String(await ev("(function(){return [...document.querySelectorAll('section,.section,.js-section')].map(function(x){return x.className.toString().slice(0,40)}).join(' | ')})()")).slice(0,600));
console.log('LINKS='+String(await ev("(function(){return [...document.querySelectorAll('a')].map(function(x){return (x.innerText||'').trim().slice(0,20)+'->'+(x.getAttribute('href')||'').slice(0,40)}).slice(0,40).join(' | ')})()")).slice(0,900));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
