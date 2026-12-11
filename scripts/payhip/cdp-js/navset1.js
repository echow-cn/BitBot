const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 const clk=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(100);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(50);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1})};
 console.log('VIS_INP '+await ev(`JSON.stringify([...document.querySelectorAll('input')].filter(i=>i.getBoundingClientRect().width>50).map(i=>{const b=i.getBoundingClientRect();return [i.className.slice(0,40),i.value,Math.round(b.left+b.width/2),Math.round(b.top+b.height/2)]}))`));
 // click visible url input
 const u=JSON.parse(await ev(`(()=>{const i=[...document.querySelectorAll('.url-picker-input')].find(x=>x.getBoundingClientRect().width>50);if(!i)return 'null';const b=i.getBoundingClientRect();return JSON.stringify({x:Math.round(b.left+b.width/2),y:Math.round(b.top+b.height/2)})})()`)||'null');
 console.log('URLIN '+JSON.stringify(u));
 if(u){await clk(u.x,u.y);await sleep(700);await send('Input.insertText',{text:'collection/all'});await sleep(2500);
  console.log('SUG '+await ev(`JSON.stringify([...document.querySelectorAll('li,div')].filter(d=>{const b=d.getBoundingClientRect();return b.width>150&&b.top>230&&b.top<600&&b.left>450&&d.innerText.trim().length<60&&d.children.length<3&&getComputedStyle(d).display!=='none'}).slice(0,10).map(d=>[d.tagName,d.className.slice(0,30),d.innerText.trim().slice(0,40),Math.round(d.getBoundingClientRect().top)]))`));
 }
 ws.close();process.exit(0)})();
