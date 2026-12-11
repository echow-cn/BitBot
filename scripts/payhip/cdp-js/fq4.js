const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 console.log('QS='+await ev("(function(){var t=document.body.innerText;var i=t.indexOf('Everything buyers ask');var s=t.slice(i);var m=s.match(/What exactly do I get after payment\\?[\\s\\S]{0,180}/);return m?m[0].replace(/[\\r\\n\\t]+/g,' | ').slice(0,200):'NOMATCH'})()"));
 console.log('ALLQ='+await ev("[].map.call(document.querySelectorAll('[class*=accordion] h3,[class*=accordion] h4,[class*=faq] h3,[class*=faq] h4'),function(x){return x.innerText.replace(/\\s+/g,' ').slice(0,44)}).join(' || ')"));
 console.log('BODYALL='+await ev("(function(){var t=document.body.innerText;var i=t.indexOf('Everything buyers ask');return t.slice(i,i+520).replace(/[\\r\\n\\t]+/g,' | ')})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
