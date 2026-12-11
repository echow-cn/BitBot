const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(100);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(800)};
 for(let i=0;i<12;i++){await sleep(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
 await sleep(3000);
 console.log('DROPTRIG='+await ev("(function(){var b=document.querySelector('.select-page-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(2500);
 console.log('ITEMS='+await ev("(function(){var out=[];document.querySelectorAll('a,li,div,span').forEach(function(e){var t=(e.innerText||'').trim();if(t.length<32){var r=e.getBoundingClientRect();if(r.width>0)out.push(t+'@'+Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)+'['+e.tagName+'.'+String(e.className).slice(0,18)+']')}});return out.slice(0,12).join(' ; ')})()"));
 console.log('VIS='+await ev("(function(){var out=[];document.querySelectorAll('.dropdown-menu,.modal,.select-page-list,ul').forEach(function(m){var r=m.getBoundingClientRect();if(r.width>0&&r.height>0)out.push(m.tagName+'.'+String(m.className).slice(0,26)+'@'+Math.round(r.top)+' w'+Math.round(r.width))});return out.slice(0,8).join(' ; ')})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
