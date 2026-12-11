const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:null};
 const click=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(x),y:Math.round(y)});await sleep(200);await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});};
 await ev(`(()=>{const b=[...document.querySelectorAll('*')].find(e=>e.children.length===0&&(e.innerText||'').trim()==='Header');b&&b.click();return 1})()`);
 await sleep(6000);
 const r=JSON.parse(await ev(`(()=>{const e=[...document.querySelectorAll('*')].find(x=>x.children.length===0&&(x.innerText||'').trim()==='Navigation Links'&&x.getBoundingClientRect().left>0);if(!e)return 'null';const b=e.getBoundingClientRect();return JSON.stringify({x:b.left+b.width/2,y:b.top+b.height/2,tag:e.tagName,cls:e.className})`)||'null');
 console.log('POS '+JSON.stringify(r));
 if(r){await click(r.x,r.y);await sleep(3500);
  console.log('TXT2 '+await ev(`document.body.innerText.replace(/\\n+/g,' | ').slice(0,900)`));
  console.log('LINKS '+await ev(`JSON.stringify([...document.querySelectorAll('a,input[type=text],button')].filter(e=>e.offsetParent!==null&&e.getBoundingClientRect().left>250).map(e=>({t:(e.innerText||e.value||'').trim().slice(0,40),y:e.getBoundingClientRect().top|0})))`));
 }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();
