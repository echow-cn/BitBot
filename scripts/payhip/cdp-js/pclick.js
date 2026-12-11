const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
const clk=async(x,y)=>{await sd('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await s(120);await sd('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await s(70);await sd('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await s(900)};
for(let k=0;k<24;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
await s(4000);
const bpos=await ev("(function(){var b=document.querySelector('.js-select-page-button');if(!b)return 'NO';b.scrollIntoView();var r=b.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()");
console.log('BPOS='+bpos);
if(bpos!=='NO'){const o=JSON.parse(bpos);await clk(o.x,o.y)}
await s(1500);
const lpos=await ev("(function(){var li=[...document.querySelectorAll('li.js-row')].find(x=>(x.innerText||'').trim()==='Privacy Policy');if(!li)return 'NOLI';var r=li.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),w:Math.round(r.width),h:Math.round(r.height)})})()");
console.log('LPOS='+lpos);
if(lpos.indexOf('{')===0){const o=JSON.parse(lpos);await clk(o.x,o.y)}
await s(14000);
console.log('PAGE='+String(await ev("(document.querySelector('.select-page-button')||{}).innerText")));
console.log('SECS='+String(await ev("document.querySelectorAll('.section.js-section').length")));
console.log('EMPTY='+String(await ev("(document.body.innerText||'').indexOf('Empty Page')>=0?'y':'n'")));
console.log('TXT='+String(await ev("document.body.innerText.replace(/\\s+/g,' ').slice(0,400)")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
