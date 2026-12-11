const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/product/edit/uT2rY'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 console.log('SCAN='+await ev("[].map.call(document.querySelectorAll('button,input[type=submit],a'),function(b){var t=(b.value||b.innerText||'').replace(/\\s+/g,' ').trim();if(!/save/i.test(t))return null;var r=b.getBoundingClientRect();return t+'#'+(b.className||'').slice(0,25)+'@'+Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'x'+Math.round(r.height)+' v'+(b.offsetParent!==null)}).filter(function(x){return x}).join(' ~ ')"));
 console.log('META='+await ev("(function(){var m=document.querySelector('meta[property=\"cover-image-upload-data\"]');return m?m.content.slice(0,120):'NO'})()"));
 console.log('HIDDENSAVE='+await ev("(function(){var f=document.querySelector('form');var b=f.querySelector('input[type=submit]');if(!b)return 'NO';var cs=getComputedStyle(b);return 'disp='+cs.display+' vis='+cs.visibility+' pos='+cs.position+' h='+b.offsetHeight})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
