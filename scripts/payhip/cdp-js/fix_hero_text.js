const {connect,openBuilder,sleep}=require('./lib.js');
async function focusType(p, sel, text){
  const ok=await p.ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});if(!el)return 'no';el.focus();el.select&&el.select();document.execCommand&&document.execCommand('selectAll');return 'focused'})()`);
  if(ok==='no') return 'no';
  await p.send('Input.insertText',{text});
  await sleep(500);
  return p.ev(`document.querySelector(${JSON.stringify(sel)}).value`);
}
(async()=>{
 const p=await connect();await openBuilder(p);
 const list=await p.ev(`JSON.stringify([...document.querySelectorAll('.js-section')].map(e=>(e.innerText||'').replace(/\\s+/g,' ').slice(0,40)))`);
 console.log('sections',list);
 const r=await p.ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Make It Happen/i.test(e.innerText||''));if(!s)return 'none';s.click();return 'ok'})()`);
 console.log('click',r);await sleep(4000);
 console.log('h:',await focusType(p,'input[placeholder="Type your heading..."]','Prompt packs that ship real commercial work'));
 console.log('b:',await focusType(p,'input[placeholder="Type your button text..."]','Browse the packs'));
 const sv=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-save-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0&&r.width>0});if(!b)return 'no';b.click();return 'saved'})()`);
 console.log('save',sv);await sleep(5000);
 const pub=await p.ev(`(()=>{const b=[...document.querySelectorAll('.js-publish-button')].find(e=>{const r=e.getBoundingClientRect();return r.y<130&&r.x>0});if(!b)return 'no';b.click();return 'pub'})()`);
 console.log('pub',pub);await sleep(6000);
 process.exit(0);
})();
