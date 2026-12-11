const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/marketing?tab=coupon-section'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
const clk=async(x,y)=>{await sd('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await s(120);await sd('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await s(70);await sd('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await s(1200)};
await s(10000);
for(const code of ['EARLY40','EARLY25']){
 const r0=await ev("(function(){var r=[...document.querySelectorAll('.js-coupon-row')].find(function(x){return x.getAttribute('data-coupon-code')==='"+code+"'});if(!r)return 'NO';var b=r.querySelector('.delete-coupon-btn');if(!b)return 'NOBTN';b.scrollIntoView({block:'center'});var q=b.getBoundingClientRect();return JSON.stringify({x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2)})})()");
 console.log('DEL|'+code+'|'+r0);
 if(r0.indexOf('{')!==0)continue;
 const o=JSON.parse(r0);await clk(o.x,o.y);await s(1800);
 console.log('MODAL|'+String(await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>100});return m.length?(m[0].innerText||'').replace(/\\s+/g,' ').slice(0,140):'none'})()")));
 const c=await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>100})[0];if(!m)return 'NOM';var b=[...m.querySelectorAll('a,button')].filter(function(x){return x.getBoundingClientRect().width>0});var t=b.find(function(x){return /delete|yes|confirm|remove|ok/i.test((x.innerText||'').trim())})||b[b.length-1];if(!t)return 'NOB';var q=t.getBoundingClientRect();return JSON.stringify({x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2),t:(t.innerText||'').trim().slice(0,20)})})()");
 console.log('CONF|'+c);
 if(c.indexOf('{')===0){const q=JSON.parse(c);await clk(q.x,q.y);await s(5000)}
 console.log('LEFT|'+String(await ev("(function(){return [...document.querySelectorAll('.js-coupon-row')].map(function(x){return x.getAttribute('data-coupon-code')}).join(',')})()")));
}
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
