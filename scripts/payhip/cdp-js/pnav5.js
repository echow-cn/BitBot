const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};
w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';return r.result.result.value}catch(e){return 'X'}};
const clk=async(x,y)=>{await sd('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await s(150);await sd('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await s(80);await sd('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await s(1500)};
for(let k=0;k<26;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
await s(4000);
const E1 = `(function(){var as=[].slice.call(document.querySelectorAll('a'));var t=as.filter(function(x){return (x.innerText||'').trim()==='All Packs'});if(!t.length)return 'NO';var a=t[0];var r=a.getBoundingClientRect();var seg=a.closest('.js-section,section');return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),cls:seg?(seg.className||'').toString().slice(0,60):'-',html:seg?seg.outerHTML.slice(0,300):'-'})})()`;
console.log('NAV='+String(await ev(E1)).slice(0,700));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
