const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/marketing?tab=coupon-section'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(9000);
console.log('CODE='+String(await ev("(async function(){var u='https://payhip.com/js/marketingnew.js?v=nvzqznd1n';var t=await (await fetch(u)).text();var i=t.indexOf(\".delete-coupon-btn, .delete-socialdiscount-btn\");return i<0?'NF':t.slice(i,i+1100).replace(/\\s+/g,' ')})()")).slice(0,1200));
console.log('JQ='+String(await ev("typeof window.jQuery")));
const r1=await ev("(function(){window.confirm=function(){return true};var jq=window.jQuery;if(!jq)return 'NOJQ';var b=jq('.js-coupon-row[data-coupon-code=EARLY40] .delete-coupon-btn');if(!b.length)return 'NOB';b.trigger('click');return 'triggered'})()");
console.log('T1='+r1);
await s(6000);
console.log('LEFT='+String(await ev("(function(){return [...document.querySelectorAll('.js-coupon-row')].map(function(x){return x.getAttribute('data-coupon-code')}).join(',')})()")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
