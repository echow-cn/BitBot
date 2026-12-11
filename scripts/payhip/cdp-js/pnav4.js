const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';return r.result.result.value}catch(e){return 'X'}};
const mv=async(x,y)=>{await sd('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await s(200)};
const clk=async(x,y)=>{await mv(x,y);await sd('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await s(80);await sd('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await s(1200)};
for(let k=0;k<26;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
await s(4000);
console.log('NAV='+String(await ev("(function(){var a=[...document.querySelectorAll('a,span,div')].find(function(x){var t=(x.innerText||'').trim();return t==='All Packs'});if(!a)return 'NO';var seg=a.closest('.section,.js-section,section');return JSON.stringify({x:Math.round(a.getBoundingClientRect().left+a.getBoundingClientRect().width/2),y:Math.round(a.getBoundingClientRect().top+a.getBoundingClientRect().height/2),segcls:seg?(seg.className||'').toString().slice(0,80):'-',html:seg?seg.outerHTML.slice(0,400):'-'})})()").slice(0,700));
const pos=await ev("(function(){var a=[...document.querySelectorAll('a')].find(function(x){return (x.innerText||'').trim()==='All Packs'});if(!a)return 'NO';var r=a.getBoundingClientRect();return Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)})()");
console.log('POS='+pos);
if(pos!=='NO'){const xy=pos.split(',').map(Number);await clk(xy[0],xy[1]);await s(2500);
 console.log('PANEL='+String(await ev("(function(){var ps=[...document.querySelectorAll('div,aside')].filter(function(x){var r=x.getBoundingClientRect();return r.width>150&&r.width<520&&r.height>200&&/link|page|nav|menu/i.test(x.innerText||'')});if(!ps.length)return 'NONE';return (ps[ps.length-1].innerText||'').replace(/\\s+/g,' ').slice(0,400)})()")));
}
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
