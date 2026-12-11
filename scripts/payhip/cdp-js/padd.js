const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
const clk=async(x,y)=>{await sd('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await s(120);await sd('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await s(70);await sd('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await s(1000)};
const clickEl=async(sel,txt)=>{const p0=await ev("(function(){var es=[...document.querySelectorAll('"+sel+"')].filter(x=>!"+JSON.stringify(txt)+"||(x.innerText||'').trim()==="+JSON.stringify(txt)+");var e=es.find(x=>x.getBoundingClientRect().width>0)||es[0];if(!e)return 'NO';e.scrollIntoView({block:'center'});var r=e.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()");if(p0.indexOf('{')===0){const o=JSON.parse(p0);await clk(o.x,o.y);return 'ok'}return p0};
for(let k=0;k<24;k++){await s(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
await s(4000);
await clickEl('.js-select-page-button','');
await s(1500);
await clickEl('li.js-row','Privacy Policy');
await s(14000);
console.log('PAGE='+String(await ev("(document.querySelector('.select-page-button')||{}).innerText")));
console.log('ADD='+await clickEl('a,button,div,span','Add section'));
await s(7000);
console.log('IFR='+String(await ev("[...document.querySelectorAll('iframe')].map(f=>f.src).join(' | ')")));
const F="[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)})";
let fam='0';for(let k=0;k<12;k++){fam=await ev("(function(){var f="+F+";if(!f)return 'NOF';try{return String(f.contentDocument.querySelectorAll('.js-content-section-family-link').length)}catch(e){return 'X'}})()");if(fam!=='0'&&fam!=='NOF'&&fam!=='X')break;await s(2500)}
console.log('FAM='+fam);
console.log('FAMTXT='+String(await ev("(function(){var f="+F+";if(!f)return 'NOF';try{return [...f.contentDocument.querySelectorAll('.js-content-section-family-link')].map(x=>(x.innerText||'').trim()).join(' | ')}catch(e){return 'X'}})()")).slice(0,600));
console.log('CARDS='+String(await ev("(function(){var f="+F+";if(!f)return 'NOF';try{return [...f.contentDocument.querySelectorAll('[data-section-key]')].map(x=>x.getAttribute('data-section-key')).join(' | ')}catch(e){return 'X'}})()")).slice(0,400));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();
