const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/marketing?tab=coupon-section'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(10000);
console.log('EDIT='+String(await ev("(function(){return [...document.querySelectorAll('.js-coupon-row')].map(function(r){var a=r.querySelector('a.btn-default');var d=r.querySelector('.delete-coupon-btn');return r.getAttribute('data-coupon-code')+' | '+(a?a.outerHTML.slice(0,160):'noA')+' | '+(d?d.outerHTML.slice(0,200):'noD')}).join(' ##### ').slice(0,1200)})()")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
