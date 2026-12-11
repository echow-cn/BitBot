const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
const T=[['What exactly do I get after payment?','A retail-boxed 65W GaN charger with an EU plug, a 1 m USB-C cable and a quick-start guide. Orders placed before 14:00 CET leave our EU warehouse the same business day, tracking sent by email.'],
['Will it work with my devices?','Yes, as long as the device charges over USB-C Power Delivery. It powers laptops up to 65W, tablets, phones and handheld consoles, and drops to a safe wattage automatically for smaller devices.'],
['Which plug and voltage does it use?','EU Type-C/F plug with 100-240V input, so it works across most of Europe and with a travel adapter elsewhere. Output is USB-C PD 3.0, up to 65W.'],
['How fast is shipping?','We hold stock and ship ourselves. Most EU addresses receive the parcel in 2-5 business days, and you get a tracking number as soon as it leaves the warehouse.'],
['Is there a warranty and return policy?','24 months warranty on manufacturing faults, plus 30 days to return an unused item in its original packaging for a refund.'],
['What if it is not what I expected?','Email us and we will sort it out. Within 30 days you can return it for a refund, and within the 24-month warranty period we replace faulty units.']];
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(22000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(3500);
 console.log('IFR='+await ev("(function(){var f=[...document.querySelectorAll('iframe')].find(function(x){return /WeeStore/.test(x.src||'')});if(!f)return 'NO';try{var d=f.contentDocument;return d?(d.querySelectorAll('.js-accordion-item-click-target').length+' items'):'nodoc'}catch(e){return 'ERR:'+e.message.slice(0,40)}})()"));
 for(let i=0;i<6;i++){
  const c=await ev("(function(){var f=[...document.querySelectorAll('iframe')].find(function(x){return /WeeStore/.test(x.src||'')});if(!f)return 'NOIFR';var d=f.contentDocument;var b=d.querySelectorAll('.js-accordion-item-click-target')["+i+"];if(!b)return 'NOBTN';b.click();return 'clicked'})()");
  await sleep(3500);
  const res=await ev("(function(){var q="+JSON.stringify(T[i][0])+",a="+JSON.stringify(T[i][1])+";var i=[...document.querySelectorAll('input[type=text]')].find(function(x){return /\\?$/.test(x.value||'')&&x.getBoundingClientRect().width>80});var e=[...document.querySelectorAll('[contenteditable]')].filter(function(x){return x.getBoundingClientRect().width>80})[0];if(!i||!e)return 'MISS';var before=i.value;i.focus();i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));i.blur();e.focus();e.innerHTML='<p>'+a+'</p>';e.dispatchEvent(new InputEvent('input',{bubbles:true}));e.blur();return 'was['+before.slice(0,22)+'] '+(i.value===q?'Qok':'Qbad')+'/'+((e.innerText||'').indexOf(a.slice(0,20))>=0?'Aok':'Abad')})()");
  console.log('K'+i+'='+c+' '+res);
 }
 console.log('AP='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
 await sleep(7000);
 console.log('S='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(15000);
 console.log('P='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(14000);
 console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,40):'none'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();
