const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
for(let k=0;k<24;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
await s(3000);
console.log('BTN='+String(await ev("(function(){var b=document.querySelector('.select-page-button');return b?b.outerHTML.slice(0,400):'NO'})()")));
console.log('CHAIN='+String(await ev("(function(){var els=[...document.querySelectorAll('a,li,button,div,span')].filter(x=>(x.innerText||'').trim()==='Privacy Policy');return els.length? els.map(function(x){var c=[],y=x;for(var i=0;i<5&&y;i++){c.push(y.tagName+'.'+(y.className||'')+(y.getAttribute('href')?'@'+y.getAttribute('href'):''));y=y.parentElement}return c.join(' < ')}).join(' ### '):'NONE'})()")));
console.log('VIS='+String(await ev("(function(){return [...document.querySelectorAll('body>*')].filter(x=>x.getBoundingClientRect().width>0).map(x=>x.tagName+'.'+x.className).slice(0,25).join(' | ')})()")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
