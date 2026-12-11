const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(18000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(2500);
 await ev("(function(){var s=document.querySelectorAll('.section.js-section')[1];(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(6000);
 await ev("document.querySelector('.js-url-picker-clear-button').click()");await sleep(3500);
 await ev("(function(){var p=[...document.querySelectorAll('.js-url-picker-popover')].filter(function(x){return x.getBoundingClientRect().width>50})[0];var c=[...p.querySelectorAll('*')].filter(function(e){return e.children.length===0&&/^Products$/.test((e.innerText||'').trim())});c[0].click();return 1})()");
 await sleep(4500);
 console.log('DUMP='+await ev("(function(){var p=[...document.querySelectorAll('.js-url-picker-popover')].filter(function(x){return x.getBoundingClientRect().width>50})[0];if(!p)return 'none';var g=[...p.querySelectorAll('*')].filter(function(e){return /GaN/.test(e.textContent||'')});return g.slice(0,4).map(function(e){var r=e.getBoundingClientRect();return e.tagName+'.'+String(e.className).slice(0,22)+'/kids'+e.children.length+'@'+Math.round(r.left)+','+Math.round(r.top)+' W'+Math.round(r.width)}).join(' ~ ')})()"));
 console.log('PICK='+await ev("(function(){var p=[...document.querySelectorAll('.js-url-picker-popover')].filter(function(x){return x.getBoundingClientRect().width>50})[0];if(!p)return 'none';var g=[...p.querySelectorAll('*')].filter(function(e){return /GaN/.test(e.textContent||'')});if(!g.length)return 'NO';var t=g[g.length-1];var r=t.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),tag:t.tagName,cls:String(t.className).slice(0,30)})})()"));
 const pk=JSON.parse(await ev("(function(){var p=[...document.querySelectorAll('.js-url-picker-popover')].filter(function(x){return x.getBoundingClientRect().width>50})[0];var g=[...p.querySelectorAll('*')].filter(function(e){return /GaN/.test(e.textContent||'')});if(!g.length)return 'null';var t=g[g.length-1];var r=t.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()")||'null');
 if(pk){
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:pk.x,y:pk.y});
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:pk.x,y:pk.y,button:'left',clickCount:1});
  await sleep(80);
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:pk.x,y:pk.y,button:'left',clickCount:1});
 }
 await sleep(4500);
 const ut=await ev("(function(){var t=document.querySelector('.js-url-picker-input-text');return t?(t.innerText||t.value||'').trim().slice(0,80):'NO'})()");
 console.log('URLTXT='+ut);
 if(/USB-C/.test(ut||'')){
  console.log('APPLY='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'clicked'})()"));
  await sleep(5000);
  console.log('SAVE='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
  await sleep(11000);
  console.log('PUB='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
  await sleep(12000);
  console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,70):'none'})()"));
 } else { console.log('SKIP=notsaved') }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
