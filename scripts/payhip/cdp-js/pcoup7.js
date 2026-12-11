const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/marketing?tab=coupon-section'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};const dlg=[];
w.onmessage=e=>{const d=JSON.parse(e.data);
 if(d.method==='Page.javascriptDialogOpening'){dlg.push(d.params.message);w.send(JSON.stringify({id:++i+9000,method:'Page.handleJavaScriptDialog',params:{accept:true}}))}
 if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await sd('Page.enable',{});
await s(10000);
for(const code of ['EARLY40','EARLY25']){
 const r1=await ev("(function(){var r=[...document.querySelectorAll('.js-coupon-row')].find(function(x){return x.getAttribute('data-coupon-code')==='"+code+"'});if(!r)return 'NO';r.querySelector('.delete-coupon-btn').click();return 'clicked'})()");
 await s(4500);
 console.log('C|'+code+'|'+r1+'|DLG|'+(dlg.join(',')||'none')+'|LEFT|'+String(await ev("(function(){return [...document.querySelectorAll('.js-coupon-row')].map(function(x){return x.getAttribute('data-coupon-code')}).join(',')})()")));
}
console.log('BODY='+String(await ev("document.body.innerText.replace(/\\s+/g,' ').slice(0,300)")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
