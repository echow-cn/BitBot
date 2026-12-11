const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/marketing?tab=coupon-section'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(9000);
for(const code of ['EARLY40','EARLY25']){
 console.log('CLK|'+code+'|'+String(await ev("(function(){var jq=window.jQuery;var b=jq('.js-coupon-row[data-coupon-code="+code+"] .delete-coupon-btn');if(!b.length)return 'NOB';b.trigger('click');return 'ok'})()")));
 await s(2200);
 console.log('CONF|'+String(await ev("(function(){var e=document.querySelector('.sweet-alert');if(!e)return 'NONE';var b=e.querySelector('button.confirm');if(!b)return 'NOBTN';b.click();return 'ok'})()")));
 await s(7000);
 console.log('SW2|'+String(await ev("(function(){var e=document.querySelector('.sweet-alert');return e?(e.innerText||'').replace(/\\s+/g,' ').slice(0,80):'none'})()")));
 console.log('LEFT|'+String(await ev("(function(){return [...document.querySelectorAll('.js-coupon-row')].map(function(x){return x.getAttribute('data-coupon-code')}).join(',')})()")));
}
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
