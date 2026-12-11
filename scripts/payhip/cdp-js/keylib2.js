const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
module.exports=async function run(IDX,VALS){
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(70);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(300)};
 const selAll=async()=>{await send('Input.dispatchKeyEvent',{type:'rawKeyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});await sleep(200)};
 const typeChars=async(text)=>{for(const ch of text){await send('Input.dispatchKeyEvent',{type:'rawKeyDown',text:ch,unmodifiedText:ch,key:ch});await send('Input.dispatchKeyEvent',{type:'char',text:ch,unmodifiedText:ch,key:ch});await send('Input.dispatchKeyEvent',{type:'keyUp',text:ch,unmodifiedText:ch,key:ch});}await sleep(600)};
 const rectN=async(n)=>JSON.parse(await ev(`(function(){var a=[...document.querySelectorAll('input[type=text]')].filter(function(i){return i.getBoundingClientRect().width>100});var i=a[${n}];if(!i)return 'null';var r=i.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()`));
 const panel=async()=>await ev("[].map.call(document.querySelectorAll('input[type=text]'),function(i){var r=i.getBoundingClientRect();if(r.width<100)return null;return String(i.value).replace(/\\s+/g,' ').slice(0,40)}).filter(function(v){return v!==null}).join(' ~ ')");
 const ifh1=async()=>await ev("(function(){try{var d=document.querySelector('iframe').contentDocument;var h=d.querySelector('h1');return (h?h.innerText:'NOH1').replace(/\\s+/g,' ').slice(0,60)}catch(e){return 'X'}})()");
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 console.log('READY='+cnt);
 if(cnt<4){await fetch(BASE+'/json/close/'+nt.id);return}
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(4000);
 console.log('CLK='+await ev(`(function(){var s=document.querySelectorAll('.section.js-section')[${IDX}];if(!s)return 'NOSEC';s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 'ok'})()`));
 await sleep(11000);
 console.log('P0='+await panel()+' | IFH1='+await ifh1());
 console.log('IFCTA0::'+await ev("(function(){try{var d=document.querySelector('iframe').contentDocument;var a=[].find.call(d.querySelectorAll('a'),function(x){return /free pack|Get the/i.test(x.innerText||'')});return a?a.getAttribute('href'):'NOA'}catch(e){return 'X'}})()"));
 for(const v of VALS){
  const o=await rectN(v.idx);
  if(!o){console.log('N'+v.idx+'=NORECT');continue}
  await clickAt(o.x,o.y);await sleep(400);await selAll();
  await typeChars(v.text);
  await ev("(function(){document.activeElement&&document.activeElement.blur();return 1})()");await sleep(1200);
  console.log('T'+v.idx+'='+String(await ev("String([...document.querySelectorAll('input[type=text]')].filter(function(i){return i.getBoundingClientRect().width>100})["+v.idx+"].value)")).slice(0,45));
 }
 console.log('P1='+await panel()+' | IFCTA1::'+await ev("(function(){try{var d=document.querySelector('iframe').contentDocument;var a=[].find.call(d.querySelectorAll('a'),function(x){return /free pack|Get the/i.test(x.innerText||'')});return a?a.getAttribute('href'):'NOA'}catch(e){return 'X'}})()"));
 console.log('AP='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
 await sleep(12000);
 console.log('SAVE='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(14000);
 console.log('PUB='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(15000);
 console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,40):'none'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();
}
