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
 await s(2000);
 console.log('SW|'+String(await ev("(function(){var e=document.querySelector('.sweet-alert,.swal2-popup');return e?(e.innerText||'').replace(/\\s+/g,' ').slice(0,120):'none'})()")));
 console.log('BTNS|'+String(await ev("(function(){var e=document.querySelector('.sweet-alert,.swal2-popup');if(!e)return 'none';return [...e.querySelectorAll('button')].map(function(x){return (x.className||'')+'::'+(x.innerText||'').trim()}).join(' | ').slice(0,200)})()")));
 const b=await ev("(function(){var e=document.querySelector('.sweet-alert,.swal2-popup');if(!e)return 'NONE';var bs=[...e.querySelectorAll('button')].filter(function(x){return x.getBoundingClientRect().width>0});var t=bs.find(function(x){return /^(yes|delete|ok|confirm)/i.test((x.innerText||'').trim())})||bs[bs.length-1];if(!t)return 'NOBTN';var q=t.getBoundingClientRect();return JSON.stringify({x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2),t:(t.innerText||'').trim()})})()");
 console.log('PICK|'+b);
 if(b.indexOf('{')===0){const o=JSON.parse(b);await sd('Input.dispatchMouseEvent',{type:'mousePressed',x:o.x,y:o.y,button:'left',clickCount:1});await sd('Input.dispatchMouseEvent',{type:'mouseReleased',x:o.x,y:o.y,button:'left',clickCount:1});await s(6000)}
 console.log('LEFT|'+String(await ev("(function(){return [...document.querySelectorAll('.js-coupon-row')].map(function(x){return x.getAttribute('data-coupon-code')}).join(',')})()")));
}
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
