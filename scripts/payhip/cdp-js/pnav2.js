const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/dashboard'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(9000);
for(const t of ['Marketing','Account']){
 const r=await ev("(function(){var e=[...document.querySelectorAll('a,button,li,div')].find(function(x){return (x.innerText||'').trim()==='"+t+"'&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()");
 await s(7000);
 console.log('N|'+t+'|'+r+'|'+String(await ev("location.href")));
 console.log('L|'+String(await ev("(function(){var s=[];[...document.querySelectorAll('a[href]')].forEach(function(a){var h=a.getAttribute('href');if(/coupon|webhook|integrat|discount|tax|setting/i.test(h))s.push(h+' :: '+(a.innerText||'').trim().slice(0,18))});return s.join(' || ').slice(0,700)})()")));
 console.log('B|'+String(await ev("document.body.innerText.replace(/\\s+/g,' ').slice(0,260)")));
 await sd('Page.navigate',{url:'https://payhip.com/dashboard'});await s(7000);
}
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
