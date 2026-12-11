const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/marketing?tab=coupon-section'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(10000);
await ev("(function(){window.__LOG=[];var o=XMLHttpRequest.prototype.open,send=XMLHttpRequest.prototype.send;XMLHttpRequest.prototype.open=function(m,u){this.__u=u;this.__m=m;return o.apply(this,arguments)};XMLHttpRequest.prototype.send=function(b){var t=this;this.addEventListener('loadend',function(){window.__LOG.push(t.__m+' '+t.__u+' -> '+t.status+' :: '+String(t.responseText||'').slice(0,120))});return send.apply(this,arguments)}})()");
const r1=await ev("(function(){var r=[...document.querySelectorAll('.js-coupon-row')].find(function(x){return x.getAttribute('data-coupon-code')==='EARLY40'});if(!r)return 'NO';var b=r.querySelector('.delete-coupon-btn');if(!b)return 'NOBTN';b.click();return 'clicked'})()");
console.log('C1='+r1);
await s(4000);
console.log('M1='+String(await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>100});return m.length?(m[0].innerText||'').replace(/\\s+/g,' ').slice(0,160):'none'})()")));
console.log('LOG1='+String(await ev("(window.__LOG||[]).join(' ~~ ').slice(0,600)")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
