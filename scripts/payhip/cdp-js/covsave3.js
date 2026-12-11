const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 const t=list.find(z=>z.type==='page'&&/product\/edit\/uT2rY/.test(z.url));
 console.log('TARGET '+(t?t.id:'none'));
 if(!t){process.exit(0)}
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={},chooser=null;
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened')chooser=d.params;if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const raw=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC:'+(r.exceptionDetails.text||'').slice(0,60);return r&&r.result?r.result.value:undefined};
 console.log('RS='+await raw('document.readyState')+' T='+await raw('document.title'));
 console.log('NFORM='+await raw("document.querySelectorAll('form').length")+' SHIM='+await raw("document.querySelectorAll('.moxie-shim').length"));
 console.log('PREV='+await raw("[].map.call(document.querySelectorAll('.js-preview-image img'),function(x){return x.src.slice(-20)}).join(',')"));
 console.log('BTN='+await raw("[].map.call(document.querySelectorAll('form input[type=submit],form button[type=submit]'),function(b){return (b.value||b.innerText||'').trim()+'/'+b.type+'/v'+(b.offsetParent!==null)}).join(' , ')"));
 ws.close();process.exit(0)})();
