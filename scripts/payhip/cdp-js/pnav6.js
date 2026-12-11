const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};
w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';return r.result.result.value}catch(e){return 'X'}};
for(let k=0;k<26;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
await s(4000);
console.log('IF='+String(await ev(`(function(){var f=[].slice.call(document.querySelectorAll('iframe'));return f.map(function(x,i){var r=x.getBoundingClientRect();return i+':'+(x.src||'').slice(-60)+':'+Math.round(r.width)+'x'+Math.round(r.height)+'@'+Math.round(r.left)+','+Math.round(r.top)}).join(' | ')})()`)).slice(0,600));
console.log('TOP='+String(await ev(`(function(){var t=document.querySelector('.top-segment,.js-top-segment,header');return t?(t.innerText||'').replace(/\s+/g,' ').slice(0,200)+' || '+t.className:'NOTOP'})()`)).slice(0,300));
console.log('BODY='+String(await ev("(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,300)")).slice(0,320));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
