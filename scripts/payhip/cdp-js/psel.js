const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';return r.result.result.value}catch(e){return 'X'}};
for(let k=0;k<24;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
await s(3000);
await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(x=>/Continue editing/i.test(x.innerText));if(b)b.click()}return 1})()");
await s(4000);
console.log('OPEN='+await ev("(function(){var b=document.querySelector('.select-page-button');if(!b)return 'NO';b.click();return 'ok'})()"));
await s(3000);
console.log('MODAL='+await ev("(function(){var ms=[...document.querySelectorAll('.modal,.dropdown-menu')].filter(x=>x.getBoundingClientRect().width>150);return ms.map(m=>(m.innerText||'').replace(/\\s+/g,' ').slice(0,240)).join(' ~~ ')})()"));
const pick=await ev("(function(){var b=[...document.querySelectorAll('a,li,button,span,div')].find(x=>(x.innerText||'').trim()==='Privacy Policy'&&x.getBoundingClientRect().width>0);if(!b)return 'NO';b.click();return 'ok'})()");
console.log('PICK='+pick);
await s(14000);
console.log('PAGE='+await ev("(document.querySelector('.select-page-button')||{}).innerText"));
console.log('SECS='+await ev("document.querySelectorAll('.section.js-section').length"));
console.log('QL='+await ev("document.querySelectorAll('.ql-editor').length"));
console.log('SECTXT='+await ev("[...document.querySelectorAll('.section.js-section')].map((x,n)=>n+':'+(x.innerText||'').replace(/\\s+/g,' ').slice(0,120)).join(' || ')"));
console.log('PUBSTATE='+await ev("(function(){var t=document.body.innerText;return [t.indexOf('Unpublished')>=0?'UNPUB':'',t.match(/Published[^\\n]{0,20}/)?'PUBTXT':'',(document.querySelector('.js-publish-button')||{}).innerText||''].join('/')})()"));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
