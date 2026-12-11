const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
const mk=async(url)=>{const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();await sleep(13000);const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};return {ev,close:async()=>{await fetch(BASE+'/json/close/'+nt.id);ws.close()}}};
(async()=>{
 let a=await mk('https://payhip.com/product/edit/uT2rY');
 console.log('F0='+await a.ev("(function(){var f=document.querySelectorAll('form')[0];if(!f)return 'NO';return [].map.call(f.querySelectorAll('input,select,textarea'),function(x){return x.name+'/'+x.type}).join(',')})()"));
 console.log('PREVOUT='+await a.ev("(function(){var e=document.querySelector('.js-preview-image');return e?e.outerHTML.replace(/\\s+/g,' ').slice(0,500):'NO'})()"));
 await a.close();
 let b=await mk('https://payhip.com/b/uT2rY');
 console.log('MAIN='+await b.ev("(function(){var p=document.querySelector('picture,source,[style*=background-image]');return p?(p.outerHTML||'').replace(/\\s+/g,' ').slice(0,300):'NO'})()"));
 console.log('SRC='+await b.ev("[].map.call(document.querySelectorAll('source,img'),function(x){return (x.srcset||x.src||'').slice(0,90)}).filter(function(s){return s}).slice(0,6).join(' ~ ')"));
 await b.close();process.exit(0)})();
