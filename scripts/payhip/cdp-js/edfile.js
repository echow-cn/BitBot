const {get}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC '+JSON.stringify(r.exceptionDetails).slice(0,300);return r.result&&r.result.value};
 res({ws,send,ev});});}
(async()=>{
 const code=process.argv[2], path=process.argv[3], doSubmit=process.argv[4]==='1';
 const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=l.find(x=>x.type==='page');
 const w=await conn(t.webSocketDebuggerUrl);
 await w.send('Page.navigate',{url:'https://payhip.com/product/edit/'+code});
 await sleep(9000);
 console.log('BEFORE', await w.ev(`(()=>{const r=[...document.querySelectorAll('div,li')].filter(e=>/\\.zip|\\.pdf/i.test(e.innerText||'')&&(e.innerText||'').length<200);return r.length?r[0].innerText.replace(/\\s+/g,' ').slice(0,200):'none'})()`));
 // delete placeholder rows
 console.log('DEL', await w.ev(`(()=>{let n=0;document.querySelectorAll('a,button,span').forEach(a=>{if(/^Delete$/i.test((a.innerText||'').trim())&&a.offsetParent!==null){const row=a.closest('div,li');if(row&&/zip|pdf|file/i.test(row.innerText||'')){a.click();n++}}});return n})()`));
 await sleep(1500);
 console.log('CONFIRM', await w.ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>e.offsetParent!==null&&/^(yes|ok|delete|confirm|remove)$/i.test((e.innerText||'').trim()));if(b.length){b[b.length-1].click();return 'clicked '+b[b.length-1].innerText}return 'none'})()`));
 await sleep(3500);
 // set file
 await w.send('DOM.enable');
 const doc=await w.send('DOM.getDocument',{depth:-1});
 const q=await w.send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'input[type=file]'});
 console.log('NODE', q&&q.nodeId);
 await w.send('DOM.setFileInputFiles',{files:[path],nodeId:q.nodeId});
 await sleep(12000);
 console.log('AFTER', await w.ev(`(()=>{const r=[...document.querySelectorAll('div,li')].filter(e=>/\\.zip|\\.pdf/i.test(e.innerText||'')&&(e.innerText||'').length<200);return JSON.stringify({rows:r.slice(0,3).map(e=>e.innerText.replace(/\\s+/g,' ').slice(0,160)),busy:/uploading/i.test(document.body.innerText)})})()`));
 if(doSubmit){
   console.log('SUBMIT', await w.ev(`(()=>{const s=document.querySelector('input[type=submit][name=edit]');if(!s)return 'nosubmit';s.click();return 'clicked'})()`));
   await sleep(9000);
   console.log('URL2', await w.ev('location.href'));
   console.log('MSG', await w.ev(`(document.body.innerText.match(/saved|updated|error|invalid/i)||['-'])[0]`));
 }
 w.ws.close();})();
