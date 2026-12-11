const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};
w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';return r.result.result.value}catch(e){return 'X'}};
for(let k=0;k<26;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
await s(4500);
const ps=String(await ev(`(function(){var all=[].slice.call(document.querySelectorAll('div,li,span,a,button'));var c=all.filter(function(x){var t=(x.innerText||'').trim();var r=x.getBoundingClientRect();return t==='Header'&&r.width>0&&r.width<220&&r.height<60});if(!c.length)return 'NO';var e=c[0];var r=e.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),tag:e.tagName,cls:(e.className||'').toString().slice(0,40)})})()`));
console.log('POS='+ps);
if(ps.indexOf('{')===0){const o=JSON.parse(ps);
 await sd('Input.dispatchMouseEvent',{type:'mouseMoved',x:o.x,y:o.y});await s(300);
 await sd('Input.dispatchMouseEvent',{type:'mousePressed',x:o.x,y:o.y,button:'left',clickCount:1});await s(80);
 await sd('Input.dispatchMouseEvent',{type:'mouseReleased',x:o.x,y:o.y,button:'left',clickCount:1});await s(3500);
 console.log('PANEL='+String(await ev(`(function(){var ps=[].slice.call(document.querySelectorAll('div,aside')).filter(function(x){var r=x.getBoundingClientRect();return r.width>200&&r.width<600&&r.height>150&&r.left<600});if(!ps.length)return 'NONE';ps.sort(function(a,b){return b.getBoundingClientRect().width*b.getBoundingClientRect().height-a.getBoundingClientRect().width*a.getBoundingClientRect().height});return (ps[0].innerText||'').replace(/\\s+/g,' ').slice(0,500)})()`)).slice(0,600));
 console.log('BODY2='+String(await ev("(document.body.innerText||'').replace(/\\\\s+/g,' ').slice(0,600)")).slice(0,620));
}
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
