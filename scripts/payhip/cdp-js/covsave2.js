const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/product/edit/uT2rY'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={},chooser=null;
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened')chooser=d.params;if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const raw=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails.text)+'/'+(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||'').slice(0,80);return r&&r.result?r.result.value:undefined};
 for(let i=0;i<12;i++){await sleep(4000);const s=await raw('document.readyState');console.log('RS'+i+'='+s);if(s==='complete')break;}
 await sleep(3000);
 console.log('T='+await raw('document.title'));
 console.log('NFORM='+await raw("document.querySelectorAll('form').length"));
 console.log('FA='+await raw("[].map.call(document.querySelectorAll('form'),function(f){return f.action}).join(' , ')"));
 console.log('SHIMN='+await raw("document.querySelectorAll('.moxie-shim').length"));
 ws.close();process.exit(0)})();
