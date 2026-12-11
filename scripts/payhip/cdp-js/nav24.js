const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const cand=list.filter(z=>z.type==='page'&&/builder\/public/.test(z.url));
 for(const t of cand){const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
  await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
  const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
  console.log('TAB '+t.id+' '+await ev(`JSON.stringify({t:document.title.slice(0,10),modal:!!document.querySelector('.js-add-new-navigation-menu-item, form .js-navigation-menu-item-name-input'),items:[...document.querySelectorAll('.navigation-menu-item')].map(e=>JSON.parse(e.getAttribute('data-item-json')).name),btn:[...document.querySelectorAll('button')].filter(b=>/Apply Changes|Save Changes|Publish/i.test(b.innerText)&&b.getBoundingClientRect().width>0).map(b=>b.innerText.trim()+'@'+Math.round(b.getBoundingClientRect().left))})`));
  ws.close();}
 process.exit(0)})();
