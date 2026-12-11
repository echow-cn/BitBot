const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,200);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
console.log('CLK='+String(await ev("(function(){var b=[].slice.call(document.querySelectorAll('button')).filter(function(x){return /Edit Navigation Links/.test(x.innerText||'')});if(!b.length)return 'NOBTN';b[0].click();return 'OK'})()")));
await s(3000);
console.log('MODAL='+String(await ev("(function(){var ms=[].slice.call(document.querySelectorAll('.modal,.js-modal,[class*=modal]')).filter(function(e){var r=e.getBoundingClientRect();return r.width>200&&r.height>100&&(e.innerText||'').length>0});if(!ms.length)return 'NOMODAL';var m=ms[0];return m.className+' || '+m.innerText.replace(/\\s+/g,' ').slice(0,700)})()")));
console.log('FORM='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('input,select,button')).forEach(function(e){var r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return;var t=e.tagName==='INPUT'||e.tagName==='SELECT'?('#'+(e.type||'')+' name='+(e.name||'')+' val='+(e.value||'')):'<'+((e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,24))+'>';o.push(t)});return o.slice(-45).join(' ; ').slice(0,1300)})()")));
await w.close();process.exit(0)})();
