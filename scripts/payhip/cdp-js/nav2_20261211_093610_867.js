const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,200);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
console.log('C='+String(await ev("(function(){var ss=[].slice.call(document.querySelectorAll('.section.js-section'));var t=ss.filter(function(x){return /^Header/.test((x.innerText||'').trim())});if(!t.length)return 'NOHDR';var r=t[0].getBoundingClientRect();t[0].click();return 'CLICKED rect='+Math.round(r.x)+','+Math.round(r.y)+','+Math.round(r.width)+','+Math.round(r.height)})()")));
await s(2500);
console.log('PANELS='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('div,aside')).forEach(function(e){var c=e.className||'';if(typeof c==='string'&&/panel|sidebar|settings|drawer|editor/i.test(c)&&(e.innerText||'').length>0){var r=e.getBoundingClientRect();if(r.width>150&&r.height>200)o.push(e.tagName+'.'+c.slice(0,40)+'#'+(e.id||'')+' w='+Math.round(r.width)+' h='+Math.round(r.height))}});var u=[];o.forEach(function(x){if(u.indexOf(x)<0)u.push(x)});return u.slice(0,10).join(' ; ').slice(0,900)})()")));
console.log('BTNS='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('button,a')).forEach(function(b){var t=(b.innerText||'').replace(/\\s+/g,' ').trim();if(!t||t.length>30)return;var r=b.getBoundingClientRect();if(r.x>document.documentElement.clientWidth*0.55&&r.width>0){o.push(t)}});return Array.from(new Set(o)).slice(0,50).join(' | ').slice(0,700)})()")));
await w.close();process.exit(0)})();
