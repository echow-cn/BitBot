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
const ps=String(await ev(`(function(){var f=document.querySelector('iframe');if(!f)return 'NOIF';var d=f.contentDocument;if(!d)return 'NODOC';var as=[].slice.call(d.querySelectorAll('a,span,div')).filter(function(x){return (x.innerText||'').trim()==='All Packs'});if(!as.length){var all=[].slice.call(d.querySelectorAll('a')).map(function(x){return (x.innerText||'').trim().slice(0,20)});return 'NOA:'+all.slice(0,15).join(',')}var a=as[0];var r=a.getBoundingClientRect();var fr=f.getBoundingClientRect();return JSON.stringify({x:Math.round(fr.left+r.left+r.width/2),y:Math.round(fr.top+r.top+r.height/2),tag:a.tagName,cls:(a.className||'').toString().slice(0,50)})})()`));
console.log('POS='+ps);
if(ps.indexOf('{')===0){const o=JSON.parse(ps);
 await sd('Input.dispatchMouseEvent',{type:'mouseMoved',x:o.x,y:o.y});await s(1200);
 console.log('HOVER='+String(await ev(`(function(){var bs=[].slice.call(document.querySelectorAll('button,a,div')).filter(function(x){var r=x.getBoundingClientRect();return r.width>0&&r.height>0&&r.top<200});var t=bs.map(function(x){return ((x.innerText||'').trim().slice(0,25))}).filter(function(t){return t});return [].slice.call(new Set(t)).slice(0,25).join(' | ').slice(0,300)})()`)).slice(0,400));
 await sd('Input.dispatchMouseEvent',{type:'mousePressed',x:o.x,y:o.y,button:'left',clickCount:1});
 await sd('Input.dispatchMouseEvent',{type:'mouseReleased',x:o.x,y:o.y,button:'left',clickCount:1});
 await s(2500);
 console.log('AFTER='+String(await ev(`(function(){var bs=[].slice.call(document.querySelectorAll('button,a,div')).filter(function(x){var r=x.getBoundingClientRect();return r.width>0&&r.height>0&&r.top<200});var t=bs.map(function(x){return ((x.innerText||'').trim().slice(0,25))}).filter(function(t){return t});return [].slice.call(new Set(t)).slice(0,25).join(' | ').slice(0,300)})()`)).slice(0,400));
 console.log('PANELTXT='+String(await ev("(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,400)")).slice(0,420));
}
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
