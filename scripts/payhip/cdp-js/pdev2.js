const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('about:blank'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await sd('Page.navigate',{url:'https://payhip.com/settings/developer'});await s(9000);
console.log('INP='+String(await ev("(function(){return [...document.querySelectorAll('input,textarea')].map(function(x){return (x.name||x.id||x.className.slice(0,25))+'='+(x.type==='checkbox'?x.checked:String(x.value).slice(0,90))}).join(' | ').slice(0,800)})()")));
await sd('Page.navigate',{url:'https://payhip.com/marketing?tab=coupon-section'});await s(9000);
console.log('COUP='+String(await ev("(function(){return [...document.querySelectorAll('a,button')].filter(function(x){var t=(x.innerText||'').trim();return /^(Edit|×|Delete)$/.test(t)||/edit|delete|remove/i.test(x.className)}).map(function(x){return x.tagName+'|'+(x.innerText||'').trim().slice(0,10)+'|'+(x.getAttribute('href')||'')+'|'+x.outerHTML.slice(0,120)}).join(' ~~ ').slice(0,1200)})()")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
