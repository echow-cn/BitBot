const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('UP '+await ev(`(()=>{const i=document.querySelector('.url-picker-input');if(!i)return 'NO';const c=i.closest('.url-picker, [class*=url-picker]');return JSON.stringify({ro:i.readOnly,ng:i.getAttribute('ng-model')||(window.angular&&angular.element(i).attr('ng-model'))||'',html:(c?c.outerHTML:i.outerHTML).slice(0,900)})})()`));
 ws.close();process.exit(0)})();
