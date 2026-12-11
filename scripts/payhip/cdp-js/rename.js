const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/settings/profile'),{method:'PUT'})).json();
 await sleep(14000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX'}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(100);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(350)};
 const selAll=async()=>{await send('Input.dispatchKeyEvent',{type:'rawKeyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});await sleep(200)};
 const typeChars=async(t)=>{for(const ch of t){await send('Input.dispatchKeyEvent',{type:'rawKeyDown',text:ch,unmodifiedText:ch,key:ch});await send('Input.dispatchKeyEvent',{type:'char',text:ch,unmodifiedText:ch,key:ch});await send('Input.dispatchKeyEvent',{type:'keyUp',text:ch,unmodifiedText:ch,key:ch});}await sleep(500)};
 console.log('BEFORE='+await ev("(function(){var i=document.querySelector('input[name=name]');return i?i.value:'NO'})()"));
 const r=JSON.parse(await ev("(function(){var i=document.querySelector('input[name=name]');if(!i)return 'null';var b=i.getBoundingClientRect();return JSON.stringify({x:Math.round(b.left+b.width/2),y:Math.round(b.top+b.height/2)})})()")||'null');
 if(r){await clickAt(r.x,r.y);await sleep(400);await selAll();await typeChars('Wee Store');
  console.log('AFTER='+await ev("document.querySelector('input[name=name]').value"));
  console.log('SAVE='+await ev("(function(){var b=[...document.querySelectorAll('input[type=submit],button')].find(function(x){return /Save settings|Save/i.test(x.value||x.innerText||'')});if(!b)return 'NO';b.click();return 'ok'})()"));
  await sleep(9000);
  console.log('RESULT='+await ev("(function(){var i=document.querySelector('input[name=name]');var m=[...document.querySelectorAll('.alert,.flash,[class*=notice]')].map(function(x){return (x.innerText||'').replace(/\\s+/g,' ').slice(0,50)}).join(' | ');return 'val='+(i?i.value:'NO')+' | msg='+(m||'none')})()"));
 }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
