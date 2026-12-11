const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(8000);
for(let k=0;k<5;k++){await ev("window.scrollBy(0,600)");await s(1200)}
console.log('G='+String(await ev("(function(){var g=document.querySelector('.js-gallery-wrapper');if(!g)return 'NO';return [...g.querySelectorAll('.js-gallery-item-wrapper')].map(function(it){var im=it.querySelector('img');var a=it.querySelector('a');return (im?im.src.split('amazonaws.com/')[1]:'-')+' | href='+(a?a.getAttribute('href'):'-')+' | txt='+(it.innerText||'').replace(/\\s+/g,' ').slice(0,40)}).join(' ##### ')})()")).slice(0,900));
console.log('SEC='+String(await ev("(function(){var g=document.querySelector('.js-gallery-wrapper');if(!g)return 'NO';var s=g.closest('section,.section,.js-section');return s?s.className.toString().slice(0,60)+' | '+ (s.innerText||'').replace(/\\s+/g,' ').slice(0,120):'NOSEC'})()")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
