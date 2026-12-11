const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
const NAME='USB-C 65W GaN Fast Charger — EU Plug';
const DESC='<p><strong>USB-C 65W GaN Fast Charger (EU Plug)</strong></p><p>Compact GaN II design with foldable plug. 65W USB-C Power Delivery 3.0 output, compatible with laptops, tablets and phones. Includes over-current, over-voltage and over-temperature protection.</p><ul><li>Output: 65W max, USB-C PD 3.0 (5V/3A, 9V/3A, 12V/3A, 15V/3A, 20V/3.25A)</li><li>Input: 100-240V AC, 50/60Hz</li><li>Plug: EU (Type C), foldable</li><li>Dimensions: 62 x 52 x 30 mm, 118 g</li><li>Package: charger + user manual</li></ul><p>Ships from EU warehouse within 2 business days. 12-month warranty.</p>';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR:'+(r&&r.exceptionDetails&&r.exceptionDetails.text)};
 await ev(`location.href='https://payhip.com/product/add/physical'`);await sleep(11000);
 const fill=await ev(`(()=>{
  const set=(sel,val)=>{const e=document.querySelector(sel);if(!e)return sel+':NO';e.focus();e.value=val;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return sel+':ok'};
  const r=[];
  r.push(set('input[name=name]',${JSON.stringify(NAME)}));
  r.push(set('input[name=price]','29.00'));
  r.push(set('input[name=sku]','ELEC-GAN65-EU'));
  r.push(set('input[name=weight]','0.30'));
  const ti=document.querySelector('input[name=track_inventory]');
  if(ti&&!ti.checked){ti.click();}
  const inv=document.querySelector('input[name=inventory]');
  if(inv){inv.value='20';inv.dispatchEvent(new Event('input',{bubbles:true}));r.push('inv:ok')}else r.push('inv:NO');
  const d=document.querySelector('input[name=description]')||document.querySelector('textarea[name=description]');
  if(d){d.value=${JSON.stringify(DESC)};d.dispatchEvent(new Event('input',{bubbles:true}));r.push('desc:'+d.value.length)}else r.push('desc:NO');
  const fr=document.querySelector('iframe.tox-edit-area__iframe,#product-description_ifr,iframe[id$=ifr]');
  try{const bd=fr.contentDocument.body;if(bd){bd.innerHTML=${JSON.stringify(DESC)};r.push('ifr:ok')}}catch(e){r.push('ifr:err')}
  const st=[...document.querySelectorAll('input[name=product_status]')].find(x=>x.value==='visible');
  if(st&&!st.checked){st.click();r.push('vis:click')}
  return r.join(' | ')+' || price='+document.querySelector('input[name=price]').value
 })()`);
 console.log('FILL '+fill);
 await sleep(1500);
 console.log('SUBMIT '+await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Add Product$/i.test(x.innerText.trim()));if(!b)return 'NOBTN';b.click();return 'clicked'})()`));
 await sleep(15000);
 console.log('URL '+await ev('location.href'));
 console.log('PAGE '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,700)`));
 ws.close();process.exit(0)})();
